/**
 * Image generation helper using internal ImageService
 *
 * Example usage:
 *   const { url: imageUrl } = await generateImage({
 *     prompt: "A serene landscape with mountains"
 *   });
 *
 * For editing:
 *   const { url: imageUrl } = await generateImage({
 *     prompt: "Add a rainbow to this landscape",
 *     originalImages: [{
 *       url: "https://example.com/original.jpg",
 *       mimeType: "image/jpeg"
 *     }]
 *   });
 */
import { storagePut } from "server/storage";
import { ENV } from "./env";

/** Timeout per single image generation request (ms) */
const GENERATION_TIMEOUT_MS = 50_000; // 50 seconds
/** Max retries for transient failures */
const MAX_RETRIES = 1;
/** Delay between retries (ms) */
const RETRY_DELAY_MS = 2_000;

export type GenerateImageOptions = {
  prompt: string;
  originalImages?: Array<{
    url?: string;
    b64Json?: string;
    mimeType?: string;
  }>;
};

export type GenerateImageResponse = {
  url?: string;
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

export async function generateImage(
  options: GenerateImageOptions
): Promise<GenerateImageResponse> {
  if (!ENV.forgeApiUrl) {
    throw new Error("BUILT_IN_FORGE_API_URL is not configured");
  }
  if (!ENV.forgeApiKey) {
    throw new Error("BUILT_IN_FORGE_API_KEY is not configured");
  }

  // Build the full URL by appending the service path to the base URL
  const baseUrl = ENV.forgeApiUrl.endsWith("/")
    ? ENV.forgeApiUrl
    : `${ENV.forgeApiUrl}/`;
  const fullUrl = new URL(
    "images.v1.ImageService/GenerateImage",
    baseUrl
  ).toString();

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt > 0) {
        console.log(`[ImageGen] Retry attempt ${attempt}...`);
        await sleep(RETRY_DELAY_MS);
      }

      const response = await fetchWithTimeout(
        fullUrl,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            "content-type": "application/json",
            "connect-protocol-version": "1",
            authorization: `Bearer ${ENV.forgeApiKey}`,
          },
          body: JSON.stringify({
            prompt: options.prompt,
            original_images: options.originalImages || [],
          }),
        },
        GENERATION_TIMEOUT_MS
      );

      if (!response.ok) {
        const contentType = response.headers.get("content-type") || "";
        let detail = "";

        // Only try to read body as text if it's not HTML (avoid parsing HTML error pages)
        if (!contentType.includes("text/html")) {
          detail = await response.text().catch(() => "");
        }

        // 504 / 502 are transient — retry
        if (
          (response.status === 504 || response.status === 502) &&
          attempt < MAX_RETRIES
        ) {
          lastError = new Error(
            `Gateway timeout (${response.status}), will retry...`
          );
          console.warn(`[ImageGen] ${lastError.message}`);
          continue;
        }

        throw new Error(
          `Image generation request failed (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
        );
      }

      const result = (await response.json()) as {
        image: {
          b64Json: string;
          mimeType: string;
        };
      };
      const base64Data = result.image.b64Json;
      const buffer = Buffer.from(base64Data, "base64");

      // Save to S3
      const { url } = await storagePut(
        `generated/${Date.now()}.png`,
        buffer,
        result.image.mimeType
      );
      return { url };
    } catch (err: any) {
      // AbortError means our timeout fired
      if (err.name === "AbortError") {
        lastError = new Error(
          `Image generation timed out after ${GENERATION_TIMEOUT_MS / 1000}s`
        );
        if (attempt < MAX_RETRIES) {
          console.warn(`[ImageGen] ${lastError.message}, will retry...`);
          continue;
        }
      }
      lastError = err;
    }
  }

  throw lastError || new Error("Image generation failed after retries");
}

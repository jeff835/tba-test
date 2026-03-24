import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { generateImage } from "../_core/imageGeneration";
import { storagePut } from "../storage";
import { nanoid } from "nanoid";

export const imageGenRouter = router({
  /**
   * Upload a base64 image (from Canvas capture) to S3
   * Returns the CDN URL
   */
  uploadImage: publicProcedure
    .input(
      z.object({
        base64: z.string().describe("Base64-encoded image data (without data: prefix)"),
        mimeType: z.string().default("image/png"),
        folder: z.string().default("pod-captures"),
      })
    )
    .mutation(async ({ input }) => {
      const buffer = Buffer.from(input.base64, "base64");
      const ext = input.mimeType === "image/jpeg" ? "jpg" : "png";
      const key = `${input.folder}/${nanoid()}.${ext}`;
      const { url } = await storagePut(key, buffer, input.mimeType);
      return { url };
    }),

  /**
   * Generate 3 scene images using AI
   * Takes the product composite image URL and generates:
   * 1. Artistic style scene
   * 2. Realistic lifestyle scene
   * 3. Studio photography scene
   *
   * Generates SEQUENTIALLY to avoid gateway timeouts.
   */
  generateScenes: publicProcedure
    .input(
      z.object({
        productImageUrl: z.string().describe("URL of the POD composite product image"),
        productName: z.string().describe("Name of the product for context"),
        productType: z.string().describe("Type of product (e.g., T-Shirt, mug)"),
      })
    )
    .mutation(async ({ input }) => {
      const scenePrompts = [
        {
          style: "artistic",
          label: "藝術風格",
          prompt: `Create an artistic, painterly scene featuring this ${input.productType} product "${input.productName}". Style: dreamy watercolor background with soft artistic lighting, creative composition with art gallery vibes, warm artistic atmosphere. The product should be the focal point displayed elegantly. High quality, artistic photography style.`,
        },
        {
          style: "realistic",
          label: "真實場景",
          prompt: `Create a realistic lifestyle scene featuring this ${input.productType} product "${input.productName}". Style: natural outdoor or indoor setting, person wearing/using the product in everyday life, candid and authentic feel, warm natural lighting. The product should look natural in the scene. High quality, lifestyle photography.`,
        },
        {
          style: "studio",
          label: "攝影棚感",
          prompt: `Create a professional studio photography scene featuring this ${input.productType} product "${input.productName}". Style: clean studio backdrop, professional lighting setup with soft shadows, product displayed on a minimal surface or mannequin, commercial product photography quality. Sharp focus, high-end catalog style.`,
        },
      ];

      // Generate scenes SEQUENTIALLY to avoid gateway timeouts
      // Each generation takes ~15-30s; parallel requests can exceed proxy timeout limits
      const scenes: Array<{
        style: string;
        label: string;
        url: string | null;
        error: string | null;
      }> = [];

      for (const scene of scenePrompts) {
        try {
          console.log(`[ImageGen] Generating ${scene.style} scene...`);
          const result = await generateImage({
            prompt: scene.prompt,
            originalImages: [
              {
                url: input.productImageUrl,
                mimeType: "image/png",
              },
            ],
          });
          console.log(`[ImageGen] ${scene.style} scene generated successfully`);
          scenes.push({
            style: scene.style,
            label: scene.label,
            url: result.url || null,
            error: null,
          });
        } catch (err: any) {
          console.error(
            `[ImageGen] Failed to generate ${scene.style} scene:`,
            err.message
          );
          scenes.push({
            style: scene.style,
            label: scene.label,
            url: null,
            error: err.message || "Generation failed",
          });
        }
      }

      return { scenes };
    }),
});

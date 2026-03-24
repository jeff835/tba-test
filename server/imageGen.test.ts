import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the storage module
vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({
    url: "https://cdn.example.com/test-image.png",
    key: "pod-captures/test.png",
  }),
}));

// Mock the image generation module
vi.mock("./_core/imageGeneration", () => ({
  generateImage: vi.fn().mockResolvedValue({
    url: "https://cdn.example.com/generated-scene.png",
  }),
}));

function createTestContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("imageGen.uploadImage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uploads a base64 image and returns a URL", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    // A small 1x1 pixel PNG in base64
    const base64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

    const result = await caller.imageGen.uploadImage({
      base64,
      mimeType: "image/png",
      folder: "pod-captures",
    });

    expect(result).toHaveProperty("url");
    expect(typeof result.url).toBe("string");
    expect(result.url).toContain("https://");
  });

  it("uses default folder and mimeType when not provided", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const base64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

    const result = await caller.imageGen.uploadImage({ base64 });

    expect(result).toHaveProperty("url");
    expect(typeof result.url).toBe("string");
  });
});

describe("imageGen.generateScenes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("generates 3 scene images with correct labels", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.imageGen.generateScenes({
      productImageUrl: "https://cdn.example.com/product.png",
      productName: "虎蹤貓跡 T-Shirt",
      productType: "T-Shirt",
    });

    expect(result).toHaveProperty("scenes");
    expect(result.scenes).toHaveLength(3);

    // Check that all 3 styles are present
    const styles = result.scenes.map((s) => s.style);
    expect(styles).toContain("artistic");
    expect(styles).toContain("realistic");
    expect(styles).toContain("studio");

    // Check labels
    const labels = result.scenes.map((s) => s.label);
    expect(labels).toContain("藝術風格");
    expect(labels).toContain("真實場景");
    expect(labels).toContain("攝影棚感");

    // Check that URLs are returned
    for (const scene of result.scenes) {
      expect(scene.url).toBeTruthy();
      expect(scene.error).toBeNull();
    }
  });

  it("handles partial failures gracefully", async () => {
    // Override the mock to fail on the second call
    const { generateImage } = await import("./_core/imageGeneration");
    const mockGenerateImage = vi.mocked(generateImage);
    mockGenerateImage
      .mockResolvedValueOnce({ url: "https://cdn.example.com/scene1.png" })
      .mockRejectedValueOnce(new Error("API timeout"))
      .mockResolvedValueOnce({ url: "https://cdn.example.com/scene3.png" });

    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.imageGen.generateScenes({
      productImageUrl: "https://cdn.example.com/product.png",
      productName: "Test Product",
      productType: "Mug",
    });

    expect(result.scenes).toHaveLength(3);

    // First and third should succeed
    expect(result.scenes[0].url).toBeTruthy();
    expect(result.scenes[0].error).toBeNull();

    // Second should have error
    expect(result.scenes[1].url).toBeNull();
    expect(result.scenes[1].error).toBeTruthy();

    // Third should succeed
    expect(result.scenes[2].url).toBeTruthy();
    expect(result.scenes[2].error).toBeNull();
  });
});

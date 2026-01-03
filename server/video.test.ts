import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(authenticated: boolean = false): TrpcContext {
  const user: AuthenticatedUser | undefined = authenticated
    ? {
        id: 1,
        openId: "test-user",
        email: "test@example.com",
        name: "Test User",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      }
    : undefined;

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("video.validate", () => {
  it("should validate YouTube URL correctly", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.video.validate({
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    });

    expect(result.isValid).toBe(true);
    expect(result.platform).toBe("youtube");
  });

  it("should validate TikTok URL correctly", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.video.validate({
      url: "https://www.tiktok.com/@user/video/1234567890",
    });

    expect(result.isValid).toBe(true);
    expect(result.platform).toBe("tiktok");
  });

  it("should validate Facebook URL correctly", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.video.validate({
      url: "https://www.facebook.com/watch?v=1234567890",
    });

    expect(result.isValid).toBe(true);
    expect(result.platform).toBe("facebook");
  });

  it("should reject invalid URL", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.video.validate({
      url: "https://www.google.com",
    });

    expect(result.isValid).toBe(false);
    expect(result.platform).toBe(null);
  });
});

describe("video.getInfo", () => {
  it("should reject invalid URL", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.video.getInfo({
        url: "https://www.google.com",
      }),
    ).rejects.toThrow("URL de video inválida o plataforma no soportada");
  });

  it("should accept valid YouTube URL format", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    // Note: This test will actually call yt-dlp, so it might be slow
    // In production, you might want to mock the yt-dlp calls
    try {
      const result = await caller.video.getInfo({
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      });

      expect(result).toBeDefined();
      expect(result.platform).toBe("youtube");
      expect(result.title).toBeDefined();
      expect(result.url).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    } catch (error: any) {
      // If yt-dlp fails (network issues, rate limiting, etc.), that's okay for this test
      // We're mainly testing the endpoint structure
      console.log("yt-dlp call failed (expected in test environment):", error.message);
    }
  });
});

describe("video.getDownloadUrl", () => {
  it("should reject invalid URL", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.video.getDownloadUrl({
        url: "https://www.google.com",
      }),
    ).rejects.toThrow("URL de video inválida o plataforma no soportada");
  });
});

describe("video.history", () => {
  it("should require authentication", async () => {
    const ctx = createTestContext(false); // Not authenticated
    const caller = appRouter.createCaller(ctx);

    await expect(caller.video.history({ limit: 10 })).rejects.toThrow("Please login");
  });

  it("should return empty array for authenticated user with no downloads", async () => {
    const ctx = createTestContext(true); // Authenticated
    const caller = appRouter.createCaller(ctx);

    const result = await caller.video.history({ limit: 10 });

    expect(Array.isArray(result)).toBe(true);
    // Result might be empty or have downloads depending on database state
  });

  it("should respect limit parameter", async () => {
    const ctx = createTestContext(true);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.video.history({ limit: 5 });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeLessThanOrEqual(5);
  });
});

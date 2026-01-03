import { describe, it, expect } from "vitest";
import { getFacebookVideoInfo } from "./facebookApi";

describe("Facebook API - Download All in One", () => {
  it("should get Facebook video info using Download All in One API", async () => {
    // URL de prueba de Facebook
    const testUrl = "https://www.facebook.com/share/r/1Bv4Ln77Qq/";

    console.log("Testing with Facebook URL:", testUrl);

    try {
      const videoInfo = await getFacebookVideoInfo(testUrl);

      console.log("Facebook Video Info:", JSON.stringify(videoInfo, null, 2));

      expect(videoInfo).toBeDefined();
      expect(videoInfo.downloadUrl).toBeDefined();
      expect(videoInfo.downloadUrl).toContain("http");
      expect(videoInfo.title).toBeDefined();
      expect(videoInfo.author).toBeDefined();
    } catch (error) {
      console.error("Error:", error);
      // Si falla, puede ser por límite de API o video no válido
      // No fallar el test si es error 429
      if (error instanceof Error && error.message.includes("429")) {
        console.log("API rate limit reached - test skipped");
        expect(true).toBe(true);
      } else {
        throw error;
      }
    }
  }, 30000); // 30 segundos de timeout
});

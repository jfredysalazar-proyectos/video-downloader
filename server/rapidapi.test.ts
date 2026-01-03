import { describe, expect, it } from "vitest";
import { getAvailableFormats } from "./ytdlp";

describe("RapidAPI Integration", () => {
  it("should successfully fetch video formats with valid RAPIDAPI_KEY", async () => {
    // Test with a known working YouTube video
    const testUrl = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

    try {
      const result = await getAvailableFormats(testUrl);

      // Verify the response structure
      expect(result).toBeDefined();
      expect(result.title).toBeDefined();
      expect(typeof result.title).toBe("string");
      expect(result.title.length).toBeGreaterThan(0);

      expect(result.thumbnail).toBeDefined();
      expect(typeof result.thumbnail).toBe("string");

      expect(result.duration).toBeDefined();
      expect(typeof result.duration).toBe("number");
      expect(result.duration).toBeGreaterThan(0);

      expect(result.videoFormats).toBeDefined();
      expect(Array.isArray(result.videoFormats)).toBe(true);

      expect(result.audioFormats).toBeDefined();
      expect(Array.isArray(result.audioFormats)).toBe(true);

      console.log("✅ RAPIDAPI_KEY is valid");
      console.log(`   Video: ${result.title}`);
      console.log(`   Duration: ${result.duration}s`);
      console.log(`   Video formats: ${result.videoFormats.length}`);
      console.log(`   Audio formats: ${result.audioFormats.length}`);
    } catch (error: any) {
      if (error.message.includes("RAPIDAPI_KEY is required")) {
        throw new Error(
          "RAPIDAPI_KEY not found in environment variables. Please configure it in Settings → Secrets"
        );
      }
      if (error.message.includes("Invalid RapidAPI key")) {
        throw new Error(
          "Invalid RAPIDAPI_KEY. Please check your key in Settings → Secrets and make sure it's correct"
        );
      }
      if (error.message.includes("rate limit exceeded")) {
        throw new Error(
          "RapidAPI rate limit exceeded. Please wait a moment or upgrade your plan"
        );
      }
      throw error;
    }
  }, 30000); // 30 second timeout for API call
});

import { describe, expect, it } from "vitest";
import axios from "axios";

describe("Apify API Integration", () => {
  it("should successfully validate APIFY_API_TOKEN", async () => {
    const apiToken = process.env.APIFY_API_TOKEN;

    if (!apiToken) {
      throw new Error(
        "APIFY_API_TOKEN not found in environment variables. Please configure it in Settings → Secrets"
      );
    }

    try {
      // Test with Apify API to list actors (lightweight endpoint)
      const response = await axios.get("https://api.apify.com/v2/acts", {
        params: {
          limit: 1,
        },
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
        timeout: 10000,
      });

      // Verify the response structure
      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
      expect(response.data.data).toBeDefined();
      expect(Array.isArray(response.data.data.items)).toBe(true);

      console.log("✅ APIFY_API_TOKEN is valid");
      console.log(`   Total actors: ${response.data.data.total}`);
      console.log(`   API access confirmed`);
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error(
          "Invalid APIFY_API_TOKEN. Please check your token in Settings → Secrets and make sure it's correct"
        );
      }
      if (error.response?.status === 403) {
        throw new Error(
          "APIFY_API_TOKEN does not have sufficient permissions. Please use a valid Personal API Token"
        );
      }
      if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
        throw new Error(
          "Timeout connecting to Apify API. Please check your internet connection and try again"
        );
      }
      throw new Error(`Failed to validate APIFY_API_TOKEN: ${error.message}`);
    }
  }, 15000); // 15 second timeout
});

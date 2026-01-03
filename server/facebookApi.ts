import axios from "axios";

/**
 * Facebook API integration using Apify Facebook Video Scraper
 * API: https://apify.com/apify/facebook-scraper
 * 
 * Note: This requires an Apify API token to be configured
 */

const APIFY_ACTOR_ID = "apify/facebook-scraper";

export interface FacebookVideoInfo {
  title: string;
  thumbnail: string;
  duration: number;
  downloadUrl: string;
  author: string;
}

/**
 * Get Facebook video information and download URL using Apify API
 */
export async function getFacebookVideoInfo(url: string): Promise<FacebookVideoInfo> {
  const apiToken = process.env.APIFY_API_TOKEN;

  if (!apiToken) {
    throw new Error("APIFY_API_TOKEN is required. Please configure it in Settings → Secrets");
  }

  try {
    // Run the Apify actor with Facebook URL (waitForFinish makes it synchronous)
    const runResponse = await axios.post(
      `https://api.apify.com/v2/acts/${APIFY_ACTOR_ID}/runs?token=${apiToken}&waitForFinish=120`,
      {
        startUrls: [{ url }],
        resultsLimit: 1,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 125000, // 125 seconds (slightly more than waitForFinish)
      }
    );

    const runData = runResponse.data.data;
    const defaultDatasetId = runData.defaultDatasetId;

    if (!defaultDatasetId) {
      throw new Error("No dataset returned from Apify actor");
    }

    // Get the results from the dataset
    const resultsResponse = await axios.get(
      `https://api.apify.com/v2/datasets/${defaultDatasetId}/items?token=${apiToken}`,
      {
        timeout: 10000,
      }
    );

    const results = resultsResponse.data;

    if (!results || results.length === 0) {
      throw new Error("No results found from Facebook scraper. The video may be private or unavailable.");
    }

    const videoData = results[0];

    // Extract download URL
    let downloadUrl = "";
    if (videoData.video?.downloadUrl) {
      downloadUrl = videoData.video.downloadUrl;
    } else if (videoData.videoUrl) {
      downloadUrl = videoData.videoUrl;
    }

    if (!downloadUrl) {
      throw new Error("No download URL found for Facebook video");
    }

    return {
      title: videoData.text || videoData.title || "Facebook Video",
      thumbnail: videoData.images?.[0] || videoData.thumbnail || "",
      duration: videoData.video?.duration || 0,
      downloadUrl,
      author: videoData.from?.name || "Unknown",
    };
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error("Invalid APIFY_API_TOKEN. Please check your token in Settings → Secrets");
    }
    if (error.response?.status === 429) {
      throw new Error("Apify rate limit exceeded. Please try again later");
    }
    if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
      throw new Error("Facebook scraper timed out. The video may take too long to process.");
    }
    console.error("[Facebook] Error getting video info:", error.message);
    throw new Error(`Failed to get Facebook video info: ${error.message}`);
  }
}

/**
 * Check if Facebook API is configured
 */
export function isFacebookApiConfigured(): boolean {
  return !!process.env.APIFY_API_TOKEN;
}

/**
 * Extract Facebook video ID from URL
 */
export function extractFacebookVideoId(url: string): string | null {
  try {
    const patterns = [
      /facebook\.com\/.*\/videos\/(\d+)/,
      /facebook\.com\/watch\/\?v=(\d+)/,
      /fb\.watch\/([a-zA-Z0-9_-]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  } catch {
    return null;
  }
}

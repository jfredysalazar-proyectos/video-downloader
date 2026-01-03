import axios from "axios";

/**
 * TikTok API integration using Apify Fast TikTok Downloader
 * API: https://apify.com/wilcode/fast-tiktok-downloader-without-watermark
 * 
 * Note: This requires an Apify API token to be configured
 */

const APIFY_API_TOKEN = process.env.APIFY_API_TOKEN || "";
const APIFY_ACTOR_ID = "wilcode/fast-tiktok-downloader-without-watermark";

export interface TikTokVideoInfo {
  status: "success" | "error";
  result?: {
    type: "video" | "photo";
    desc: string;
    author: {
      avatar: string;
      nickname: string;
    };
    statistics: {
      likeCount: string;
      commentCount: string;
      shareCount: string;
    };
    video?: string; // Download URL for video
    music?: string; // Download URL for audio
    images?: string[]; // For photo slideshows
  };
  message?: string; // Error message if status is "error"
}

/**
 * Get TikTok video information and download URL using Apify API
 */
export async function getTikTokVideoInfo(url: string): Promise<TikTokVideoInfo> {
  if (!APIFY_API_TOKEN) {
    throw new Error(
      "APIFY_API_TOKEN not configured. Please add your Apify API token to environment variables."
    );
  }

  try {
    // Start the Apify actor run
    const runResponse = await axios.post(
      `https://api.apify.com/v2/acts/${APIFY_ACTOR_ID}/runs?token=${APIFY_API_TOKEN}`,
      {
        url: url,
        apiVersion: "v1",
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const runId = runResponse.data.data.id;

    // Wait for the run to complete (poll every 2 seconds, max 30 seconds)
    let attempts = 0;
    const maxAttempts = 15;

    while (attempts < maxAttempts) {
      const statusResponse = await axios.get(
        `https://api.apify.com/v2/acts/${APIFY_ACTOR_ID}/runs/${runId}?token=${APIFY_API_TOKEN}`
      );

      const status = statusResponse.data.data.status;

      if (status === "SUCCEEDED") {
        // Get the dataset items (results)
        const datasetId = statusResponse.data.data.defaultDatasetId;
        const resultsResponse = await axios.get(
          `https://api.apify.com/v2/datasets/${datasetId}/items?token=${APIFY_API_TOKEN}`
        );

        const results = resultsResponse.data;

        if (results && results.length > 0) {
          return results[0] as TikTokVideoInfo;
        } else {
          return {
            status: "error",
            message: "No results returned from API",
          };
        }
      } else if (status === "FAILED" || status === "ABORTED" || status === "TIMED-OUT") {
        return {
          status: "error",
          message: `API run failed with status: ${status}`,
        };
      }

      // Wait 2 seconds before next poll
      await new Promise((resolve) => setTimeout(resolve, 2000));
      attempts++;
    }

    return {
      status: "error",
      message: "API request timed out after 30 seconds",
    };
  } catch (error: any) {
    console.error("[TikTok API] Error:", error.response?.data || error.message);
    throw new Error(`Failed to fetch TikTok video: ${error.message}`);
  }
}

/**
 * Check if TikTok API is configured
 */
export function isTikTokApiConfigured(): boolean {
  return !!APIFY_API_TOKEN;
}

/**
 * Extract TikTok video ID from URL
 */
export function extractTikTokVideoId(url: string): string | null {
  try {
    const patterns = [
      /tiktok\.com\/@[\w.-]+\/video\/(\d+)/,
      /tiktok\.com\/v\/(\d+)/,
      /vm\.tiktok\.com\/(\w+)/,
      /vt\.tiktok\.com\/(\w+)/,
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

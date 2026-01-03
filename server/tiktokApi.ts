import axios from "axios";

/**
 * TikTok API integration using Apify Free TikTok Scraper
 * API: https://apify.com/clockworks/free-tiktok-scraper
 * 
 * Note: This requires an Apify API token to be configured
 */

const APIFY_ACTOR_ID = "clockworks/free-tiktok-scraper";

export interface TikTokVideoInfo {
  title: string;
  thumbnail: string;
  duration: number;
  downloadUrl: string;
  author: string;
}

/**
 * Get TikTok video information and download URL using Apify API
 */
export async function getTikTokVideoInfo(url: string): Promise<TikTokVideoInfo> {
  const apiToken = process.env.APIFY_API_TOKEN;

  if (!apiToken) {
    throw new Error("APIFY_API_TOKEN is required. Please configure it in Settings → Secrets");
  }

  try {
    // Run the Apify actor with TikTok URL (waitForFinish makes it synchronous)
    const runResponse = await axios.post(
      `https://api.apify.com/v2/acts/${APIFY_ACTOR_ID}/runs?token=${apiToken}&waitForFinish=120`,
      {
        postURLs: [url],
        resultsPerPage: 1,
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
      throw new Error("No results found from TikTok scraper. The video may be private or unavailable.");
    }

    const videoData = results[0];

    // Extract download URL (prefer no watermark version)
    let downloadUrl = "";
    if (videoData.videoMeta?.downloadAddr) {
      downloadUrl = videoData.videoMeta.downloadAddr;
    } else if (videoData.video?.downloadAddr) {
      downloadUrl = videoData.video.downloadAddr;
    } else if (videoData.videoUrl) {
      downloadUrl = videoData.videoUrl;
    }

    if (!downloadUrl) {
      throw new Error("No download URL found for TikTok video");
    }

    return {
      title: videoData.text || videoData.desc || "TikTok Video",
      thumbnail: videoData.videoMeta?.coverUrl || videoData.video?.cover || "",
      duration: videoData.videoMeta?.duration || videoData.video?.duration || 0,
      downloadUrl,
      author: videoData.authorMeta?.name || videoData.author?.nickname || "Unknown",
    };
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error("Invalid APIFY_API_TOKEN. Please check your token in Settings → Secrets");
    }
    if (error.response?.status === 429) {
      throw new Error("Apify rate limit exceeded. Please try again later");
    }
    if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
      throw new Error("TikTok scraper timed out. The video may take too long to process.");
    }
    console.error("[TikTok] Error getting video info:", error.message);
    throw new Error(`Failed to get TikTok video info: ${error.message}`);
  }
}

/**
 * Check if TikTok API is configured
 */
export function isTikTokApiConfigured(): boolean {
  return !!process.env.APIFY_API_TOKEN;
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

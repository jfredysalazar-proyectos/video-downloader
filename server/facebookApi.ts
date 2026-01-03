import axios from "axios";

/**
 * Facebook API integration using RapidAPI Facebook Story Saver and Video Downloader
 * API: https://rapidapi.com/bravedownz/api/facebook-story-saver-and-video-downloader
 * 
 * Note: This uses the same RAPIDAPI_KEY as YouTube
 */

export interface FacebookVideoInfo {
  title: string;
  thumbnail: string;
  duration: number;
  downloadUrl: string;
  author: string;
}

/**
 * Get Facebook video information and download URL using RapidAPI
 */
export async function getFacebookVideoInfo(url: string): Promise<FacebookVideoInfo> {
  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) {
    throw new Error("RAPIDAPI_KEY is required. Please configure it in Settings → Secrets");
  }

  try {
    const response = await axios.post(
      "https://facebook-story-saver-and-video-downloader.p.rapidapi.com/",
      `url=${encodeURIComponent(url)}`,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "x-rapidapi-host": "facebook-story-saver-and-video-downloader.p.rapidapi.com",
          "x-rapidapi-key": apiKey,
        },
        timeout: 30000, // 30 seconds
      }
    );

    const data = response.data;

    if (!data || !data.success) {
      throw new Error(data?.message || "Failed to fetch Facebook video");
    }

    // Extract video information from response
    const videoData = data.data || data;
    
    // Get the highest quality video URL
    let downloadUrl = "";
    if (videoData.video_hd) {
      downloadUrl = videoData.video_hd;
    } else if (videoData.video_sd) {
      downloadUrl = videoData.video_sd;
    } else if (videoData.video) {
      downloadUrl = videoData.video;
    } else if (videoData.url) {
      downloadUrl = videoData.url;
    }

    if (!downloadUrl) {
      throw new Error("No download URL found for Facebook video");
    }

    return {
      title: videoData.title || videoData.description || "Facebook Video",
      thumbnail: videoData.thumbnail || videoData.image || "",
      duration: videoData.duration || 0,
      downloadUrl,
      author: videoData.author || videoData.owner || "Unknown",
    };
  } catch (error: any) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      throw new Error("Invalid RAPIDAPI_KEY or not subscribed to Facebook API. Please check your subscription");
    }
    if (error.response?.status === 429) {
      throw new Error("RapidAPI rate limit exceeded. Please try again later");
    }
    if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
      throw new Error("Facebook API timed out. Please try again");
    }
    console.error("[Facebook] Error getting video info:", error.message);
    throw new Error(`Failed to get Facebook video info: ${error.message}`);
  }
}

/**
 * Check if Facebook API is configured
 */
export function isFacebookApiConfigured(): boolean {
  return !!process.env.RAPIDAPI_KEY;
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

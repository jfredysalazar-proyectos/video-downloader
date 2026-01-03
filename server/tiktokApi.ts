import axios from "axios";

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;

export interface TikTokVideoInfo {
  title: string;
  thumbnail: string;
  downloadUrl: string;
  author: string;
  duration?: number;
}

/**
 * Get TikTok video information using RapidAPI TikTok Video Downloader API
 * API: elisbushaj2/tiktok-video-downloader-api
 */
export async function getTikTokVideoInfo(url: string): Promise<TikTokVideoInfo> {
  if (!RAPIDAPI_KEY) {
    throw new Error("RAPIDAPI_KEY is not configured");
  }

  try {
    // Call RapidAPI TikTok Video Downloader API
    const response = await axios.get(
      "https://tiktok-video-downloader-api.p.rapidapi.com/media",
      {
        params: {
          videoUrl: url,
        },
        headers: {
          "x-rapidapi-host": "tiktok-video-downloader-api.p.rapidapi.com",
          "x-rapidapi-key": RAPIDAPI_KEY,
        },
        timeout: 30000,
      }
    );

    const data = response.data;

    // Extract video information from response
    const videoUrl = data.video?.noWatermark || data.video?.url || data.video;
    const thumbnail = data.cover || data.thumbnail || data.video?.cover || "";
    const title = data.title || data.desc || data.description || "TikTok Video";
    const author = data.author?.username || data.author?.nickname || data.author || "Unknown";
    const duration = data.duration || data.video?.duration || 0;

    if (!videoUrl) {
      throw new Error("Failed to extract video URL from TikTok");
    }

    return {
      title,
      thumbnail,
      downloadUrl: videoUrl,
      author,
      duration,
    };
  } catch (error: any) {
    console.error("TikTok API error:", error.response?.data || error.message);
    throw new Error(
      `Failed to get TikTok video info: ${error.response?.data?.message || error.message}`
    );
  }
}

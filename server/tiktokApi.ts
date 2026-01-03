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
 * Get TikTok video information using RapidAPI TikTok Downloader API (7sCORP)
 * API: 7scorp-7scorp-default/tiktok-downloader-download-tiktok-videos-without-watermark
 */
export async function getTikTokVideoInfo(url: string): Promise<TikTokVideoInfo> {
  if (!RAPIDAPI_KEY) {
    throw new Error("RAPIDAPI_KEY is not configured");
  }

  try {
    // Call RapidAPI TikTok Downloader API (7sCORP)
    const response = await axios.get(
      "https://tiktok-downloader-download-tiktok-videos-without-watermark.p.rapidapi.com/rich_response/index",
      {
        params: {
          url: url,
        },
        headers: {
          "x-rapidapi-host": "tiktok-downloader-download-tiktok-videos-without-watermark.p.rapidapi.com",
          "x-rapidapi-key": RAPIDAPI_KEY,
        },
        timeout: 30000,
      }
    );

    const data = response.data;

    // Extract video information from response
    // The API returns: { video, music, cover, desc, region, wt }
    const videoUrl = data.video || data.play || data.download;
    const thumbnail = data.cover || data.thumbnail || "";
    const title = data.desc || data.description || data.title || "TikTok Video";
    const author = data.author || data.username || "Unknown";
    const duration = data.duration || 0;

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

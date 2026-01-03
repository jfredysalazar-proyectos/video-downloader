import ytdl from "@distube/ytdl-core";

export type Platform = "tiktok" | "youtube" | "facebook";

export interface VideoInfo {
  platform: Platform;
  title: string;
  thumbnail: string;
  duration: number; // in seconds
  url: string;
  formats: VideoFormat[];
  author?: string;
  viewCount?: number;
}

export interface VideoFormat {
  formatId: string;
  quality: string;
  ext: string;
  filesize?: number;
  url: string;
  width?: number;
  height?: number;
}

/**
 * Detect platform from URL
 */
export function detectPlatform(url: string): Platform | null {
  const urlLower = url.toLowerCase();

  if (urlLower.includes("tiktok.com") || urlLower.includes("vt.tiktok.com")) {
    return "tiktok";
  }

  if (
    urlLower.includes("youtube.com") ||
    urlLower.includes("youtu.be") ||
    urlLower.includes("youtube-nocookie.com")
  ) {
    return "youtube";
  }

  if (urlLower.includes("facebook.com") || urlLower.includes("fb.watch") || urlLower.includes("fb.com")) {
    return "facebook";
  }

  return null;
}

/**
 * Validate video URL
 */
export function isValidVideoUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    const platform = detectPlatform(url);
    return platform !== null && (urlObj.protocol === "http:" || urlObj.protocol === "https:");
  } catch {
    return false;
  }
}

/**
 * Get video information for YouTube
 */
async function getYouTubeInfo(url: string): Promise<VideoInfo> {
  try {
    const info = await ytdl.getInfo(url);

    // Extract formats and filter for video+audio MP4
    const formats: VideoFormat[] = info.formats
      .filter((f) => f.hasVideo && f.hasAudio && f.container === "mp4")
      .map((f) => ({
        formatId: f.itag.toString(),
        quality: f.qualityLabel || `${f.height}p` || "unknown",
        ext: "mp4",
        filesize: f.contentLength ? parseInt(f.contentLength) : undefined,
        url: f.url,
        width: f.width || undefined,
        height: f.height || undefined,
      }))
      .sort((a, b) => {
        // Sort by height descending (highest quality first)
        const aHeight = a.height || 0;
        const bHeight = b.height || 0;
        return bHeight - aHeight;
      });

    const videoInfo: VideoInfo = {
      platform: "youtube",
      title: info.videoDetails.title || "Unknown Title",
      thumbnail: info.videoDetails.thumbnails[info.videoDetails.thumbnails.length - 1]?.url || "",
      duration: parseInt(info.videoDetails.lengthSeconds) || 0,
      url: url,
      formats: formats.slice(0, 10), // Limit to top 10 formats
      author: info.videoDetails.author.name || undefined,
      viewCount: parseInt(info.videoDetails.viewCount) || undefined,
    };

    return videoInfo;
  } catch (error: any) {
    console.error("[YouTube] Error getting video info:", error);
    throw new Error(`Failed to get YouTube video info: ${error.message}`);
  }
}

/**
 * Get video information for TikTok
 */
async function getTikTokInfo(url: string): Promise<VideoInfo> {
  try {
    // TikTok requires more complex scraping, for now return a basic structure
    // In production, you would use a proper TikTok API or scraper
    throw new Error(
      "TikTok download is temporarily unavailable. Please try YouTube or Facebook videos, or contact support.",
    );
  } catch (error: any) {
    console.error("[TikTok] Error getting video info:", error);
    throw new Error(`Failed to get TikTok video info: ${error.message}`);
  }
}

/**
 * Get video information for Facebook
 */
async function getFacebookInfo(url: string): Promise<VideoInfo> {
  try {
    // Facebook requires authentication and complex scraping
    throw new Error(
      "Facebook download is temporarily unavailable. Please try YouTube videos, or contact support.",
    );
  } catch (error: any) {
    console.error("[Facebook] Error getting video info:", error);
    throw new Error(`Failed to get Facebook video info: ${error.message}`);
  }
}

/**
 * Get video information without downloading
 */
export async function getVideoInfo(url: string): Promise<VideoInfo> {
  const platform = detectPlatform(url);

  if (!platform) {
    throw new Error("Unsupported platform");
  }

  switch (platform) {
    case "youtube":
      return await getYouTubeInfo(url);
    case "tiktok":
      return await getTikTokInfo(url);
    case "facebook":
      return await getFacebookInfo(url);
    default:
      throw new Error("Unsupported platform");
  }
}

/**
 * Get direct download URL for best quality MP4
 */
export async function getDownloadUrl(url: string): Promise<string> {
  const platform = detectPlatform(url);

  if (!platform) {
    throw new Error("Unsupported platform");
  }

  if (platform === "youtube") {
    try {
      const info = await ytdl.getInfo(url);

      // Get best format with video+audio in MP4
      const format = info.formats
        .filter((f) => f.hasVideo && f.hasAudio && f.container === "mp4")
        .sort((a, b) => {
          const aHeight = a.height || 0;
          const bHeight = b.height || 0;
          return bHeight - aHeight;
        })[0];

      if (!format || !format.url) {
        throw new Error("No suitable download format found");
      }

      return format.url;
    } catch (error: any) {
      console.error("[YouTube] Error getting download URL:", error);
      throw new Error(`Failed to get YouTube download URL: ${error.message}`);
    }
  }

  throw new Error(`Download not available for ${platform} at this time`);
}

/**
 * Format file size from bytes to human readable
 */
export function formatFileSize(bytes?: number): string {
  if (!bytes) return "Unknown";

  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
}

/**
 * Format duration from seconds to HH:MM:SS or MM:SS
 */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }

  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

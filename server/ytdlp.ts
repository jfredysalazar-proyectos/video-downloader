import YTDlpWrapModule from "yt-dlp-wrap";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize yt-dlp-wrap which will download yt-dlp binary automatically
// @ts-ignore - yt-dlp-wrap has incorrect type definitions
const YTDlpWrap = YTDlpWrapModule.default || YTDlpWrapModule;
const ytDlpWrap = new YTDlpWrap();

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
 * Get video information using yt-dlp
 */
export async function getVideoInfo(url: string): Promise<VideoInfo> {
  const platform = detectPlatform(url);

  if (!platform) {
    throw new Error("Unsupported platform");
  }

  try {
    // Use yt-dlp to get video info in JSON format
    const info = await ytDlpWrap.getVideoInfo(url);

    // Parse formats
    const formats: VideoFormat[] = (info.formats || [])
      .filter((f: any) => {
        // For YouTube, prefer formats with both video and audio
        if (platform === "youtube") {
          return f.vcodec !== "none" && f.acodec !== "none" && f.ext === "mp4";
        }
        return f.ext === "mp4";
      })
      .map((f: any) => ({
        formatId: f.format_id || "unknown",
        quality: f.format_note || f.quality || `${f.height}p` || "unknown",
        ext: f.ext || "mp4",
        filesize: f.filesize || f.filesize_approx || undefined,
        url: f.url || "",
        width: f.width || undefined,
        height: f.height || undefined,
      }))
      .sort((a: VideoFormat, b: VideoFormat) => {
        // Sort by height descending (highest quality first)
        const aHeight = a.height || 0;
        const bHeight = b.height || 0;
        return bHeight - aHeight;
      })
      .slice(0, 10); // Limit to top 10 formats

    const videoInfo: VideoInfo = {
      platform,
      title: info.title || "Unknown Title",
      thumbnail: info.thumbnail || "",
      duration: info.duration || 0,
      url: url,
      formats,
      author: info.uploader || info.channel || undefined,
      viewCount: info.view_count || undefined,
    };

    return videoInfo;
  } catch (error: any) {
    console.error(`[${platform}] Error getting video info:`, error);
    throw new Error(`Failed to get video info: ${error.message}`);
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

  try {
    // Get video info first
    const info = await ytDlpWrap.getVideoInfo(url);

    // Find best format with video+audio in MP4
    let bestFormat: any = null;

    if (platform === "youtube") {
      // For YouTube, prefer formats with both video and audio
      bestFormat = (info.formats || [])
        .filter((f: any) => f.vcodec !== "none" && f.acodec !== "none" && f.ext === "mp4")
        .sort((a: any, b: any) => {
          const aHeight = a.height || 0;
          const bHeight = b.height || 0;
          return bHeight - aHeight;
        })[0];
    } else {
      // For other platforms, just get best MP4
      bestFormat = (info.formats || [])
        .filter((f: any) => f.ext === "mp4")
        .sort((a: any, b: any) => {
          const aHeight = a.height || 0;
          const bHeight = b.height || 0;
          return bHeight - aHeight;
        })[0];
    }

    if (!bestFormat || !bestFormat.url) {
      throw new Error("No suitable download format found");
    }

    return bestFormat.url;
  } catch (error: any) {
    console.error(`[${platform}] Error getting download URL:`, error);
    throw new Error(`Failed to get download URL: ${error.message}`);
  }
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

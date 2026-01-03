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
 * Get available formats for a video (for quality selector)
 */
export async function getAvailableFormats(url: string) {
  try {
    const info = await ytDlpWrap.getVideoInfo(url);
    const formats = info.formats || [];

    // Extract video formats with both video and audio
    const videoFormats = formats
      .filter((f: any) => f.vcodec !== "none" && f.acodec !== "none" && f.height && f.ext === "mp4")
      .map((f: any) => ({
        formatId: f.format_id,
        quality: `${f.height}p`,
        height: f.height,
        ext: f.ext,
        filesize: f.filesize || f.filesize_approx,
        fps: f.fps,
      }))
      .sort((a: any, b: any) => b.height - a.height);

    // Remove duplicates by quality
    const uniqueFormats = videoFormats.reduce((acc: any[], curr: any) => {
      if (!acc.find((f: any) => f.quality === curr.quality)) {
        acc.push(curr);
      }
      return acc;
    }, []);

    // Extract audio formats
    const audioFormats = formats
      .filter((f: any) => f.acodec !== "none" && f.vcodec === "none")
      .map((f: any) => ({
        formatId: f.format_id,
        quality: f.abr ? `${Math.round(f.abr)}kbps` : "audio",
        bitrate: f.abr,
        ext: f.ext,
        filesize: f.filesize || f.filesize_approx,
      }))
      .sort((a: any, b: any) => (b.bitrate || 0) - (a.bitrate || 0));

    return {
      videoFormats: uniqueFormats.slice(0, 10),
      audioFormats: audioFormats.slice(0, 5),
      title: info.title,
      thumbnail: info.thumbnail,
      duration: info.duration,
    };
  } catch (error: any) {
    console.error("[yt-dlp] Error getting formats:", error.message);
    throw new Error(`Failed to get video formats: ${error.message}`);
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
 * Get download URL for audio (best audio quality)
 */
export async function getAudioDownloadUrl(url: string, formatId?: string): Promise<string> {
  const platform = detectPlatform(url);

  if (!platform) {
    throw new Error("Unsupported platform");
  }

  try {
    const info = await ytDlpWrap.getVideoInfo(url);

    let audioFormat: any = null;

    if (formatId) {
      // Find specific format
      audioFormat = (info.formats || []).find((f: any) => f.format_id === formatId);
    } else {
      // Get best audio format
      audioFormat = (info.formats || [])
        .filter((f: any) => f.acodec !== "none" && f.vcodec === "none")
        .sort((a: any, b: any) => (b.abr || 0) - (a.abr || 0))[0];
    }

    if (!audioFormat || !audioFormat.url) {
      throw new Error("No suitable audio format found");
    }

    return audioFormat.url;
  } catch (error: any) {
    console.error(`[${platform}] Error getting audio download URL:`, error);
    throw new Error(`Failed to get audio download URL: ${error.message}`);
  }
}

/**
 * Get direct download URL for best quality MP4 or specific format
 */
export async function getDownloadUrl(url: string, formatId?: string): Promise<string> {
  const platform = detectPlatform(url);

  if (!platform) {
    throw new Error("Unsupported platform");
  }

  try {
    const info = await ytDlpWrap.getVideoInfo(url);

    let bestFormat: any = null;

    if (formatId) {
      // Find specific format by ID
      bestFormat = (info.formats || []).find((f: any) => f.format_id === formatId);
    } else if (platform === "youtube") {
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

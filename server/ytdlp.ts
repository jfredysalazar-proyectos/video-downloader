import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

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
 * Get video information without downloading
 */
export async function getVideoInfo(url: string): Promise<VideoInfo> {
  try {
    const platform = detectPlatform(url);
    if (!platform) {
      throw new Error("Unsupported platform");
    }

    // Use yt-dlp to extract video info as JSON
    const { stdout } = await execAsync(
      `yt-dlp --dump-json --no-warnings --no-playlist "${url.replace(/"/g, '\\"')}"`,
    );

    const data = JSON.parse(stdout);

    // Extract formats and filter for video+audio or video-only
    const formats: VideoFormat[] = (data.formats || [])
      .filter((f: any) => f.vcodec !== "none" && f.ext === "mp4")
      .map((f: any) => ({
        formatId: f.format_id,
        quality: f.format_note || f.resolution || `${f.height}p` || "unknown",
        ext: f.ext,
        filesize: f.filesize || f.filesize_approx,
        url: f.url,
        width: f.width,
        height: f.height,
      }))
      .sort((a: VideoFormat, b: VideoFormat) => {
        // Sort by height descending (highest quality first)
        const aHeight = a.height || 0;
        const bHeight = b.height || 0;
        return bHeight - aHeight;
      });

    const videoInfo: VideoInfo = {
      platform,
      title: data.title || "Unknown Title",
      thumbnail: data.thumbnail || "",
      duration: data.duration || 0,
      url: url,
      formats: formats.slice(0, 10), // Limit to top 10 formats
      author: data.uploader || data.channel || undefined,
      viewCount: data.view_count || undefined,
    };

    return videoInfo;
  } catch (error: any) {
    console.error("[yt-dlp] Error getting video info:", error);
    throw new Error(`Failed to get video info: ${error.message}`);
  }
}

/**
 * Get direct download URL for best quality MP4
 */
export async function getDownloadUrl(url: string): Promise<string> {
  try {
    // Get best MP4 format with video+audio
    const { stdout } = await execAsync(
      `yt-dlp -f "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best" --get-url --no-warnings --no-playlist "${url.replace(/"/g, '\\"')}"`,
    );

    const downloadUrl = stdout.trim().split("\n")[0]; // Take first URL if multiple

    if (!downloadUrl) {
      throw new Error("No download URL found");
    }

    return downloadUrl;
  } catch (error: any) {
    console.error("[yt-dlp] Error getting download URL:", error);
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

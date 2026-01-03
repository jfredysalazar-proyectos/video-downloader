import axios from "axios";

// YouTube Media Downloader API configuration
const RAPIDAPI_HOST = "youtube-media-downloader.p.rapidapi.com";
const RAPIDAPI_BASE_URL = `https://${RAPIDAPI_HOST}/v2`;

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
 * Extract video ID from YouTube URL
 */
function extractYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\?\/]+)/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
}

/**
 * Get available formats for a video (for quality selector)
 */
export async function getAvailableFormats(url: string) {
  const platform = detectPlatform(url);

  if (platform !== "youtube") {
    throw new Error("Only YouTube is supported currently. TikTok and Facebook require additional API configuration.");
  }

  const videoId = extractYouTubeVideoId(url);
  if (!videoId) {
    throw new Error("Invalid YouTube URL");
  }

  // Check if API key is provided
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    throw new Error(
      "RAPIDAPI_KEY is required. Please configure it in Settings → Secrets"
    );
  }

  try {
    const response = await axios.get(`${RAPIDAPI_BASE_URL}/video/details`, {
      params: {
        videoId,
        urlAccess: "normal",
        videos: "auto",
        audios: "auto",
      },
      headers: {
        "x-rapidapi-host": RAPIDAPI_HOST,
        "x-rapidapi-key": apiKey,
      },
      timeout: 30000,
    });

    const data = response.data;

    // Extract video formats from the items array
    const videos = data.videos?.items || [];
    const videoFormats = videos
      .filter((v: any) => v.url && v.quality)
      .map((v: any) => ({
        formatId: v.quality,
        quality: v.quality,
        height: v.height,
        ext: v.extension || "mp4",
        filesize: v.size,
        fps: v.fps,
      }))
      .sort((a: any, b: any) => (b.height || 0) - (a.height || 0));

    // Extract audio formats from the items array
    const audios = data.audios?.items || [];
    const audioFormats = audios
      .filter((a: any) => a.url)
      .map((a: any, index: number) => ({
        formatId: `audio-${a.quality || index}`,
        quality: a.quality || `Audio ${index + 1}`,
        bitrate: a.bitrate ? Math.round(a.bitrate / 1000) : null,
        ext: "mp3",
        filesize: a.size,
      }))
      .sort((a: any, b: any) => (b.bitrate || 0) - (a.bitrate || 0));

    return {
      videoFormats: videoFormats.slice(0, 10),
      audioFormats: audioFormats.slice(0, 5),
      title: data.title || "Unknown Title",
      thumbnail: data.thumbnails?.[0]?.url || "",
      duration: data.lengthSeconds || 0,
      author: data.channelTitle || data.author || "Unknown",
      viewCount: data.viewCount || 0,
      supportsFormatSelection: true,
    };
  } catch (error: any) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      throw new Error(
        "Invalid RapidAPI key. Please check your RAPIDAPI_KEY in Settings → Secrets"
      );
    }
    if (error.response?.status === 429) {
      throw new Error("RapidAPI rate limit exceeded. Please try again later");
    }
    console.error("[RapidAPI] Error getting formats:", error.message);
    throw new Error(`Failed to get video formats: ${error.message}`);
  }
}

/**
 * Get video information using RapidAPI
 */
export async function getVideoInfo(url: string): Promise<VideoInfo> {
  const platform = detectPlatform(url);

  if (!platform) {
    throw new Error("Unsupported platform");
  }

  if (platform !== "youtube") {
    throw new Error("Only YouTube is supported currently. TikTok and Facebook require additional API configuration.");
  }

  const videoId = extractYouTubeVideoId(url);
  if (!videoId) {
    throw new Error("Invalid YouTube URL");
  }

  // Check if API key is provided
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    throw new Error(
      "RAPIDAPI_KEY is required. Please configure it in Settings → Secrets"
    );
  }

  try {
    const response = await axios.get(`${RAPIDAPI_BASE_URL}/video/details`, {
      params: {
        videoId,
        urlAccess: "normal",
        videos: "auto",
        audios: "auto",
      },
      headers: {
        "x-rapidapi-host": RAPIDAPI_HOST,
        "x-rapidapi-key": apiKey,
      },
      timeout: 30000,
    });

    const data = response.data;

    // Parse formats from the items array
    const videos = data.videos?.items || [];
    const formats: VideoFormat[] = videos
      .filter((v: any) => v.url && v.quality)
      .map((v: any) => ({
        formatId: v.quality,
        quality: v.quality,
        ext: v.extension || "mp4",
        filesize: v.size,
        url: v.url,
        width: v.width,
        height: v.height,
      }))
      .sort((a: VideoFormat, b: VideoFormat) => {
        const aHeight = a.height || 0;
        const bHeight = b.height || 0;
        return bHeight - aHeight;
      })
      .slice(0, 10);

    const videoInfo: VideoInfo = {
      platform,
      title: data.title || "Unknown Title",
      thumbnail: data.thumbnails?.[0]?.url || "",
      duration: data.lengthSeconds || 0,
      url: url,
      formats,
      author: data.channel?.name || undefined,
      viewCount: data.viewCount || undefined,
    };

    return videoInfo;
  } catch (error: any) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      throw new Error(
        "Invalid RapidAPI key. Please check your RAPIDAPI_KEY in Settings → Secrets"
      );
    }
    if (error.response?.status === 429) {
      throw new Error("RapidAPI rate limit exceeded. Please try again later");
    }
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

  if (platform !== "youtube") {
    throw new Error("Only YouTube is supported currently");
  }

  const videoId = extractYouTubeVideoId(url);
  if (!videoId) {
    throw new Error("Invalid YouTube URL");
  }

  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    throw new Error("RAPIDAPI_KEY is required");
  }

  try {
    const response = await axios.get(`${RAPIDAPI_BASE_URL}/video/details`, {
      params: {
        videoId,
        urlAccess: "normal",
        videos: "false",
        audios: "auto",
      },
      headers: {
        "x-rapidapi-host": RAPIDAPI_HOST,
        "x-rapidapi-key": apiKey,
      },
      timeout: 30000,
    });

    const data = response.data;
    const audios = data.audios?.items || [];

    if (audios.length === 0) {
      throw new Error("No audio formats found");
    }

    // If formatId is provided, try to find matching format
    let selectedAudio;
    if (formatId) {
      // Extract quality from formatId (e.g., "audio-128kbps" -> "128kbps")
      const quality = formatId.replace('audio-', '');
      selectedAudio = audios.find((a: any) => a.url && (a.quality === quality || formatId.includes(String(audios.indexOf(a)))));
    }

    // Fallback to best audio format (first one with URL)
    if (!selectedAudio) {
      selectedAudio = audios.find((a: any) => a.url);
    }

    if (!selectedAudio || !selectedAudio.url) {
      throw new Error("No suitable audio format found");
    }

    return selectedAudio.url;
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

  if (platform !== "youtube") {
    throw new Error("Only YouTube is supported currently");
  }

  const videoId = extractYouTubeVideoId(url);
  if (!videoId) {
    throw new Error("Invalid YouTube URL");
  }

  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    throw new Error("RAPIDAPI_KEY is required");
  }

  try {
    const response = await axios.get(`${RAPIDAPI_BASE_URL}/video/details`, {
      params: {
        videoId,
        urlAccess: "normal",
        videos: "auto",
        audios: "auto",
      },
      headers: {
        "x-rapidapi-host": RAPIDAPI_HOST,
        "x-rapidapi-key": apiKey,
      },
      timeout: 30000,
    });

    const data = response.data;
    const videos = data.videos?.items || [];

    if (videos.length === 0) {
      throw new Error("No video formats found");
    }

    // Filter videos that have audio (combined formats)
    const videosWithAudio = videos.filter((v: any) => v.hasAudio === true);
    const availableVideos = videosWithAudio.length > 0 ? videosWithAudio : videos;

    let selectedVideo: any = null;

    if (formatId) {
      // Find specific format by quality, prefer with audio
      selectedVideo = availableVideos.find((v: any) => v.quality === formatId);
    }

    if (!selectedVideo) {
      // Get best quality video with audio
      selectedVideo = availableVideos.sort((a: any, b: any) => (b.height || 0) - (a.height || 0))[0];
    }

    if (!selectedVideo || !selectedVideo.url) {
      throw new Error("No suitable download format found");
    }

    return selectedVideo.url;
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

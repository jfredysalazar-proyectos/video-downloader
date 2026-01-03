import { describe, it, expect } from "vitest";
import { getTikTokVideoInfo, getTikTokDownloadUrl } from "./services/tiktokApi";

describe("TikTok API23 Integration", () => {
  it("should get TikTok video info using TikTok API23", async () => {
    // Usar un video más reciente de Taylor Swift
    const testUrl = "https://www.tiktok.com/@taylorswift/video/7558098574555254046";

    const videoInfo = await getTikTokVideoInfo(testUrl);

    expect(videoInfo).toBeDefined();
    expect(videoInfo.downloadUrl).toBeDefined();
    expect(videoInfo.downloadUrl).toContain("http");
    expect(videoInfo.title).toBeDefined();
    expect(videoInfo.author).toBeDefined();
    
    console.log("TikTok Video Info:", JSON.stringify(videoInfo, null, 2));
  }, 30000); // 30 segundos de timeout

  it("should get TikTok download URL using TikTok API23", async () => {
    // Usar un video más reciente de Taylor Swift
    const testUrl = "https://www.tiktok.com/@taylorswift/video/7558098574555254046";

    const downloadUrl = await getTikTokDownloadUrl(testUrl);

    expect(downloadUrl).toBeDefined();
    expect(downloadUrl).toContain("http");
    
    console.log("TikTok Download URL:", downloadUrl);
  }, 30000); // 30 segundos de timeout
});

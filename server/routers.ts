import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Download queue management
  queue: router({
    // Add video to download queue
    add: protectedProcedure
      .input(
        z.object({
          videoUrl: z.string().url(),
          platform: z.enum(["tiktok", "youtube", "facebook"]),
          downloadType: z.enum(["video", "audio"]).default("video"),
          formatId: z.string().optional(),
          quality: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { addToQueue } = await import("./db");
        const { getVideoInfo, detectPlatform } = await import("./ytdlp");
        const { getTikTokVideoInfo, isTikTokApiConfigured } = await import("./tiktokApi");
        const { getFacebookVideoInfo, isFacebookApiConfigured } = await import("./facebookApi");

        try {
          let videoInfo: any = null;

          // Get video info based on platform
          if (input.platform === "tiktok") {
            if (!isTikTokApiConfigured()) {
              throw new Error(
                "TikTok API is not configured. Please add APIFY_API_TOKEN to Settings → Secrets"
              );
            }
            const tiktokInfo = await getTikTokVideoInfo(input.videoUrl);
            videoInfo = {
              title: tiktokInfo.title,
              thumbnail: tiktokInfo.thumbnail,
              duration: tiktokInfo.duration,
            };
          } else if (input.platform === "facebook") {
            if (!isFacebookApiConfigured()) {
              throw new Error(
                "Facebook API is not configured. Please add APIFY_API_TOKEN to Settings → Secrets"
              );
            }
            const facebookInfo = await getFacebookVideoInfo(input.videoUrl);
            videoInfo = {
              title: facebookInfo.title,
              thumbnail: facebookInfo.thumbnail,
              duration: facebookInfo.duration,
            };
          } else {
            videoInfo = await getVideoInfo(input.videoUrl);
          }

          // Add to queue
          const queueId = await addToQueue({
            userId: ctx.user.id,
            videoUrl: input.videoUrl,
            platform: input.platform,
            status: "pending",
            downloadType: input.downloadType,
            formatId: input.formatId,
            quality: input.quality,
            videoTitle: videoInfo.title,
            videoThumbnail: videoInfo.thumbnail,
            videoDuration: videoInfo.duration,
          });

          return {
            success: true,
            queueId,
            message: "Video added to download queue",
          };
        } catch (error: any) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error.message || "Failed to add video to queue",
          });
        }
      }),

    // Get user's download queue
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getUserQueue } = await import("./db");
      return await getUserQueue(ctx.user.id);
    }),

    // Delete item from queue
    delete: protectedProcedure
      .input(z.object({ queueId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const { deleteFromQueue } = await import("./db");
        await deleteFromQueue(input.queueId);
        return { success: true };
      }),

    // Process queue item (get download URL)
    process: protectedProcedure
      .input(z.object({ queueId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const { getQueueItem, updateQueueStatus, createDownload } = await import("./db");
        const { getDownloadUrl, getAudioDownloadUrl } = await import("./ytdlp");
        const { getTikTokVideoInfo } = await import("./tiktokApi");
        const { getFacebookVideoInfo } = await import("./facebookApi");

        const queueItem = await getQueueItem(input.queueId);

        if (!queueItem) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Queue item not found",
          });
        }

        if (queueItem.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Not authorized to process this queue item",
          });
        }

        try {
          // Update status to processing
          await updateQueueStatus(input.queueId, "processing");

          let downloadUrl: string;

          if (queueItem.platform === "tiktok") {
            const tiktokInfo = await getTikTokVideoInfo(queueItem.videoUrl);
            if (!tiktokInfo.downloadUrl) {
              throw new Error("Failed to get TikTok download URL");
            }
            downloadUrl = tiktokInfo.downloadUrl;
          } else if (queueItem.platform === "facebook") {
            const facebookInfo = await getFacebookVideoInfo(queueItem.videoUrl);
            if (!facebookInfo.downloadUrl) {
              throw new Error("Failed to get Facebook download URL");
            }
            downloadUrl = facebookInfo.downloadUrl;
          } else if (queueItem.downloadType === "audio") {
            downloadUrl = await getAudioDownloadUrl(queueItem.videoUrl, queueItem.formatId || undefined);
          } else {
            downloadUrl = await getDownloadUrl(queueItem.videoUrl, queueItem.formatId || undefined);
          }

          // Update queue with download URL
          await updateQueueStatus(input.queueId, "completed", {
            downloadUrl,
          });

          // Add to download history
          await createDownload({
            userId: ctx.user.id,
            platform: queueItem.platform,
            videoUrl: queueItem.videoUrl,
            videoTitle: queueItem.videoTitle,
            videoThumbnail: queueItem.videoThumbnail,
            videoDuration: queueItem.videoDuration,
            downloadUrl,
            status: "completed",
          });

          return {
            success: true,
            downloadUrl,
          };
        } catch (error: any) {
          await updateQueueStatus(input.queueId, "failed", {
            errorMessage: error.message,
            retryCount: (queueItem.retryCount || 0) + 1,
          });

          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error.message || "Failed to process download",
          });
        }
      }),
  }),

  video: router({
    // Get available formats for quality selector
    getFormats: publicProcedure
      .input(z.object({ url: z.string().url() }))
      .query(async ({ input }) => {
        const { getAvailableFormats, isValidVideoUrl, detectPlatform } = await import("./ytdlp");

        if (!isValidVideoUrl(input.url)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "URL de video inválida o plataforma no soportada",
          });
        }

        const platform = detectPlatform(input.url);

        // Only YouTube supports format selection for now
        if (platform !== "youtube") {
          return {
            videoFormats: [],
            audioFormats: [],
            supportsFormatSelection: false,
          };
        }

        try {
          const formats = await getAvailableFormats(input.url);
          return {
            ...formats,
            supportsFormatSelection: true,
          };
        } catch (error: any) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error.message || "Error al obtener formatos disponibles",
          });
        }
      }),

    // Validate video URL
    validate: publicProcedure.input(z.object({ url: z.string().url() })).query(async ({ input }) => {
      const { isValidVideoUrl, detectPlatform } = await import("./ytdlp");
      const isValid = isValidVideoUrl(input.url);
      const platform = detectPlatform(input.url);

      return {
        isValid,
        platform,
      };
    }),

    // Get video information
    getInfo: publicProcedure.input(z.object({ url: z.string().url() })).mutation(async ({ input, ctx }) => {
      const { getVideoInfo, isValidVideoUrl } = await import("./ytdlp");

      if (!isValidVideoUrl(input.url)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "URL de video inválida o plataforma no soportada",
        });
      }

      try {
        const videoInfo = await getVideoInfo(input.url);

        // Save to download history if user is authenticated
        if (ctx.user) {
          const { createDownload } = await import("./db");
          await createDownload({
            userId: ctx.user.id,
            platform: videoInfo.platform,
            videoUrl: input.url,
            videoTitle: videoInfo.title,
            videoThumbnail: videoInfo.thumbnail,
            videoDuration: videoInfo.duration,
            status: "pending",
          });
        }

        return videoInfo;
      } catch (error: any) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Error al obtener información del video",
        });
      }
    }),

    // Get download URL
    getDownloadUrl: publicProcedure.input(z.object({ url: z.string().url() })).mutation(async ({ input }) => {
      const { getDownloadUrl, isValidVideoUrl } = await import("./ytdlp");

      if (!isValidVideoUrl(input.url)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "URL de video inválida o plataforma no soportada",
        });
      }

      try {
        const downloadUrl = await getDownloadUrl(input.url);
        return { downloadUrl };
      } catch (error: any) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Error al obtener URL de descarga",
        });
      }
    }),

    // Get user download history
    history: protectedProcedure
      .input(z.object({ limit: z.number().min(1).max(100).optional().default(50) }))
      .query(async ({ ctx, input }) => {
        const { getUserDownloads } = await import("./db");
        const downloads = await getUserDownloads(ctx.user.id, input.limit);
        return downloads;
      }),
  }),
});

export type AppRouter = typeof appRouter;

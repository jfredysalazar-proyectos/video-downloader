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

  video: router({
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

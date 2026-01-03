import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Download queue table for managing multiple video downloads
 */
export const downloadQueue = mysqlTable("download_queue", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  videoUrl: text("videoUrl").notNull(),
  platform: mysqlEnum("platform", ["tiktok", "youtube", "facebook"]).notNull(),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  
  // Video metadata
  videoTitle: text("videoTitle"),
  videoThumbnail: text("videoThumbnail"),
  videoDuration: int("videoDuration"), // in seconds
  
  // Download info
  downloadUrl: text("downloadUrl"),
  downloadType: mysqlEnum("downloadType", ["video", "audio"]).default("video").notNull(),
  quality: varchar("quality", { length: 50 }),
  formatId: varchar("formatId", { length: 50 }),
  fileSize: varchar("fileSize", { length: 50 }),
  
  // Error handling
  errorMessage: text("errorMessage"),
  retryCount: int("retryCount").default(0).notNull(),
  
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type DownloadQueue = typeof downloadQueue.$inferSelect;
export type InsertDownloadQueue = typeof downloadQueue.$inferInsert;

/**
 * Downloads history table for tracking user video downloads
 */
export const downloads = mysqlTable("downloads", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  platform: mysqlEnum("platform", ["tiktok", "youtube", "facebook"]).notNull(),
  videoUrl: text("videoUrl").notNull(),
  videoTitle: text("videoTitle"),
  videoThumbnail: text("videoThumbnail"),
  videoDuration: int("videoDuration"), // in seconds
  downloadUrl: text("downloadUrl"),
  quality: varchar("quality", { length: 20 }), // e.g., "1080p", "720p"
  fileSize: varchar("fileSize", { length: 50 }), // e.g., "25.4 MB"
  status: mysqlEnum("status", ["pending", "completed", "failed"]).default("pending").notNull(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Download = typeof downloads.$inferSelect;
export type InsertDownload = typeof downloads.$inferInsert;
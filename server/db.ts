import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { downloads, InsertDownload, InsertUser, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Download history management functions
 */

export async function createDownload(download: InsertDownload) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create download: database not available");
    return undefined;
  }

  try {
    const result = await db.insert(downloads).values(download);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create download:", error);
    throw error;
  }
}

export async function updateDownload(id: number, data: Partial<InsertDownload>) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update download: database not available");
    return undefined;
  }

  try {
    await db.update(downloads).set(data).where(eq(downloads.id, id));
  } catch (error) {
    console.error("[Database] Failed to update download:", error);
    throw error;
  }
}

export async function getUserDownloads(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get downloads: database not available");
    return [];
  }

  try {
    const result = await db
      .select()
      .from(downloads)
      .where(eq(downloads.userId, userId))
      .orderBy(desc(downloads.createdAt))
      .limit(limit);
    return result;
  } catch (error) {
    console.error("[Database] Failed to get downloads:", error);
    return [];
  }
}

export async function getDownloadById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get download: database not available");
    return undefined;
  }

  try {
    const result = await db.select().from(downloads).where(eq(downloads.id, id)).limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get download:", error);
    return undefined;
  }
}


// Download Queue Management
export async function addToQueue(queueItem: any) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const { downloadQueue } = await import("../drizzle/schema");
  const [result] = await db.insert(downloadQueue).values(queueItem);
  return result.insertId;
}

export async function getUserQueue(userId: number) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  const { downloadQueue } = await import("../drizzle/schema");
  const { desc } = await import("drizzle-orm");
  
  return await db
    .select()
    .from(downloadQueue)
    .where(eq(downloadQueue.userId, userId))
    .orderBy(desc(downloadQueue.createdAt));
}

export async function updateQueueStatus(
  queueId: number,
  status: "pending" | "processing" | "completed" | "failed",
  updates?: any
) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const { downloadQueue } = await import("../drizzle/schema");
  const updateData: any = { status, ...updates };

  if (status === "completed") {
    updateData.completedAt = new Date();
  }

  await db
    .update(downloadQueue)
    .set(updateData)
    .where(eq(downloadQueue.id, queueId));
}

export async function deleteFromQueue(queueId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const { downloadQueue } = await import("../drizzle/schema");
  await db
    .delete(downloadQueue)
    .where(eq(downloadQueue.id, queueId));
}

export async function getQueueItem(queueId: number) {
  const db = await getDb();
  if (!db) {
    return null;
  }

  const { downloadQueue } = await import("../drizzle/schema");
  const [item] = await db
    .select()
    .from(downloadQueue)
    .where(eq(downloadQueue.id, queueId))
    .limit(1);

  return item || null;
}

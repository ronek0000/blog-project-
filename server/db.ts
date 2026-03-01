import {
  eq,
  or,
  like,
  desc,
  asc,
  and,
} from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  InsertPost,
  posts,
  InsertComment,
  comments,
  InsertCategory,
  categories,
  InsertTag,
  tags,
  InsertEmailNotification,
  emailNotifications,
} from "../drizzle/schema";
import { ENV } from './_core/env';
import { nanoid } from "nanoid";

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

// ---------------------------------------------------------------------------
// Local (password-based) auth helpers
// ---------------------------------------------------------------------------

/**
 * Look up a user by their email address OR username.
 * Used during login to support both identifiers.
 */
export async function getUserByEmailOrUsername(identifier: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(
      or(
        eq(users.email, identifier),
        eq(users.username, identifier),
      )
    )
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Create a brand-new local user with a hashed password.
 * Generates a unique `openId` automatically (no OAuth provider needed).
 * Returns the newly created user row.
 */
export async function createLocalUserWithPassword(data: {
  username: string;
  email: string;
  passwordHash: string;
  bio?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Generate a unique openId for local users (prefixed to distinguish from OAuth)
  const openId = `local_${nanoid(21)}`;

  await db.insert(users).values({
    openId,
    username: data.username,
    email: data.email,
    passwordHash: data.passwordHash,
    bio: data.bio ?? null,
    loginMethod: "local",
    name: data.username,
    lastSignedIn: new Date(),
  });

  const created = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  if (!created[0]) {
    throw new Error("Failed to retrieve newly created user");
  }

  return created[0];
}

// Posts queries
export async function createPost(data: InsertPost) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(posts).values(data);
  return result;
}

export async function getPostBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(posts)
    .where(eq(posts.slug, slug))
    .leftJoin(users, eq(posts.authorId, users.id))
    .limit(1);
  return result[0];
}

export async function getPublishedPosts(
  limit: number = 10,
  offset: number = 0,
  categoryId?: number,
  search?: string
) {
  const db = await getDb();
  if (!db) return [];
  
  const conditions: any[] = [eq(posts.published, true)];
  
  if (categoryId) {
    conditions.push(eq(posts.categoryId, categoryId));
  }
  
  if (search) {
    conditions.push(
      or(
        like(posts.title, `%${search}%`),
        like(posts.content, `%${search}%`)
      )
    );
  }
  
  return db
    .select()
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(desc(posts.publishedAt))
    .limit(limit)
    .offset(offset);
}

export async function getUserPosts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(posts)
    .where(eq(posts.authorId, userId))
    .orderBy(desc(posts.createdAt));
}

export async function updatePost(id: number, data: Partial<InsertPost>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(posts).set(data).where(eq(posts.id, id));
}

export async function deletePost(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(posts).where(eq(posts.id, id));
}

// Comments queries
export async function createComment(data: InsertComment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(comments).values(data);
}

export async function getPostComments(postId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(comments)
    .leftJoin(users, eq(comments.authorId, users.id))
    .where(and(eq(comments.postId, postId), eq(comments.approved, true)))
    .orderBy(asc(comments.createdAt));
}

export async function updateComment(id: number, data: Partial<InsertComment>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(comments).set(data).where(eq(comments.id, id));
}

export async function deleteComment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(comments).where(eq(comments.id, id));
}

// Categories queries
export async function getCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories).orderBy(asc(categories.name));
}

export async function getCategoryBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);
  return result[0];
}

export async function createCategory(data: InsertCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(categories).values(data);
}

// Tags queries
export async function getTags() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(tags).orderBy(asc(tags.name));
}

export async function getOrCreateTag(name: string, slug: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db
    .select()
    .from(tags)
    .where(eq(tags.slug, slug))
    .limit(1);
  if (existing.length > 0) return existing[0];
  await db.insert(tags).values({ name, slug });
  const created = await db
    .select()
    .from(tags)
    .where(eq(tags.slug, slug))
    .limit(1);
  return created[0];
}

// Email notifications
export async function createEmailNotification(
  data: InsertEmailNotification
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(emailNotifications).values(data);
}

export async function getUnsentNotifications() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(emailNotifications).where(eq(emailNotifications.sent, false));
}

// User profile updates
export async function updateUserProfile(
  userId: number,
  updates: { name?: string; bio?: string; avatar?: string }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: Record<string, unknown> = {};
  if (updates.name !== undefined) updateData.name = updates.name || null;
  if (updates.bio !== undefined) updateData.bio = updates.bio || null;
  if (updates.avatar !== undefined) updateData.avatar = updates.avatar || null;

  if (Object.keys(updateData).length === 0) {
    return undefined;
  }

  return db.update(users).set(updateData).where(eq(users.id, userId));
}

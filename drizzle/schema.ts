import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  longtext,
  index,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow and user profiles.
 *
 * Local (password-based) users have `username` and `passwordHash` set.
 * OAuth users may leave those columns null.
 */
export const users = mysqlTable(
  "users",
  {
    id: int("id").autoincrement().primaryKey(),
    openId: varchar("openId", { length: 64 }).notNull().unique(),
    name: text("name"),
    email: varchar("email", { length: 320 }).unique(),
    username: varchar("username", { length: 50 }).unique(),
    passwordHash: varchar("passwordHash", { length: 256 }),
    bio: text("bio"),
    avatar: varchar("avatar", { length: 500 }),
    loginMethod: varchar("loginMethod", { length: 64 }),
    role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
    lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: index("email_idx").on(table.email),
    openIdIdx: index("openId_idx").on(table.openId),
    usernameIdx: index("username_idx").on(table.username),
  })
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Categories table for organizing blog posts
 */
export const categories = mysqlTable(
  "categories",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 100 }).notNull().unique(),
    slug: varchar("slug", { length: 100 }).notNull().unique(),
    description: text("description"),
    color: varchar("color", { length: 7 }).default("#3B82F6"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    slugIdx: index("slug_idx").on(table.slug),
  })
);

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * Tags table for tagging blog posts
 */
export const tags = mysqlTable(
  "tags",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 100 }).notNull().unique(),
    slug: varchar("slug", { length: 100 }).notNull().unique(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    slugIdx: index("slug_idx").on(table.slug),
  })
);

export type Tag = typeof tags.$inferSelect;
export type InsertTag = typeof tags.$inferInsert;

/**
 * Blog posts table with markdown support and featured images
 */
export const posts = mysqlTable(
  "posts",
  {
    id: int("id").autoincrement().primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    content: longtext("content").notNull(),
    excerpt: text("excerpt"),
    featuredImage: varchar("featuredImage", { length: 500 }),
    authorId: int("authorId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    categoryId: int("categoryId").references(() => categories.id, {
      onDelete: "set null",
    }),
    seoTitle: varchar("seoTitle", { length: 255 }),
    seoDescription: varchar("seoDescription", { length: 500 }),
    seoKeywords: varchar("seoKeywords", { length: 500 }),
    published: boolean("published").default(false).notNull(),
    publishedAt: timestamp("publishedAt"),
    viewCount: int("viewCount").default(0).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    slugIdx: index("slug_idx").on(table.slug),
    authorIdx: index("authorId_idx").on(table.authorId),
    categoryIdx: index("categoryId_idx").on(table.categoryId),
    publishedIdx: index("published_idx").on(table.published),
  })
);

export type Post = typeof posts.$inferSelect;
export type InsertPost = typeof posts.$inferInsert;

/**
 * Junction table for many-to-many relationship between posts and tags
 */
export const postsTags = mysqlTable(
  "posts_tags",
  {
    postId: int("postId")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    tagId: int("tagId")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => ({
    pk: { primaryKey: [table.postId, table.tagId] },
    postIdx: index("postId_idx").on(table.postId),
    tagIdx: index("tagId_idx").on(table.tagId),
  })
);

export type PostTag = typeof postsTags.$inferSelect;
export type InsertPostTag = typeof postsTags.$inferInsert;

/**
 * Comments table for user comments on blog posts
 */
export const comments = mysqlTable(
  "comments",
  {
    id: int("id").autoincrement().primaryKey(),
    content: text("content").notNull(),
    postId: int("postId")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    authorId: int("authorId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentCommentId: int("parentCommentId"),
    approved: boolean("approved").default(true).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    postIdx: index("postId_idx").on(table.postId),
    authorIdx: index("authorId_idx").on(table.authorId),
    parentIdx: index("parentCommentId_idx").on(table.parentCommentId),
  })
);

export type Comment = typeof comments.$inferSelect;
export type InsertComment = typeof comments.$inferInsert;

/**
 * Email notifications log for tracking sent notifications
 */
export const emailNotifications = mysqlTable(
  "email_notifications",
  {
    id: int("id").autoincrement().primaryKey(),
    recipientEmail: varchar("recipientEmail", { length: 320 }).notNull(),
    type: mysqlEnum("type", [
      "new_comment",
      "new_user",
      "post_published",
    ]).notNull(),
    subject: varchar("subject", { length: 255 }).notNull(),
    content: text("content").notNull(),
    relatedPostId: int("relatedPostId"),
    relatedCommentId: int("relatedCommentId"),
    relatedUserId: int("relatedUserId"),
    sent: boolean("sent").default(false).notNull(),
    sentAt: timestamp("sentAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    typeIdx: index("type_idx").on(table.type),
    sentIdx: index("sent_idx").on(table.sent),
  })
);

export type EmailNotification = typeof emailNotifications.$inferSelect;
export type InsertEmailNotification = typeof emailNotifications.$inferInsert;

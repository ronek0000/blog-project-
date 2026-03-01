import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { sdk } from "./_core/sdk";

import {
  createPost,
  getPostBySlug,
  getPublishedPosts,
  getUserPosts,
  updatePost,
  deletePost,
  createComment,
  getPostComments,
  updateComment,
  deleteComment,
  getCategories,
  getCategoryBySlug,
  createCategory,
  getTags,
  getOrCreateTag,
  updateUserProfile,
  getUserByEmailOrUsername,
  createLocalUserWithPassword,
} from "./db";

import { hashPassword, verifyPassword } from "./_core/password";

/**
 * Simple slugify helper for blog posts.
 */
function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const appRouter = router({
  // ---------------------------------------------------------------------------
  // System
  // ---------------------------------------------------------------------------
  // Health checks / system info
  system: systemRouter,

  // ---------------------------------------------------------------------------
  // Auth
  // ---------------------------------------------------------------------------
  auth: router({
    /**
     * Return the currently authenticated user (or null).
     * Used by useAuth() hook on the frontend.
     */
    me: publicProcedure.query(({ ctx }) => {
      return ctx.user ?? null;
    }),

    /**
     * Register a new user with username, email, password.
     * Also starts a session immediately (sets cookie).
     */
    register: publicProcedure
      .input(
        z.object({
          username: z
            .string()
            .min(3, "اسم المستخدم يجب أن يكون 3 أحرف على الأقل")
            .max(50),
          email: z.string().email("البريد الإلكتروني غير صالح"),
          password: z
            .string()
            .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل"),
          bio: z.string().max(500).optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        // Check email uniqueness
        const existingByEmail = await getUserByEmailOrUsername(input.email);
        if (existingByEmail?.email === input.email) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "هذا البريد الإلكتروني مسجّل بالفعل",
          });
        }

        // Check username uniqueness
        const existingByUsername = await getUserByEmailOrUsername(
          input.username,
        );
        if (existingByUsername?.username === input.username) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "اسم المستخدم مستخدم بالفعل",
          });
        }

        // Hash password
        const passwordHash = hashPassword(input.password);

        // Create user
        const user = await createLocalUserWithPassword({
          username: input.username,
          email: input.email,
          passwordHash,
          bio: input.bio,
        });

        // Create session token & set cookie
        const sessionToken = await sdk.createSessionToken(user.openId, {
          name: user.name || user.username || "",
          expiresInMs: ONE_YEAR_MS,
        });

        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, {
          ...cookieOptions,
          maxAge: ONE_YEAR_MS,
        });

        return { success: true } as const;
      }),

    /**
     * Login via email OR username + password.
     */
    login: publicProcedure
      .input(
        z.object({
          identifier: z
            .string()
            .min(1, "البريد الإلكتروني أو اسم المستخدم مطلوب"),
          password: z.string().min(1, "كلمة المرور مطلوبة"),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const identifier = input.identifier.trim();

        const user = await getUserByEmailOrUsername(identifier);
        if (!user || !user.passwordHash) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "بيانات تسجيل الدخول غير صحيحة",
          });
        }

        const ok = verifyPassword(input.password, user.passwordHash);
        if (!ok) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "بيانات تسجيل الدخول غير صحيحة",
          });
        }

        const sessionToken = await sdk.createSessionToken(user.openId, {
          name: user.name || user.username || "",
          expiresInMs: ONE_YEAR_MS,
        });

        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, {
          ...cookieOptions,
          maxAge: ONE_YEAR_MS,
        });

        return { success: true } as const;
      }),

    /**
     * Logout: clear the session cookie.
     */
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ---------------------------------------------------------------------------
  // Profile
  // ---------------------------------------------------------------------------
  profile: router({
    /**
     * Get current user's profile.
     */
    me: protectedProcedure.query(({ ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({ code: "UNAUTHORIZED" });
      }
      return ctx.user;
    }),

    /**
     * Update user profile (name, bio, avatar).
     */
    update: protectedProcedure
      .input(
        z.object({
          name: z.string().max(200).optional(),
          bio: z.string().max(500).optional(),
          avatar: z.string().url().max(500).nullable().optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) {
          throw new TRPCError({ code: "UNAUTHORIZED" });
        }

        await updateUserProfile(ctx.user.id, {
          name: input.name,
          bio: input.bio,
          avatar: input.avatar ?? undefined,
        });

        return { success: true } as const;
      }),
  }),

  // ---------------------------------------------------------------------------
  // Posts
  // ---------------------------------------------------------------------------
  posts: router({
    /**
     * Public list of published posts (with optional pagination, category, search).
     */
    list: publicProcedure
      .input(
        z
          .object({
            limit: z.number().int().min(1).max(50).optional(),
            offset: z.number().int().min(0).optional(),
            categorySlug: z.string().optional(),
            search: z.string().optional(),
          })
          .optional(),
      )
      .query(async ({ input }) => {
        const limit = input?.limit ?? 10;
        const offset = input?.offset ?? 0;

        let categoryId: number | undefined;
        if (input?.categorySlug) {
          const category = await getCategoryBySlug(input.categorySlug);
          if (category) {
            categoryId = category.id;
          }
        }

        const rows = await getPublishedPosts(
          limit,
          offset,
          categoryId,
          input?.search,
        );

        return rows;
      }),

    /**
     * Get a single post by slug.
     */
    bySlug: publicProcedure
      .input(
        z.object({
          slug: z.string().min(1),
        }),
      )
      .query(async ({ input }) => {
        const row = await getPostBySlug(input.slug);
        if (!row) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "المقال غير موجود",
          });
        }
        return row;
      }),

    /**
     * Posts authored by current user.
     */
    myPosts: protectedProcedure
      .input(
        z
          .object({
            limit: z.number().int().min(1).max(50).optional(),
            offset: z.number().int().min(0).optional(),
          })
          .optional(),
      )
      .query(async ({ ctx, input }) => {
        if (!ctx.user) {
          throw new TRPCError({ code: "UNAUTHORIZED" });
        }

        const all = await getUserPosts(ctx.user.id);
        const offset = input?.offset ?? 0;
        const limit = input?.limit ?? all.length;

        return all.slice(offset, offset + limit);
      }),

    /**
     * Create a new post (logged-in users only).
     */
    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(3, "العنوان يجب أن يكون 3 أحرف على الأقل"),
          content: z.string().min(1, "المحتوى مطلوب"),
          categoryId: z.number().int().positive().optional(),
          imageUrl: z.string().url().max(500).optional(),
          published: z.boolean().optional(),
          slug: z.string().min(1).optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) {
          throw new TRPCError({ code: "UNAUTHORIZED" });
        }

        const slug = input.slug?.trim() || slugify(input.title);

        await createPost({
          // These keys assume your posts table has these columns.
          // Casting to any to avoid TS complaining if schema has more fields.
          title: input.title,
          slug,
          content: input.content,
          authorId: ctx.user.id,
          categoryId: input.categoryId ?? null,
          image: input.imageUrl ?? null,
          published: input.published ?? true,
        } as any);

        return { success: true } as const;
      }),

    /**
     * Update a post (author or admin).
     */
    update: protectedProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          title: z.string().min(3).optional(),
          content: z.string().min(1).optional(),
          categoryId: z.number().int().positive().optional(),
          imageUrl: z.string().url().max(500).optional(),
          published: z.boolean().optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) {
          throw new TRPCError({ code: "UNAUTHORIZED" });
        }

        const myPosts = await getUserPosts(ctx.user.id);
        const ownsPost = myPosts.some((p: any) => p.id === input.id);
        const isAdmin = ctx.user.role === "admin";

        if (!ownsPost && !isAdmin) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "غير مصرح لك بتعديل هذا المقال",
          });
        }

        const updateData: Record<string, unknown> = {};
        if (input.title !== undefined) updateData.title = input.title;
        if (input.content !== undefined) updateData.content = input.content;
        if (input.categoryId !== undefined)
          updateData.categoryId = input.categoryId;
        if (input.imageUrl !== undefined) updateData.image = input.imageUrl;
        if (input.published !== undefined)
          updateData.published = input.published;

        if (Object.keys(updateData).length === 0) {
          return { success: true } as const;
        }

        await updatePost(input.id, updateData as any);

        return { success: true } as const;
      }),

    /**
     * Delete a post (author or admin).
     */
    delete: protectedProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) {
          throw new TRPCError({ code: "UNAUTHORIZED" });
        }

        const myPosts = await getUserPosts(ctx.user.id);
        const ownsPost = myPosts.some((p: any) => p.id === input.id);
        const isAdmin = ctx.user.role === "admin";

        if (!ownsPost && !isAdmin) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "غير مصرح لك بحذف هذا المقال",
          });
        }

        await deletePost(input.id);

        return { success: true } as const;
      }),
  }),

  // ---------------------------------------------------------------------------
  // Comments
  // ---------------------------------------------------------------------------
  comments: router({
    /**
     * Get approved comments for a post (public).
     */
    listForPost: publicProcedure
      .input(
        z.object({
          postId: z.number().int().positive(),
        }),
      )
      .query(async ({ input }) => {
        const comments = await getPostComments(input.postId);
        return comments;
      }),

    /**
     * Create a comment on a post (logged-in users only).
     */
    create: protectedProcedure
      .input(
        z.object({
          postId: z.number().int().positive(),
          content: z.string().min(1, "لا يمكن أن يكون التعليق فارغاً"),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) {
          throw new TRPCError({ code: "UNAUTHORIZED" });
        }

        await createComment({
          postId: input.postId,
          authorId: ctx.user.id,
          content: input.content,
          approved: true, // or false if you want moderation
        } as any);

        return { success: true } as const;
      }),

    /**
     * Update a comment (basic; you can enhance with author/admin checks).
     */
    update: protectedProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          content: z.string().min(1),
        }),
      )
      .mutation(async ({ input }) => {
        await updateComment(input.id, { content: input.content } as any);
        return { success: true } as const;
      }),

    /**
     * Delete a comment.
     */
    delete: protectedProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
        }),
      )
      .mutation(async ({ input }) => {
        await deleteComment(input.id);
        return { success: true } as const;
      }),
  }),

  // ---------------------------------------------------------------------------
  // Categories
  // ---------------------------------------------------------------------------
  categories: router({
    list: publicProcedure.query(async () => {
      return getCategories();
    }),

    bySlug: publicProcedure
      .input(
        z.object({
          slug: z.string().min(1),
        }),
      )
      .query(async ({ input }) => {
        const category = await getCategoryBySlug(input.slug);
        if (!category) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "القسم غير موجود",
          });
        }
        return category;
      }),

    // Admin-only create (simple role check)
    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).max(100),
          slug: z.string().min(1).max(100),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user || ctx.user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "فقط المشرف يمكنه إنشاء الأقسام",
          });
        }

        await createCategory({
          name: input.name,
          slug: input.slug,
        } as any);

        return { success: true } as const;
      }),
  }),

  // ---------------------------------------------------------------------------
  // Tags (simple support)
  // ---------------------------------------------------------------------------
  tags: router({
    list: publicProcedure.query(async () => {
      return getTags();
    }),

    createOrGet: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).max(100),
          slug: z.string().min(1).max(100),
        }),
      )
      .mutation(async ({ input }) => {
        const tag = await getOrCreateTag(input.name, input.slug);
        return tag;
      }),
  }),
});

export type AppRouter = typeof appRouter;
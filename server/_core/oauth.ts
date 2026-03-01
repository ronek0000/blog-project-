import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { ENV } from "./env";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

export function registerOAuthRoutes(app: Express) {
  // ---------------------------------------------------------------------------
  // 1) Normal Manus OAuth callback (kept for future real deployment)
  // ---------------------------------------------------------------------------
  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);

      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }

      await db.upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: new Date(),
      });

      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
      });

      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });

  // ---------------------------------------------------------------------------
  // 2) Local DEV login:
  //    When VITE_APP_ID is "local" or empty, allow login without Manus.
  //    This creates a fake admin user and sets the same session cookie.
  // ---------------------------------------------------------------------------
  if (!ENV.appId || ENV.appId === "local") {
    app.get("/api/dev-login", async (req: Request, res: Response) => {
      try {
        const openId = "dev-user-1";
        const name = "Local Admin";

        // Create or update a user in the DB with admin role
        await db.upsertUser({
          openId,
          name,
          role: "admin",
          lastSignedIn: new Date(),
        });

        // Create a session token just like Manus would
        const sessionToken = await sdk.createSessionToken(openId, {
          name,
          expiresInMs: ONE_YEAR_MS,
        });

        const cookieOptions = getSessionCookieOptions(req);
        res.cookie(COOKIE_NAME, sessionToken, {
          ...cookieOptions,
          maxAge: ONE_YEAR_MS,
        });

        // Go back to the app home page as a logged-in admin
        res.redirect(302, "/");
      } catch (error) {
        console.error("[DevAuth] Local dev login failed", error);
        res.status(500).json({ error: "Dev login failed" });
      }
    });
  }
}
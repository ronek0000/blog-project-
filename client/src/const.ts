export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Generate login URL at runtime so redirect URI reflects the current origin.
export const getLoginUrl = () => {
  const appId = import.meta.env.VITE_APP_ID;
  const oauthPortalUrl =
    import.meta.env.VITE_OAUTH_PORTAL_URL || "https://manus.im";

  // ---------------------------------------------------------------------------
  // Local/dev mode:
  // If we're using the placeholder "local" app id (or no app id),
  // then DON'T call manus.im at all. Use the local dev login endpoint instead.
  // ---------------------------------------------------------------------------
  if (!appId || appId === "local") {
    // This will go to http://localhost:3000/api/dev-login
    return "/api/dev-login";
  }

  // ---------------------------------------------------------------------------
  // Real Manus OAuth (for when you actually have a Manus app id configured)
  // ---------------------------------------------------------------------------
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);

  const url = new URL(`${oauthPortalUrl}/app-auth`);
  url.searchParams.set("appId", appId);
  url.searchParams.set("redirectUri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("type", "signIn");

  return url.toString();
};
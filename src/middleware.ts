export { default } from "next-auth/middleware";

// Everything under the app shell (and its API routes) requires a session.
// Auth pages, the signup/invite flow, and static assets stay open.
export const config = {
  matcher: [
    "/",
    "/countdown/:path*",
    "/timezones/:path*",
    "/journal/:path*",
    "/connect/:path*",
    "/trip/:path*",
    "/settings/:path*",
    "/api/relationship/:path*",
    "/api/journal/:path*",
    "/api/profile/:path*",
    "/api/ping/:path*",
    "/api/prompt/:path*",
    "/api/duel/:path*",
    "/api/trip/:path*",
    "/api/push/:path*",
    // Deliberately NOT matching /api/cron/* — that route authenticates via
    // CRON_SECRET instead of a user session (Vercel Cron has no session).
  ],
};

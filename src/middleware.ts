export { default } from "next-auth/middleware";

// Everything under the app shell (and its API routes) requires a session.
// Auth pages, the signup/invite flow, and static assets stay open.
export const config = {
  matcher: [
    "/",
    "/countdown/:path*",
    "/timezones/:path*",
    "/journal/:path*",
    "/settings/:path*",
    "/api/relationship/:path*",
    "/api/journal/:path*",
    "/api/profile/:path*",
  ],
};

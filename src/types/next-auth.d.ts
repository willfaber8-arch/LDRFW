import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      accentColor?: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    accentColor?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    accentColor?: string;
  }
}

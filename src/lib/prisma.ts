import { PrismaClient } from "@prisma/client";

// Reuse a single PrismaClient across hot reloads in dev / lambda warm starts,
// per the standard Next.js + Prisma guidance.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

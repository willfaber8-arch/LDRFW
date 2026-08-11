import { cache } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Full current-user record, or null if not signed in. Memoized per request. */
export const getCurrentUser = cache(async () => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return prisma.user.findUnique({ where: { id: session.user.id } });
});

/** Same as getCurrentUser but redirects to /login when unauthenticated. */
export async function requireCurrentUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** This app only ever has two accounts — return the other one, if it exists. */
export async function getPartner(currentUserId: string) {
  return prisma.user.findFirst({ where: { id: { not: currentUserId } } });
}

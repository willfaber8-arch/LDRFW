import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DEFAULT_REACTION = "heart";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const entry = await prisma.journalEntry.findUnique({ where: { id: params.id } });
  if (!entry || entry.deletedAt) {
    return NextResponse.json({ error: "Entry not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const type = (body as { type?: string }).type || DEFAULT_REACTION;

  const existing = await prisma.journalReaction.findUnique({
    where: {
      entryId_userId_type: {
        entryId: entry.id,
        userId: session.user.id,
        type,
      },
    },
  });

  if (existing) {
    await prisma.journalReaction.delete({ where: { id: existing.id } });
    return NextResponse.json({ reacted: false });
  }

  await prisma.journalReaction.create({
    data: { entryId: entry.id, userId: session.user.id, type },
  });
  return NextResponse.json({ reacted: true });
}

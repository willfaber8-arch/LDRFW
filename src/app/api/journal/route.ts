import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const entryInclude = {
  author: { select: { id: true, name: true, accentColor: true } },
  reactions: {
    include: { user: { select: { id: true, name: true } } },
  },
} as const;

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const entries = await prisma.journalEntry.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: entryInclude,
    take: 200,
  });

  return NextResponse.json({ entries });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { content, moodTag } = body as { content?: string; moodTag?: string | null };
  if (!content?.trim()) {
    return NextResponse.json({ error: "An entry needs some words in it." }, { status: 400 });
  }
  if (content.length > 5000) {
    return NextResponse.json({ error: "That entry is too long (5000 characters max)." }, { status: 400 });
  }

  const entry = await prisma.journalEntry.create({
    data: {
      authorId: session.user.id,
      content: content.trim(),
      moodTag: moodTag || null,
    },
    include: entryInclude,
  });

  return NextResponse.json({ entry }, { status: 201 });
}

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DELETE_GRACE_PERIOD_MS = 15 * 60 * 1000; // 15 minutes

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const entry = await prisma.journalEntry.findUnique({ where: { id: params.id } });
  if (!entry || entry.deletedAt) {
    return NextResponse.json({ error: "Entry not found." }, { status: 404 });
  }
  if (entry.authorId !== session.user.id) {
    return NextResponse.json({ error: "You can only delete your own entries." }, { status: 403 });
  }

  const age = Date.now() - entry.createdAt.getTime();
  if (age > DELETE_GRACE_PERIOD_MS) {
    return NextResponse.json(
      { error: "This entry is past its 15-minute delete window — it's part of the journal now." },
      { status: 403 }
    );
  }

  await prisma.journalEntry.update({
    where: { id: entry.id },
    data: { deletedAt: new Date() },
  });

  return NextResponse.json({ ok: true });
}

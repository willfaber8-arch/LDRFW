import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const item = await prisma.tripItem.findUnique({ where: { id: params.id } });
  if (!item) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const { isDone, title } = (body as { isDone?: boolean; title?: string } | null) ?? {};

  const updated = await prisma.tripItem.update({
    where: { id: item.id },
    data: {
      ...(isDone !== undefined ? { isDone } : {}),
      ...(title !== undefined && title.trim() ? { title: title.trim() } : {}),
    },
    include: { createdBy: { select: { id: true, name: true, accentColor: true } } },
  });

  return NextResponse.json({ item: updated });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const item = await prisma.tripItem.findUnique({ where: { id: params.id } });
  if (!item) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }

  // Either partner can clear items — it's a shared list, not personal notes.
  await prisma.tripItem.delete({ where: { id: item.id } });

  return NextResponse.json({ ok: true });
}

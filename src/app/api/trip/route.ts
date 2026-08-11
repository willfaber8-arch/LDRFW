import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const VALID_CATEGORIES = ["packing", "itinerary", "booking", "note"];

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const items = await prisma.tripItem.findMany({
    orderBy: [{ isDone: "asc" }, { createdAt: "asc" }],
    include: { createdBy: { select: { id: true, name: true, accentColor: true } } },
  });

  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const { title, category, dueDate } = (body as { title?: string; category?: string; dueDate?: string | null } | null) ?? {};

  if (!title?.trim()) {
    return NextResponse.json({ error: "Give it a title." }, { status: 400 });
  }
  if (category && !VALID_CATEGORIES.includes(category)) {
    return NextResponse.json({ error: "That's not a valid category." }, { status: 400 });
  }

  const item = await prisma.tripItem.create({
    data: {
      title: title.trim(),
      category: (category as "packing" | "itinerary" | "booking" | "note") || "note",
      dueDate: dueDate ? new Date(dueDate) : null,
      createdById: session.user.id,
    },
    include: { createdBy: { select: { id: true, name: true, accentColor: true } } },
  });

  return NextResponse.json({ item }, { status: 201 });
}

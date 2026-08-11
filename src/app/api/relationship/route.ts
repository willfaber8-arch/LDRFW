import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const config = await prisma.relationshipConfig.findFirst({
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ config });
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { reunionDate, relationshipStartDate, note } = body as {
    reunionDate?: string | null;
    relationshipStartDate?: string | null;
    note?: string | null;
  };

  const existing = await prisma.relationshipConfig.findFirst({
    orderBy: { updatedAt: "desc" },
  });

  const data = {
    reunionDate: reunionDate === undefined ? undefined : reunionDate ? new Date(reunionDate) : null,
    relationshipStartDate:
      relationshipStartDate === undefined
        ? undefined
        : relationshipStartDate
          ? new Date(relationshipStartDate)
          : null,
    note: note === undefined ? undefined : note,
    updatedById: session.user.id,
  };

  const config = existing
    ? await prisma.relationshipConfig.update({ where: { id: existing.id }, data })
    : await prisma.relationshipConfig.create({
        data: {
          reunionDate: data.reunionDate ?? null,
          relationshipStartDate: data.relationshipStartDate ?? null,
          note: data.note ?? null,
          updatedById: session.user.id,
        },
      });

  return NextResponse.json({ config });
}

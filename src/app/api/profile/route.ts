import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const VALID_COLORS = ["amber", "ember", "moss", "dusk"];

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { name, timezone, accentColor, awakeStart, awakeEnd } = body as {
    name?: string;
    timezone?: string;
    accentColor?: string;
    awakeStart?: number;
    awakeEnd?: number;
  };

  const data: Record<string, unknown> = {};
  if (name !== undefined) {
    if (!name.trim()) {
      return NextResponse.json({ error: "Name can't be empty." }, { status: 400 });
    }
    data.name = name.trim();
  }
  if (timezone !== undefined) {
    if (!timezone.trim()) {
      return NextResponse.json({ error: "Timezone can't be empty." }, { status: 400 });
    }
    data.timezone = timezone.trim();
  }
  if (accentColor !== undefined) {
    if (!VALID_COLORS.includes(accentColor)) {
      return NextResponse.json({ error: "That's not a valid accent color." }, { status: 400 });
    }
    data.accentColor = accentColor;
  }
  if (awakeStart !== undefined) {
    if (!Number.isInteger(awakeStart) || awakeStart < 0 || awakeStart > 23) {
      return NextResponse.json({ error: "Awake-from hour must be 0-23." }, { status: 400 });
    }
    data.awakeStart = awakeStart;
  }
  if (awakeEnd !== undefined) {
    if (!Number.isInteger(awakeEnd) || awakeEnd < 0 || awakeEnd > 23) {
      return NextResponse.json({ error: "Awake-until hour must be 0-23." }, { status: 400 });
    }
    data.awakeEnd = awakeEnd;
  }

  const user = await prisma.user.update({ where: { id: session.user.id }, data });

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      timezone: user.timezone,
      accentColor: user.accentColor,
      awakeStart: user.awakeStart,
      awakeEnd: user.awakeEnd,
    },
  });
}

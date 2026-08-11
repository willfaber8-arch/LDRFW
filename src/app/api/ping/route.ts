import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendPushToUser } from "@/lib/push";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  // The most recent ping sent *to* me (i.e. by anyone else) that I haven't seen yet.
  const latestUnseen = await prisma.ping.findFirst({
    where: { senderId: { not: session.user.id }, seenAt: null },
    orderBy: { createdAt: "desc" },
    include: { sender: { select: { name: true, accentColor: true } } },
  });

  return NextResponse.json({ latestUnseen });
}

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const sender = await prisma.user.findUnique({ where: { id: session.user.id } });
  const partner = await prisma.user.findFirst({ where: { id: { not: session.user.id } } });

  const ping = await prisma.ping.create({ data: { senderId: session.user.id } });

  if (partner && sender) {
    await sendPushToUser(partner.id, {
      title: `${sender.name.split(" ")[0]} is thinking of you 💛`,
      body: "Tap to say hi back.",
      url: "/",
      tag: "ping",
    });
  }

  return NextResponse.json({ ping }, { status: 201 });
}

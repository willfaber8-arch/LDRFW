import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTodaysPrompt, computeStreak } from "@/lib/prompts";
import { sendPushToUser } from "@/lib/push";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { dateKey, prompt } = getTodaysPrompt();
  const partner = await prisma.user.findFirst({ where: { id: { not: session.user.id } } });

  const [mine, theirs] = await Promise.all([
    prisma.promptAnswer.findUnique({
      where: { promptDate_userId: { promptDate: dateKey, userId: session.user.id } },
    }),
    partner
      ? prisma.promptAnswer.findUnique({
          where: { promptDate_userId: { promptDate: dateKey, userId: partner.id } },
        })
      : null,
  ]);

  // Group by date so we can compute how many both-answered days you have in a row.
  const recent = await prisma.promptAnswer.groupBy({
    by: ["promptDate"],
    _count: { userId: true },
    orderBy: { promptDate: "desc" },
    take: 120,
  });
  const bothAnsweredDates = recent.filter((r) => r._count.userId >= 2).map((r) => r.promptDate);
  const streak = computeStreak(bothAnsweredDates, dateKey);

  return NextResponse.json({
    dateKey,
    prompt,
    myAnswer: mine?.content ?? null,
    // Only reveal the partner's answer once you've answered too.
    partnerAnswer: mine && theirs ? theirs.content : null,
    partnerHasAnswered: Boolean(theirs),
    streak,
  });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const content = (body as { content?: string } | null)?.content?.trim();
  if (!content) {
    return NextResponse.json({ error: "Your answer can't be empty." }, { status: 400 });
  }
  if (content.length > 2000) {
    return NextResponse.json({ error: "That's a bit long — keep it under 2000 characters." }, { status: 400 });
  }

  const { dateKey } = getTodaysPrompt();

  const existing = await prisma.promptAnswer.findUnique({
    where: { promptDate_userId: { promptDate: dateKey, userId: session.user.id } },
  });
  if (existing) {
    return NextResponse.json({ error: "You already answered today's prompt." }, { status: 409 });
  }

  const answer = await prisma.promptAnswer.create({
    data: { promptDate: dateKey, userId: session.user.id, content },
  });

  const [me, partner] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id } }),
    prisma.user.findFirst({ where: { id: { not: session.user.id } } }),
  ]);
  const partnerAlreadyAnswered = partner
    ? await prisma.promptAnswer.findUnique({
        where: { promptDate_userId: { promptDate: dateKey, userId: partner.id } },
      })
    : null;

  if (partner && me) {
    if (partnerAlreadyAnswered) {
      // Both have now answered — let the partner know it's ready to reveal.
      await sendPushToUser(partner.id, {
        title: "Today's question is ready 💬",
        body: `${me.name.split(" ")[0]} just answered too — see it now.`,
        url: "/connect",
        tag: "prompt",
      });
    } else {
      await sendPushToUser(partner.id, {
        title: `${me.name.split(" ")[0]} answered today's question`,
        body: "Answer yours to reveal both.",
        url: "/connect",
        tag: "prompt",
      });
    }
  }

  return NextResponse.json({ answer }, { status: 201 });
}

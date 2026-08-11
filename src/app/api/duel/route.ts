import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTodaysDuel } from "@/lib/duel";
import { sendPushToUser } from "@/lib/push";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { dateKey, questions } = getTodaysDuel();
  const partner = await prisma.user.findFirst({ where: { id: { not: session.user.id } } });

  const [myAnswers, partnerAnswers] = await Promise.all([
    prisma.duelAnswer.findMany({ where: { duelDate: dateKey, userId: session.user.id } }),
    partner ? prisma.duelAnswer.findMany({ where: { duelDate: dateKey, userId: partner.id } }) : Promise.resolve([]),
  ]);

  const myAnswerMap = Object.fromEntries(myAnswers.map((a) => [a.questionIndex, a.answer]));
  const iAmComplete = myAnswers.length >= questions.length;
  const partnerComplete = partnerAnswers.length >= questions.length;
  const partnerAnswerMap = Object.fromEntries(partnerAnswers.map((a) => [a.questionIndex, a.answer]));

  const questionsOut = questions.map((q, i) => ({
    index: i,
    text: q.text,
    options: q.options,
    type: q.correctIndex !== undefined ? "trivia" : "match",
  }));

  let results = null;
  let score = null;
  if (iAmComplete && partnerComplete) {
    let points = 0;
    results = questions.map((q, i) => {
      const mine = Number(myAnswerMap[i]);
      const theirs = Number(partnerAnswerMap[i]);
      const isTrivia = q.correctIndex !== undefined;
      const correct = isTrivia ? mine === q.correctIndex : mine === theirs;
      if (correct) points++;
      return {
        index: i,
        myAnswerIndex: mine,
        partnerAnswerIndex: theirs,
        correctIndex: q.correctIndex ?? null,
        matched: mine === theirs,
        point: correct,
      };
    });
    score = { points, total: questions.length };
  }

  return NextResponse.json({
    dateKey,
    questions: questionsOut,
    myAnswers: myAnswerMap,
    iAmComplete,
    partnerComplete,
    results,
    score,
  });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const { questionIndex, answerIndex } = (body as { questionIndex?: number; answerIndex?: number } | null) ?? {};
  const { dateKey, questions } = getTodaysDuel();

  if (
    typeof questionIndex !== "number" ||
    questionIndex < 0 ||
    questionIndex >= questions.length ||
    typeof answerIndex !== "number" ||
    answerIndex < 0 ||
    answerIndex >= questions[questionIndex].options.length
  ) {
    return NextResponse.json({ error: "That answer doesn't look right." }, { status: 400 });
  }

  const existing = await prisma.duelAnswer.findUnique({
    where: { duelDate_userId_questionIndex: { duelDate: dateKey, userId: session.user.id, questionIndex } },
  });
  if (existing) {
    return NextResponse.json({ error: "You already answered this one." }, { status: 409 });
  }

  await prisma.duelAnswer.create({
    data: { duelDate: dateKey, userId: session.user.id, questionIndex, answer: String(answerIndex) },
  });

  const myCount = await prisma.duelAnswer.count({ where: { duelDate: dateKey, userId: session.user.id } });
  if (myCount >= questions.length) {
    const [me, partner] = await Promise.all([
      prisma.user.findUnique({ where: { id: session.user.id } }),
      prisma.user.findFirst({ where: { id: { not: session.user.id } } }),
    ]);
    if (partner && me) {
      const partnerCount = await prisma.duelAnswer.count({ where: { duelDate: dateKey, userId: partner.id } });
      if (partnerCount >= questions.length) {
        await sendPushToUser(partner.id, {
          title: "Today's Duel results are in 🏆",
          body: `${me.name.split(" ")[0]} just finished — see how you matched up.`,
          url: "/connect",
          tag: "duel",
        });
      } else {
        await sendPushToUser(partner.id, {
          title: `${me.name.split(" ")[0]} finished today's Duel`,
          body: "Play yours to see the results.",
          url: "/connect",
          tag: "duel",
        });
      }
    }
  }

  return NextResponse.json({ ok: true });
}

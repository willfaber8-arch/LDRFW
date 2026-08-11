import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPushToUser } from "@/lib/push";
import {
  daysBetween,
  getCountdownBreakdown,
  countdownMilestoneHit,
  countdownMilestoneMessage,
  togetherMilestoneHit,
  togetherMilestoneMessage,
} from "@/lib/milestones";

// Runs once a day via Vercel Cron (see vercel.json). Sends gentle nudges —
// never more than one of each per day, and the journal nudge specifically
// avoids nagging daily once it fires.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const sent: string[] = [];
  const users = await prisma.user.findMany();
  if (users.length < 2) {
    return NextResponse.json({ sent, note: "Fewer than 2 accounts — nothing to do." });
  }

  const notifyBoth = async (title: string, body: string, url: string, tag: string) => {
    await Promise.all(users.map((u) => sendPushToUser(u.id, { title, body, url, tag })));
    sent.push(tag);
  };

  // --- Journal inactivity ---
  const latestEntry = await prisma.journalEntry.findFirst({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
  });
  const daysSinceLastEntry = latestEntry
    ? daysBetween(latestEntry.createdAt)
    : daysBetween(users.reduce((earliest, u) => (u.createdAt < earliest ? u.createdAt : earliest), users[0].createdAt));
  const shouldNudgeJournal = daysSinceLastEntry === 3 || (daysSinceLastEntry >= 7 && daysSinceLastEntry % 7 === 0);
  if (shouldNudgeJournal) {
    await notifyBoth(
      "It's been quiet in the journal 📓",
      `${daysSinceLastEntry} days since the last entry — even a small one counts.`,
      "/journal",
      "journal-nudge"
    );
  }

  // --- Countdown & together milestones ---
  const config = await prisma.relationshipConfig.findFirst({ orderBy: { updatedAt: "desc" } });
  if (config?.reunionDate) {
    const { days, isPast } = getCountdownBreakdown(config.reunionDate);
    if (!isPast) {
      const hit = countdownMilestoneHit(days);
      if (hit !== null) {
        await notifyBoth("Milestone reached 🎉", countdownMilestoneMessage(hit), "/countdown", "countdown-milestone");
      }
    }
  }
  if (config?.relationshipStartDate) {
    const together = daysBetween(config.relationshipStartDate);
    const hit = togetherMilestoneHit(together);
    if (hit !== null) {
      await notifyBoth("Milestone reached 💛", togetherMilestoneMessage(hit), "/countdown", "together-milestone");
    }
  }

  return NextResponse.json({ sent });
}

import Link from "next/link";
import { requireCurrentUser, getPartner } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { daysBetween, countdownMilestoneHit, countdownMilestoneMessage, togetherMilestoneHit, togetherMilestoneMessage } from "@/lib/milestones";
import { getCountdownBreakdown } from "@/lib/milestones";
import CountdownDisplay from "@/components/CountdownDisplay";
import MilestoneBanner from "@/components/MilestoneBanner";
import EmptyState from "@/components/EmptyState";
import JournalEntryCard from "@/components/JournalEntryCard";
import TimeZoneSnapshot from "@/components/TimeZoneSnapshot";

export default async function DashboardPage() {
  const user = await requireCurrentUser();
  const partner = await getPartner(user.id);
  const config = await prisma.relationshipConfig.findFirst({ orderBy: { updatedAt: "desc" } });
  const recentEntries = await prisma.journalEntry.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: 2,
    include: {
      author: { select: { id: true, name: true, accentColor: true } },
      reactions: { include: { user: { select: { id: true, name: true } } } },
    },
  });

  const hour = new Date().getHours();
  const greeting = hour < 5 ? "Still up?" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  let milestoneMessage: string | null = null;
  if (config?.reunionDate) {
    const { days, isPast } = getCountdownBreakdown(config.reunionDate);
    if (!isPast) {
      const hit = countdownMilestoneHit(days);
      if (hit !== null) milestoneMessage = countdownMilestoneMessage(hit);
    }
  }
  if (!milestoneMessage && config?.relationshipStartDate) {
    const together = daysBetween(config.relationshipStartDate);
    const hit = togetherMilestoneHit(together);
    if (hit !== null) milestoneMessage = togetherMilestoneMessage(hit);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-ink-soft">
          {greeting}, {user.name.split(" ")[0]}.
        </p>
        <h1 className="mt-1 font-serif text-2xl font-medium text-ink sm:text-3xl">
          {partner ? `Here's where things stand with ${partner.name.split(" ")[0]}.` : "Here's where things stand."}
        </h1>
      </div>

      {milestoneMessage && <MilestoneBanner message={milestoneMessage} />}

      <section className="card px-6 py-8 sm:px-10 sm:py-10">
        {config?.reunionDate ? (
          <CountdownDisplay reunionDate={config.reunionDate.toISOString()} />
        ) : (
          <EmptyState
            icon="📅"
            title="No reunion date set yet"
            body="Add the date you're next seeing each other and this becomes the first thing you see."
            action={
              <Link href="/countdown" className="btn-primary mt-2">
                Set a date
              </Link>
            }
          />
        )}
        <div className="mt-6 flex justify-center">
          <Link href="/countdown" className="btn-ghost">
            Open countdown &amp; milestones →
          </Link>
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        <div className="card px-6 py-6">
          <h2 className="font-serif text-lg text-ink">Right now</h2>
          <p className="mt-0.5 text-sm text-ink-soft">Where you both are, at a glance.</p>
          <div className="mt-4">
            <TimeZoneSnapshot user={user} partner={partner} />
          </div>
          <Link href="/timezones" className="btn-ghost mt-4 inline-flex">
            Find a call window →
          </Link>
        </div>

        <div className="card px-6 py-6">
          <h2 className="font-serif text-lg text-ink">From the journal</h2>
          <p className="mt-0.5 text-sm text-ink-soft">The latest, from either of you.</p>
          <div className="mt-4 flex flex-col gap-3">
            {recentEntries.length === 0 ? (
              <p className="text-sm text-ink-soft">Nothing written yet — be the first.</p>
            ) : (
              recentEntries.map((entry) => (
                <JournalEntryCard key={entry.id} entry={entry} currentUserId={user.id} compact />
              ))
            )}
          </div>
          <Link href="/journal" className="btn-ghost mt-4 inline-flex">
            Open the journal →
          </Link>
        </div>
      </section>
    </div>
  );
}

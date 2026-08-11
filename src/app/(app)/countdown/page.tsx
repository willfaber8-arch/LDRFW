import { requireCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { daysBetween, countdownMilestoneHit, countdownMilestoneMessage, togetherMilestoneHit, togetherMilestoneMessage, getCountdownBreakdown } from "@/lib/milestones";
import CountdownDisplay from "@/components/CountdownDisplay";
import CountdownEditor from "@/components/CountdownEditor";
import MilestoneBanner from "@/components/MilestoneBanner";
import EmptyState from "@/components/EmptyState";

export default async function CountdownPage() {
  await requireCurrentUser();
  const config = await prisma.relationshipConfig.findFirst({
    orderBy: { updatedAt: "desc" },
    include: { updatedBy: { select: { name: true } } },
  });

  const daysTogether = config?.relationshipStartDate ? daysBetween(config.relationshipStartDate) : null;

  let milestoneMessage: string | null = null;
  if (config?.reunionDate) {
    const { days, isPast } = getCountdownBreakdown(config.reunionDate);
    if (!isPast) {
      const hit = countdownMilestoneHit(days);
      if (hit !== null) milestoneMessage = countdownMilestoneMessage(hit);
    }
  }
  if (!milestoneMessage && daysTogether !== null) {
    const hit = togetherMilestoneHit(daysTogether);
    if (hit !== null) milestoneMessage = togetherMilestoneMessage(hit);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-medium text-ink sm:text-3xl">Countdown</h1>
        <p className="mt-1 text-sm text-ink-soft">The time between now and the next time you&apos;re in the same room.</p>
      </div>

      {milestoneMessage && <MilestoneBanner message={milestoneMessage} />}

      <section className="card px-6 py-10 sm:px-10">
        {config?.reunionDate ? (
          <CountdownDisplay reunionDate={config.reunionDate.toISOString()} />
        ) : (
          <EmptyState icon="📅" title="No reunion date set yet" body="Add one below to start the countdown." />
        )}
      </section>

      {daysTogether !== null && (
        <section className="card flex items-center justify-between px-6 py-5">
          <div>
            <p className="text-sm text-ink-soft">Days together so far</p>
            <p className="font-mono text-3xl font-semibold text-ink">{daysTogether.toLocaleString()}</p>
          </div>
          <span className="text-3xl" aria-hidden>
            💛
          </span>
        </section>
      )}

      <section>
        <h2 className="mb-3 font-serif text-lg text-ink">Update the plan</h2>
        <CountdownEditor
          reunionDate={config?.reunionDate?.toISOString() ?? null}
          relationshipStartDate={config?.relationshipStartDate?.toISOString() ?? null}
          note={config?.note ?? null}
        />
        {config?.note && (
          <p className="mt-3 text-sm text-ink-soft">
            <span className="font-medium">Note:</span> {config.note}
            {config.updatedBy?.name && <span> — last updated by {config.updatedBy.name.split(" ")[0]}</span>}
          </p>
        )}
      </section>
    </div>
  );
}

import { requireCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import JournalComposer from "@/components/JournalComposer";
import JournalEntryCard from "@/components/JournalEntryCard";
import EmptyState from "@/components/EmptyState";

export default async function JournalPage() {
  const user = await requireCurrentUser();
  const entries = await prisma.journalEntry.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true, accentColor: true } },
      reactions: { include: { user: { select: { id: true, name: true } } } },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-medium text-ink sm:text-3xl">Journal</h1>
        <p className="mt-1 text-sm text-ink-soft">A shared, chronological record — just the two of you.</p>
      </div>

      <JournalComposer />

      {entries.length === 0 ? (
        <EmptyState
          icon="📓"
          title="Nothing written yet"
          body="This is where the small, ordinary moments live — write the first one."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {entries.map((entry) => (
            <JournalEntryCard key={entry.id} entry={entry} currentUserId={user.id} />
          ))}
        </div>
      )}
    </div>
  );
}

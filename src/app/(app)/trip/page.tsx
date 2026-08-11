import { requireCurrentUser } from "@/lib/session";
import TripList from "@/components/TripList";

export default async function TripPage() {
  await requireCurrentUser();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-medium text-ink sm:text-3xl">Trip planner</h1>
        <p className="mt-1 text-sm text-ink-soft">Everything to sort before you&apos;re actually in the same place.</p>
      </div>

      <TripList />
    </div>
  );
}

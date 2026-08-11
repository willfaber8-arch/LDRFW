import { requireCurrentUser } from "@/lib/session";
import DailyPrompt from "@/components/DailyPrompt";
import DuelOfTheDay from "@/components/DuelOfTheDay";

export default async function ConnectPage() {
  await requireCurrentUser();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-medium text-ink sm:text-3xl">Connect</h1>
        <p className="mt-1 text-sm text-ink-soft">A small daily reason to check in with each other.</p>
      </div>

      <DailyPrompt />
      <DuelOfTheDay />
    </div>
  );
}

import Link from "next/link";
import { requireCurrentUser, getPartner } from "@/lib/session";
import TimeZoneSnapshot from "@/components/TimeZoneSnapshot";
import TimezoneOverlapBar from "@/components/TimezoneOverlapBar";
import EmptyState from "@/components/EmptyState";

export default async function TimezonesPage() {
  const user = await requireCurrentUser();
  const partner = await getPartner(user.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-medium text-ink sm:text-3xl">Time zones</h1>
        <p className="mt-1 text-sm text-ink-soft">Where you both are right now, and when to find each other.</p>
      </div>

      <section className="card px-6 py-6">
        <TimeZoneSnapshot
          user={{ id: user.id, name: user.name, timezone: user.timezone, accentColor: user.accentColor }}
          partner={
            partner
              ? { id: partner.id, name: partner.name, timezone: partner.timezone, accentColor: partner.accentColor }
              : null
          }
        />
      </section>

      <section className="card px-6 py-6">
        <h2 className="font-serif text-lg text-ink">Call window finder</h2>
        <p className="mt-0.5 mb-4 text-sm text-ink-soft">
          Highlights the hours over the next day when you&apos;re both likely to be awake.
        </p>
        {partner ? (
          <TimezoneOverlapBar
            userA={{ name: user.name, timezone: user.timezone, awakeStart: user.awakeStart, awakeEnd: user.awakeEnd }}
            userB={{
              name: partner.name,
              timezone: partner.timezone,
              awakeStart: partner.awakeStart,
              awakeEnd: partner.awakeEnd,
            }}
            accentA={user.accentColor}
            accentB={partner.accentColor}
            nameA={user.name.split(" ")[0]}
            nameB={partner.name.split(" ")[0]}
          />
        ) : (
          <EmptyState
            icon="🌍"
            title="Waiting on your partner"
            body="Once they've signed up and set their time zone, the overlap finder shows up here."
          />
        )}
      </section>

      <p className="text-center text-sm text-ink-soft">
        Wrong time zone, or usual awake hours off? <Link href="/settings" className="underline decoration-dotted hover:text-ink">Update it in settings</Link>.
      </p>
    </div>
  );
}

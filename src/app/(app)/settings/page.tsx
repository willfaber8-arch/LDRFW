import { requireCurrentUser, getPartner } from "@/lib/session";
import ProfileForm from "@/components/ProfileForm";
import NotificationSetup from "@/components/NotificationSetup";

export default async function SettingsPage() {
  const user = await requireCurrentUser();
  const partner = await getPartner(user.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-medium text-ink sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-ink-soft">Your profile, time zone, and how you show up in the journal.</p>
      </div>

      <ProfileForm
        initialName={user.name}
        initialTimezone={user.timezone}
        initialAccentColor={user.accentColor}
        initialAwakeStart={user.awakeStart}
        initialAwakeEnd={user.awakeEnd}
      />

      <div className="card px-6 py-5">
        <h2 className="font-serif text-lg text-ink">Notifications</h2>
        <p className="mt-1 mb-3 text-sm text-ink-soft">
          Get a nudge for pings, daily question/duel updates, and milestones.
        </p>
        <NotificationSetup />
      </div>

      {partner && (
        <div className="card px-6 py-5">
          <h2 className="font-serif text-lg text-ink">Your partner</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {partner.name} · {partner.timezone.replace(/_/g, " ")}
          </p>
        </div>
      )}
    </div>
  );
}

import { requireCurrentUser } from "@/lib/session";
import Nav from "@/components/Nav";
import PingWatcher from "@/components/PingWatcher";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireCurrentUser();

  return (
    <div className="min-h-screen">
      <ServiceWorkerRegister />
      <PingWatcher />
      <Nav name={user.name} accentColor={user.accentColor} />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}

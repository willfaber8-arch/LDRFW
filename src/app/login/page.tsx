import { Suspense } from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/");

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper bg-grain px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="text-3xl" aria-hidden>
            🕯️
          </p>
          <h1 className="mt-2 font-serif text-2xl font-medium text-ink">Us, Apart</h1>
          <p className="mt-1 text-sm text-ink-soft">Welcome back. It won&apos;t be long now.</p>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
        <p className="mt-5 text-center text-sm text-ink-soft">
          First time here?{" "}
          <Link href="/signup" className="text-ember-600 underline decoration-dotted hover:text-ember-700">
            Set up your account
          </Link>
        </p>
      </div>
    </div>
  );
}

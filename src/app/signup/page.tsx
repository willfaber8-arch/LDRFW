import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SignupForm from "./SignupForm";
import EmptyState from "@/components/EmptyState";

export default async function SignupPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/");

  const userCount = await prisma.user.count();
  const spotsRemaining = Math.max(0, 2 - userCount);

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper bg-grain px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="text-3xl" aria-hidden>
            🕯️
          </p>
          <h1 className="mt-2 font-serif text-2xl font-medium text-ink">Us, Apart</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {spotsRemaining > 0 ? "Set up one of the two accounts for this space." : "Both accounts are already set up."}
          </p>
        </div>

        {spotsRemaining > 0 ? (
          <SignupForm />
        ) : (
          <EmptyState
            icon="🔒"
            title="This space already has its two people"
            body="If that's not right, whoever set it up can reset it from the database."
            action={
              <Link href="/login" className="btn-primary mt-2">
                Go to sign in
              </Link>
            }
          />
        )}

        <p className="mt-5 text-center text-sm text-ink-soft">
          Already have an account?{" "}
          <Link href="/login" className="text-ember-600 underline decoration-dotted hover:text-ember-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

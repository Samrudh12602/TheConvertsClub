import { AuthShell } from "@/components/fx/auth-shell";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, googleEnabled } from "@/auth";
import { SignupCard } from "@/components/site/signup-card";
import { roleHome, safeNext } from "@/lib/roles";

export const metadata: Metadata = { title: "Sign up", robots: { index: false } };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  const session = await auth();
  if (session?.user) redirect(safeNext(sp.next) ?? roleHome(session.user.role));

  return (
    <AuthShell max="max-w-[420px]">
      <SignupCard next={safeNext(sp.next) ?? undefined} googleEnabled={googleEnabled()} />
    </AuthShell>
  );
}

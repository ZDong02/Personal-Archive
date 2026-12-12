import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { Label } from "@/components/primitives/label";
import { isSafeNextPath } from "@/lib/auth/safe-next";

export const metadata: Metadata = {
  title: "登录",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const query = await searchParams;
  const nextValue = Array.isArray(query.next) ? query.next[0] : query.next;
  const next = isSafeNextPath(nextValue) ? nextValue : undefined;

  return (
    <AuthShell>
      <Label className="text-ink-muted">SIGN IN</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">欢迎回来</h1>
      <AuthForm mode="login" next={next} />
    </AuthShell>
  );
}

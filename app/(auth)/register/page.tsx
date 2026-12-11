import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { Label } from "@/components/primitives/label";

export const metadata: Metadata = {
  title: "申请阅读",
};

export default function RegisterPage() {
  return (
    <AuthShell>
      <Label className="text-ink-muted">CREATE ACCOUNT</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">申请阅读</h1>
      <AuthForm mode="register" />
    </AuthShell>
  );
}

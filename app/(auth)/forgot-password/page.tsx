import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { Label } from "@/components/primitives/label";

export const metadata: Metadata = {
  title: "找回密码",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <Label className="text-ink-muted">RESET PASSWORD</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">找回密码</h1>
      <AuthForm mode="forgot" />
    </AuthShell>
  );
}

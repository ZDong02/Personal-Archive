import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { Label } from "@/components/primitives/label";

export const metadata: Metadata = {
  title: "设置新密码",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <Label className="text-ink-muted">NEW PASSWORD</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">设置新密码</h1>
      <AuthForm mode="reset" />
    </AuthShell>
  );
}

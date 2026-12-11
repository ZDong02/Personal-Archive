import type { Metadata } from "next";
import { StatusShell } from "@/components/auth/status-shell";

export const metadata: Metadata = {
  title: "申请已提交",
};

export default function PendingPage() {
  return (
    <StatusShell
      label="PENDING"
      title="申请已提交"
      description="邮箱已验证，等待站长审核；结果会发送到注册邮箱。"
    />
  );
}

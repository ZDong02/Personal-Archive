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
      description="账户已创建，等待站长审核；审核通过后可使用邮箱和密码登录。"
    />
  );
}

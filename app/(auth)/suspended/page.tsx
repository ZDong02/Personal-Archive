import type { Metadata } from "next";
import { StatusShell } from "@/components/auth/status-shell";

export const metadata: Metadata = {
  title: "账户已暂停",
};

export default function SuspendedPage() {
  return (
    <StatusShell
      label="SUSPENDED"
      title="账户已暂停"
      description="账户已暂停。请联系站长说明情况并申请恢复。"
    />
  );
}

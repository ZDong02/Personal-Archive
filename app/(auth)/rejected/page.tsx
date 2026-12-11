import type { Metadata } from "next";
import Link from "next/link";
import { StatusShell } from "@/components/auth/status-shell";

export const metadata: Metadata = {
  title: "申请未通过",
};

export default function RejectedPage() {
  return (
    <StatusShell
      label="REJECTED"
      title="申请未通过"
      description="未通过审核。你可以补充说明后重新申请。"
      extra={
        <Link
          href="/register"
          className="inline-flex min-h-11 items-center text-small text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
        >
          重新申请
        </Link>
      }
    />
  );
}

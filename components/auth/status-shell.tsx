import type { ReactNode } from "react";
import { Button } from "@/components/primitives/button";
import { Label } from "@/components/primitives/label";
import { signOutAction } from "@/lib/auth/actions";

interface StatusShellProps {
  label: string;
  title: string;
  description: string;
  extra?: ReactNode;
}

/**
 * 状态页（7.3）：paper-alt、100dvh、内容在左半栏垂直居中；不显示导航与页脚，
 * 不显示图标、状态色块；唯一出口为退出登录。
 */
export function StatusShell({ label, title, description, extra }: StatusShellProps) {
  return (
    <main id="main" className="min-h-dvh bg-paper-alt">
      <div className="grid min-h-dvh grid-cols-12 items-center">
        <div className="status-pad col-span-12 lg:col-span-6">
          <Label className="text-ink-muted">{label}</Label>
          <h1 className="mt-3 font-display text-h1 text-ink">{title}</h1>
          <p className="measure mt-4 text-small text-ink-muted">{description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <form action={signOutAction}>
              <Button type="submit" variant="text">
                退出登录
              </Button>
            </form>
            {extra}
          </div>
        </div>
      </div>
    </main>
  );
}

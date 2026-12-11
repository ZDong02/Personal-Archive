import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

/** 空态：h3（≤8 字）+ 一句说明（≤30 字）+ 一个下一步动作；不用插画与大图标（9.2.5 / 4.6.6）。 */
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("measure", className)}>
      <h3 className="text-h3 text-ink">{title}</h3>
      <p className="mt-2 text-small text-ink-muted">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

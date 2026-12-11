import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Label } from "./label";

interface PageHeaderProps {
  label: string;
  title: string;
  description?: string;
  meta?: ReactNode;
  variant?: "list" | "screen";
  className?: string;
}

/**
 * 栏目页标题区：英文 label + 中文 h1 + 一行说明，右侧可放计数/日期/筛选。
 * list：240–280px（JOURNAL / COLLECTION）；screen：72dvh（GALLERY / GARDEN / ABOUT）。
 */
export function PageHeader({
  label,
  title,
  description,
  meta,
  variant = "list",
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "page-container",
        variant === "list" ? "list-header" : "section-screen flex flex-col justify-end",
        className,
      )}
    >
      <Label className="text-ink-muted">{label}</Label>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
        <h1 className="font-display text-h1 text-ink">{title}</h1>
        {meta ? <div className="text-small text-ink-muted">{meta}</div> : null}
      </div>
      {description ? (
        <p className="measure mt-4 text-small text-ink-muted">{description}</p>
      ) : null}
    </header>
  );
}

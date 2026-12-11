import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/** 图注：small + ink-muted，与图片间距 12px（4.7.4）。 */
export function Caption({ className, ...props }: ComponentPropsWithoutRef<"figcaption">) {
  return <figcaption className={cn("mt-3 text-small text-ink-muted", className)} {...props} />;
}

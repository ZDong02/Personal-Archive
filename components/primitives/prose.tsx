import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/** 正文排版（4.6）：中文行高 1.85、行长 34em、禁则与断行规则集中在 .prose-editorial。 */
export function Prose({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("prose-editorial", className)} {...props} />;
}

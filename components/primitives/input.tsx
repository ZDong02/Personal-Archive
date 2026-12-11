import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * 下划线输入框（7.2 / 9.2.2）：高 44px、1px rule-strong 下边框、无背景。
 * 错误态由 aria-invalid 驱动，焦点环由全局 :focus-visible 保留。
 */
export function Input({ className, ...props }: ComponentPropsWithoutRef<"input">) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-none border-0 border-b border-rule-strong bg-transparent px-0 text-base text-ink transition-colors placeholder:text-transparent focus:border-b-2 focus:border-accent-text disabled:border-rule disabled:text-ink-subtle aria-[invalid=true]:border-b-2 aria-[invalid=true]:border-accent-text",
        className,
      )}
      {...props}
    />
  );
}

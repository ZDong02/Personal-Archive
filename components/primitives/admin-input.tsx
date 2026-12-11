import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/** 后台输入框（9.2.2）：44px、1px rule-strong 边框、圆角 0/≤2px、focus 保留焦点环。 */
export function AdminInput({ className, ...props }: ComponentPropsWithoutRef<"input">) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-none border border-rule-strong bg-transparent px-3 text-base text-ink transition-colors focus:border-accent-text disabled:border-rule disabled:text-ink-subtle aria-[invalid=true]:border-accent-text",
        className,
      )}
      {...props}
    />
  );
}

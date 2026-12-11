import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/** 后台多行输入：1px rule-strong 边框、44px 起、focus 保留焦点环（9.2.2）。 */
export function Textarea({ className, ...props }: ComponentPropsWithoutRef<"textarea">) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full rounded-none border border-rule-strong bg-transparent p-3 text-base text-ink transition-colors focus:border-accent-text disabled:border-rule disabled:text-ink-subtle aria-[invalid=true]:border-accent-text",
        className,
      )}
      {...props}
    />
  );
}

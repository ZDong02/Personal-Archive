import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/** 1px 装饰 hairline；不得用作输入框边框（4.2）。 */
export function Rule({ className, ...props }: ComponentPropsWithoutRef<"hr">) {
  return <hr className={cn("border-0 border-t border-rule", className)} {...props} />;
}

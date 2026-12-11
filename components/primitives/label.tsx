import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/utils/cn";

interface LabelProps extends ComponentPropsWithoutRef<"span"> {
  as?: Extract<ElementType, "span" | "p" | "div" | "dt" | "h2">;
  /** 中文标签不加字距、不做 uppercase（4.4.3.1）。 */
  zh?: boolean;
}

/** 全大写英文短标签：12px / 0.08em / 500（4.4.3）。 */
export function Label({ as: Tag = "span", zh = false, className, ...props }: LabelProps) {
  return (
    <Tag className={cn("text-label", zh ? "label-cn" : "uppercase", className)} {...props} />
  );
}

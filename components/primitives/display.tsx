import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/utils/cn";

const sizeClass = {
  "display-1": "text-display-1",
  "display-2": "text-display-2",
  h1: "text-h1",
} as const;

interface DisplayProps extends ComponentPropsWithoutRef<"h1"> {
  as?: Extract<ElementType, "h1" | "h2" | "p" | "span" | "div">;
  size?: keyof typeof sizeClass;
}

/** Display Serif（4.3）：仅用于 display-1 / display-2 / h1，palt 只在 .display 中启用。 */
export function Display({ as: Tag = "h1", size = "display-1", className, ...props }: DisplayProps) {
  return <Tag className={cn("display", sizeClass[size], className)} {...props} />;
}

import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

const gapClass = {
  0: "gap-0",
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
  8: "gap-8",
  12: "gap-12",
  16: "gap-16",
} as const;

export type StackGap = keyof typeof gapClass;

interface StackProps extends ComponentPropsWithoutRef<"div"> {
  gap?: StackGap;
}

/** 纵向节奏容器，只接受间距刻度内的 gap（4.4.1）。 */
export function Stack({ gap = 4, className, ...props }: StackProps) {
  return <div className={cn("flex flex-col", gapClass[gap], className)} {...props} />;
}

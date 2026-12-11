import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * 12 栏编辑栅格（4/8/12 随断点，4.4.2）。
 * 子项用 Tailwind col-span / col-start 工具类声明构图，禁止居中悬浮。
 */
export function Grid({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("grid-editorial", className)} {...props} />;
}

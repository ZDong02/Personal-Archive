import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/** L6 行式列表容器：整幅通栏、逐行 hairline，禁止卡片阵列（4.7.5）。 */
export function RowList({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("border-t border-rule", className)} {...props} />;
}

/** 单行：最后一行补 border-bottom。 */
export function Row({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("border-b border-rule", className)} {...props} />;
}

import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/** 版心容器：统一页边距与 1440px 内容上限（4.4.2）。 */
export function Container({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("page-container", className)} {...props} />;
}

import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

const variantClass = {
  primary:
    "inline-flex h-11 items-center justify-center border border-ink bg-transparent px-6 text-small font-medium text-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:border-rule disabled:text-ink-subtle disabled:hover:bg-transparent disabled:hover:text-ink-subtle",
  text: "inline-flex min-h-11 items-center text-small text-ink underline decoration-1 underline-offset-4 transition-colors hover:text-accent-text disabled:cursor-not-allowed disabled:text-ink-subtle",
} as const;

interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: keyof typeof variantClass;
}

/** 文字优先的按钮：主操作 44px、1px ink 描边、hover 反白（7.2）。 */
export function Button({ variant = "primary", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(variantClass[variant], className)} {...props} />;
}

interface TextLinkProps extends ComponentPropsWithoutRef<typeof Link> {
  className?: string;
}

/** 文字链接：accent-text + 下划线，或 ink + 下划线（4.2.2）。 */
export function TextLink({ className, ...props }: TextLinkProps) {
  return (
    <Link
      className={cn(
        "inline-flex min-h-11 items-center text-small text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink",
        className,
      )}
      {...props}
    />
  );
}

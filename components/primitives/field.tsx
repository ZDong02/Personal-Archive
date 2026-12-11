import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * 表单字段：label 在输入框上方 8px，helper 在下方 8px，错误在下且以 2px 左竖线标识
 * （7.2 / 9.2.2 / 16.4）。输入控件由调用方传入，并自行关联 aria-describedby。
 */
export function Field({ id, label, hint, error, required, className, children }: FieldProps) {
  return (
    <div className={cn("w-full", className)}>
      <label htmlFor={id} className="mb-2 flex items-baseline gap-2 text-small font-medium text-ink">
        {label}
        {required ? (
          <span className="text-label label-cn text-ink-muted">必填</span>
        ) : null}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-2 text-label label-cn text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 border-l-2 border-accent-text pl-3 text-small text-accent-text"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

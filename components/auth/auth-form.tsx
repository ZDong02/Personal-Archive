"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/primitives/button";
import { Field } from "@/components/primitives/field";
import { Input } from "@/components/primitives/input";
import {
  forgotPasswordAction,
  signInAction,
  signUpAction,
  updatePasswordAction,
  type AuthState,
} from "@/lib/auth/actions";
import { SlowNotice } from "./slow-notice";

type Mode = "login" | "register" | "forgot" | "reset";

const ACTIONS = {
  login: signInAction,
  register: signUpAction,
  forgot: forgotPasswordAction,
  reset: updatePasswordAction,
} as const;

const SUBMIT_LABEL: Record<Mode, string> = {
  login: "登录",
  register: "创建账户",
  forgot: "发送重置邮件",
  reset: "保存新密码",
};

const INITIAL: AuthState = {};

interface AuthFormProps {
  mode: Mode;
  next?: string;
}

/** 认证表单：下划线输入框、字段上方 label、错误 2px 左竖线；无占位符与 spinner（7.2）。 */
export function AuthForm({ mode, next }: AuthFormProps) {
  const [state, formAction, pending] = useActionState(ACTIONS[mode], INITIAL);
  const showEmail = mode !== "reset";
  const showPassword = mode !== "forgot";
  const passwordHint = mode === "register" || mode === "reset" ? "至少 12 位" : undefined;

  return (
    <form action={formAction} className="mt-8 flex flex-col gap-8" noValidate>
      {mode === "login" && next ? <input type="hidden" name="next" value={next} /> : null}

      {showEmail ? (
        <Field id="email" label="邮箱" error={state.fieldErrors?.email} required>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            aria-invalid={state.fieldErrors?.email ? true : undefined}
            aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
          />
        </Field>
      ) : null}

      {showPassword ? (
        <Field
          id="password"
          label="密码"
          hint={passwordHint}
          error={state.fieldErrors?.password}
          required
        >
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            aria-invalid={state.fieldErrors?.password ? true : undefined}
            aria-describedby={
              state.fieldErrors?.password
                ? "password-error"
                : passwordHint
                  ? "password-hint"
                  : undefined
            }
          />
        </Field>
      ) : null}

      {state.error ? (
        <p
          role="alert"
          className="border-l-2 border-accent-text pl-3 text-small text-accent-text"
        >
          {state.error}
        </p>
      ) : null}

      <div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "处理中" : SUBMIT_LABEL[mode]}
        </Button>
        {pending ? (
          <div className="mt-2">
            <SlowNotice />
          </div>
        ) : null}
      </div>

      {state.success ? (
        <p role="status" className="border-l-2 border-rule-strong pl-3 text-small text-ink">
          {state.success}
        </p>
      ) : null}

      <nav aria-label="辅助链接" className="flex flex-wrap items-center gap-6">
        {mode === "login" ? (
          <>
            <Link href="/forgot-password" className="text-small text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink">
              忘记密码
            </Link>
            <Link href="/register" className="text-small text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink">
              申请阅读
            </Link>
          </>
        ) : null}
        {mode === "register" ? (
          <Link href="/login" className="text-small text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink">
            已有账户
          </Link>
        ) : null}
        {mode === "forgot" ? (
          <Link href="/login" className="text-small text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink">
            返回登录
          </Link>
        ) : null}
      </nav>
    </form>
  );
}

"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";
import { isSafeNextPath } from "@/lib/auth/safe-next";
import { signupThrottled } from "@/lib/auth/rate-limit";

export interface AuthState {
  error?: string;
  success?: string;
  fieldErrors?: {
    email?: string;
    password?: string;
  };
}

const emailSchema = z.string().trim().email("请输入有效的邮箱地址");
const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "请输入密码"),
});
const registerSchema = z.object({
  email: emailSchema,
  password: z.string().min(12, "密码至少 12 位"),
});
const resetSchema = z.object({
  password: z.string().min(12, "密码至少 12 位"),
});

const CONFIG_ERROR = "尚未配置 Supabase：请在 .env.local 中填写项目地址与 anon key。";

function safeNext(value: FormDataEntryValue | null): string {
  return isSafeNextPath(value) ? value : "/";
}

const STATUS_PATHS: Record<string, string> = {
  PENDING: "/pending",
  REJECTED: "/rejected",
  SUSPENDED: "/suspended",
};

function fieldErrorsFrom(error: z.ZodError): AuthState["fieldErrors"] {
  const result: NonNullable<AuthState["fieldErrors"]> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (key === "email" && !result.email) result.email = issue.message;
    if (key === "password" && !result.password) result.password = issue.message;
  }
  return result;
}

/**
 * 密码重置回调地址：只信服务端固定的 SITE_URL，绝不使用请求头（防 Host 投毒）。
 * 未配置/非法时返回 undefined，Supabase 回落控制台配置的 Site URL。
 */
function siteRedirect(path: string): string | undefined {
  const base = process.env.SITE_URL?.replace(/\/+$/, "");
  if (!base || !/^https?:\/\//i.test(base)) return undefined;
  return `${base}${path}`;
}

export async function signInAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!getSupabaseConfig()) return { error: CONFIG_ERROR };

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return {
      error: /invalid login credentials/i.test(error.message)
        ? "邮箱或密码不正确。"
        : "登录暂时无法完成，请稍后再试。",
    };
  }

  // Server Action 的 redirect 首次跳转不经过 proxy 的 cookie 刷新，必须在 action 内按状态直达，
  // 否则 PENDING/REJECTED/SUSPENDED 用户会短暂看到首页。
  const { data: claimsData } = await supabase.auth.getClaims();
  const status = (claimsData?.claims as { app_status?: string } | undefined)?.app_status;
  redirect((status && STATUS_PATHS[status]) || safeNext(formData.get("next")));
}

export async function signUpAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!getSupabaseConfig()) return { error: CONFIG_ERROR };

  // 开放注册的限流（D-019）：IP 级内存窗口；Supabase 托管端点自带限流不覆盖这条 Admin API 路径。
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (signupThrottled(ip, 3)) {
    return { error: "注册请求过于频繁，请一小时后再试。" };
  }

  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };

  // 按需求取消邮箱验证：用 Admin API 创建已确认账户，不再发送确认邮件。
  // 站长审核仍是访问内容的唯一门槛；创建成功后自动登录并进入 /pending。
  let admin;
  try {
    admin = createAdminSupabase();
  } catch {
    return { error: "注册暂时无法完成，请稍后再试。" };
  }

  // 全局配额：近 10 分钟新增 profile 达到上限时暂停注册，脚本灌入会先填满这里。
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count: recentSignups } = await admin
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .gt("created_at", tenMinutesAgo);
  if ((recentSignups ?? 0) >= 20) {
    return { error: "注册暂时无法完成，请稍后再试。" };
  }

  const { error: createError } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  });
  if (createError) {
    const message = /already|registered|exists/i.test(createError.message)
      ? "该邮箱已注册，请直接登录。"
      : "注册暂时无法完成，请稍后再试。";
    return { error: message };
  }

  const supabase = await createServerSupabase();
  const { error: signInError } = await supabase.auth.signInWithPassword(parsed.data);
  if (signInError) {
    return { success: "账户已创建，请使用邮箱和密码登录。" };
  }

  redirect("/pending");
}

export async function forgotPasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (!getSupabaseConfig()) return { error: CONFIG_ERROR };

  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { fieldErrors: { email: parsed.error.issues[0]?.message ?? "请输入有效的邮箱地址" } };
  }

  const supabase = await createServerSupabase();
  await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: siteRedirect("/auth/callback?next=/reset-password"),
  });

  // 不暴露邮箱是否存在。
  return { success: "如果该邮箱已注册，重置邮件会很快送达。" };
}

export async function updatePasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (!getSupabaseConfig()) return { error: CONFIG_ERROR };

  const parsed = resetSchema.safeParse({ password: formData.get("password") });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return { error: "重置链接已失效，请重新申请密码重置。" };
  }

  const { error: updateError } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (updateError) {
    return { error: "密码更新失败，请稍后再试。" };
  }

  redirect("/");
}

export async function signOutAction(): Promise<void> {
  if (getSupabaseConfig()) {
    const supabase = await createServerSupabase();
    await supabase.auth.signOut();
  }
  redirect("/login");
}

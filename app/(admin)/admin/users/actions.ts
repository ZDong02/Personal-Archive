"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionClaims, isOwner } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const SUSPEND_DURATIONS = new Set(["24h", "168h", "720h", "876000h"]);

async function requireOwner() {
  if (!isSupabaseConfigured()) throw new Error("Supabase 尚未配置。");
  const claims = await getSessionClaims();
  if (!isOwner(claims)) throw new Error("Forbidden");
  return claims!;
}

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function fail(userId: string, message: string): never {
  redirect(`/admin/users/${userId}?error=${encodeURIComponent(message)}`);
}

async function audit(
  actorId: string | undefined,
  action: string,
  targetId: string,
  meta: Record<string, unknown>,
) {
  const admin = createAdminSupabase();
  await admin.from("admin_audit_logs").insert({
    actor_id: actorId ?? null,
    action,
    target_type: "profile",
    target_id: targetId,
    meta,
  });
}

export async function approveUserAction(formData: FormData): Promise<void> {
  const claims = await requireOwner();
  const userId = text(formData, "id");
  if (!userId) fail(userId, "缺少用户 id");

  const admin = createAdminSupabase();
  const now = new Date().toISOString();
  const { error } = await admin
    .from("profiles")
    .update({
      status: "ACTIVE",
      approved_at: now,
      approved_by: claims.sub ?? null,
      rejection_reason: null,
    })
    .eq("id", userId);
  if (error) fail(userId, error.message);

  await admin.auth.admin.updateUserById(userId, { ban_duration: "none" });
  await audit(claims.sub, "user.approved", userId, {});
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${userId}`);
  redirect(`/admin/users/${userId}?saved=approved`);
}

export async function rejectUserAction(formData: FormData): Promise<void> {
  const claims = await requireOwner();
  const userId = text(formData, "id");
  const reason = text(formData, "reason");
  const confirm = text(formData, "confirm");
  const target = text(formData, "target");

  if (!userId) fail(userId, "缺少用户 id");
  if (confirm !== target) fail(userId, "输入的名称不匹配");
  if (reason.length < 1 || reason.length > 40) fail(userId, "拒绝原因需为 1–40 字");

  const admin = createAdminSupabase();
  const { error } = await admin
    .from("profiles")
    .update({ status: "REJECTED", rejection_reason: reason })
    .eq("id", userId);
  if (error) fail(userId, error.message);

  await admin.auth.admin.updateUserById(userId, { ban_duration: "876000h" });
  await audit(claims.sub, "user.rejected", userId, { reason });
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${userId}`);
  redirect(`/admin/users/${userId}?saved=rejected`);
}

export async function suspendUserAction(formData: FormData): Promise<void> {
  const claims = await requireOwner();
  const userId = text(formData, "id");
  const reason = text(formData, "reason");
  const duration = text(formData, "duration");
  const confirm = text(formData, "confirm");
  const target = text(formData, "target");

  if (!userId) fail(userId, "缺少用户 id");
  if (confirm !== target) fail(userId, "输入的名称不匹配");
  if (!SUSPEND_DURATIONS.has(duration)) fail(userId, "请选择暂停时长");
  if (reason.length < 1 || reason.length > 40) fail(userId, "暂停原因需为 1–40 字");

  const admin = createAdminSupabase();
  const { error } = await admin
    .from("profiles")
    .update({ status: "SUSPENDED" })
    .eq("id", userId);
  if (error) fail(userId, error.message);

  await admin.auth.admin.updateUserById(userId, { ban_duration: duration });
  await audit(claims.sub, "user.suspended", userId, { reason, duration });
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${userId}`);
  redirect(`/admin/users/${userId}?saved=suspended`);
}

export async function restoreUserAction(formData: FormData): Promise<void> {
  const claims = await requireOwner();
  const userId = text(formData, "id");
  if (!userId) fail(userId, "缺少用户 id");

  const admin = createAdminSupabase();
  const { error } = await admin
    .from("profiles")
    .update({ status: "ACTIVE", rejection_reason: null })
    .eq("id", userId);
  if (error) fail(userId, error.message);

  await admin.auth.admin.updateUserById(userId, { ban_duration: "none" });
  await audit(claims.sub, "user.restored", userId, {});
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${userId}`);
  redirect(`/admin/users/${userId}?saved=restored`);
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Breadcrumbs } from "@/components/primitives/breadcrumbs";
import { Button } from "@/components/primitives/button";
import { EmptyState } from "@/components/primitives/empty-state";
import { Field } from "@/components/primitives/field";
import { Label } from "@/components/primitives/label";
import { Row, RowList } from "@/components/primitives/row-list";
import { Textarea } from "@/components/primitives/textarea";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  approveUserAction,
  rejectUserAction,
  restoreUserAction,
  suspendUserAction,
} from "../actions";

export const metadata: Metadata = {
  title: "User",
};

interface ProfileDetail {
  id: string;
  username: string;
  role: string;
  status: string;
  rejection_reason: string | null;
  created_at: string;
  approved_at: string | null;
}

interface AuditEntry {
  id: string;
  action: string;
  created_at: string;
  meta: Record<string, unknown>;
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: "待审核",
  ACTIVE: "已激活",
  SUSPENDED: "已暂停",
  REJECTED: "未通过",
};

const SAVED_LABEL: Record<string, string> = {
  approved: "已批准。该用户需重新登录后生效。",
  rejected: "已拒绝，原因已记录。",
  suspended: "已暂停，封禁立即生效。",
  restored: "已恢复为 ACTIVE。",
};

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}

async function loadUser(id: string) {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("profiles")
    .select("id, username, role, status, rejection_reason, created_at, approved_at")
    .eq("id", id)
    .maybeSingle<ProfileDetail>();
  if (!data) return null;

  let email: string | undefined;
  let verified = false;
  try {
    const admin = createAdminSupabase();
    const { data: authUser } = await admin.auth.admin.getUserById(id);
    email = authUser.user?.email ?? undefined;
    verified = Boolean(authUser.user?.email_confirmed_at);
  } catch {
    // 无 service role 时只显示 profile。
  }

  const { data: logs } = await supabase
    .from("admin_audit_logs")
    .select("id, action, created_at, meta")
    .eq("target_id", id)
    .order("created_at", { ascending: false })
    .limit(20);

  return { profile: data, email, verified, logs: (logs ?? []) as AuditEntry[] };
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-4 border-b border-rule py-3">
      <dt className="text-small text-ink-muted">{label}</dt>
      <dd className="col-span-2 text-small text-ink">{children}</dd>
    </div>
  );
}

/** USER 详情（9.4）：左 5 栏账户信息，右 7 栏操作记录；审核与拒绝并排。 */
export default async function AdminUserDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const feedback = await searchParams;

  if (!isSupabaseConfigured()) {
    return (
      <div className="page-container pb-24 pt-12">
        <Breadcrumbs items={[{ label: "USER MANAGEMENT", href: "/admin/users" }, { label: "用户" }]} />
        <div className="mt-12 border-t border-rule pt-6">
          <EmptyState title="后台尚未连接" description="配置 Supabase 后可管理用户" />
        </div>
      </div>
    );
  }

  const result = await loadUser(id);
  if (!result) notFound();

  const { profile, email, verified, logs } = result;
  const target = email ?? profile.username;
  const status = STATUS_LABEL[profile.status] ?? profile.status;
  const error = typeof feedback.error === "string" ? feedback.error : undefined;
  const saved = typeof feedback.saved === "string" ? SAVED_LABEL[feedback.saved] : undefined;

  return (
    <div className="page-container pb-24 pt-12">
      <Breadcrumbs
        items={[
          { label: "USER MANAGEMENT", href: "/admin/users" },
          { label: email ?? profile.username },
        ]}
      />
      <Label className="mt-8 block text-ink-muted">USER</Label>
      <h1 className="mt-3 break-all font-display text-h1 text-ink">{email ?? profile.username}</h1>

      {error ? (
        <p role="alert" className="mt-6 border-l-2 border-accent-text pl-3 text-small text-accent-text">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p role="status" className="mt-6 border-l-2 border-rule-strong pl-3 text-small text-ink">
          {saved}
        </p>
      ) : null}

      <div className="mt-12 grid-editorial items-start">
        <section aria-labelledby="user-info-title" className="col-span-4 md:col-span-8 lg:col-span-5">
          <Label as="h2" id="user-info-title" className="text-ink-muted">
            ACCOUNT
          </Label>
          <dl className="mt-4">
            <InfoRow label="邮箱">{email ?? "未知"}</InfoRow>
            <InfoRow label="用户名">{profile.username}</InfoRow>
            <InfoRow label="角色">{profile.role}</InfoRow>
            <InfoRow label="状态">{status}</InfoRow>
            <InfoRow label="注册日期">
              <span className="tnum">{profile.created_at.slice(0, 10)}</span>
            </InfoRow>
            <InfoRow label="审核时间">
              <span className="tnum">{profile.approved_at?.slice(0, 10) ?? "—"}</span>
            </InfoRow>
            <InfoRow label="邮箱验证">{verified ? "已验证" : "未验证"}</InfoRow>
            {profile.rejection_reason ? (
              <InfoRow label="拒绝原因">{profile.rejection_reason}</InfoRow>
            ) : null}
          </dl>
        </section>

        <section aria-labelledby="user-log-title" className="col-span-4 mt-12 md:col-span-8 lg:col-span-7 lg:mt-0">
          <Label as="h2" id="user-log-title" className="text-ink-muted">
            ACTIVITY
          </Label>
          {logs.length > 0 ? (
            <RowList className="mt-4">
              {logs.map((log) => (
                <Row key={log.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-4 py-3 text-small">
                    <span className="text-ink">{log.action}</span>
                    <span className="text-ink-muted tnum">{log.created_at.slice(0, 16).replace("T", " ")}</span>
                  </div>
                </Row>
              ))}
            </RowList>
          ) : (
            <p className="mt-4 border-t border-rule py-4 text-small text-ink-muted">还没有操作记录</p>
          )}
        </section>
      </div>

      <section aria-labelledby="user-actions-title" className="mt-24 border-t border-rule pt-8">
        <Label as="h2" id="user-actions-title" className="text-ink-muted">
          ACTIONS
        </Label>

        <div className="mt-6 flex flex-col gap-8">
          {profile.status === "PENDING" ? (
            <div className="grid gap-8 md:grid-cols-2">
              <form action={approveUserAction} className="flex flex-col gap-3">
                <input type="hidden" name="id" value={profile.id} />
                <p className="text-small text-ink-muted">批准后该用户即可登录阅读。</p>
                <Button type="submit" className="self-start">
                  批准
                </Button>
              </form>

              <form action={rejectUserAction} className="flex flex-col gap-4">
                <input type="hidden" name="id" value={profile.id} />
                <Field id="reject-reason" label="拒绝原因" hint="1–40 字" required>
                  <Textarea id="reject-reason" name="reason" maxLength={40} required />
                </Field>
                <ConfirmSubmit target={target} label="确认拒绝" inputId="reject-confirm" />
              </form>
            </div>
          ) : null}

          {profile.status === "ACTIVE" ? (
            <form action={suspendUserAction} className="flex max-w-xl flex-col gap-4">
              <input type="hidden" name="id" value={profile.id} />
              <Field id="suspend-duration" label="暂停时长" required>
                <select
                  id="suspend-duration"
                  name="duration"
                  className="h-11 w-full rounded-none border border-rule-strong bg-transparent px-3 text-base text-ink"
                  defaultValue="24h"
                >
                  <option value="24h">1 天</option>
                  <option value="168h">7 天</option>
                  <option value="720h">30 天</option>
                  <option value="876000h">永久</option>
                </select>
              </Field>
              <Field id="suspend-reason" label="暂停原因" hint="1–40 字" required>
                <Textarea id="suspend-reason" name="reason" maxLength={40} required />
              </Field>
              <ConfirmSubmit target={target} label="确认暂停" inputId="suspend-confirm" />
            </form>
          ) : null}

          {profile.status === "SUSPENDED" || profile.status === "REJECTED" ? (
            <form action={restoreUserAction}>
              <input type="hidden" name="id" value={profile.id} />
              <Button type="submit" variant="text">
                恢复为 ACTIVE
              </Button>
            </form>
          ) : null}

          <p className="text-small text-ink-muted">
            <Link href="/admin/users" className="text-accent-text underline decoration-1 underline-offset-4">
              返回用户列表
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

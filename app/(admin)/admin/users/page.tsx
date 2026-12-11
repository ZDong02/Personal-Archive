import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/primitives/empty-state";
import { Label } from "@/components/primitives/label";
import { Row, RowList } from "@/components/primitives/row-list";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "User Management",
};

interface ProfileRow {
  id: string;
  username: string;
  role: string;
  status: string;
  created_at: string;
}

interface UserRow extends ProfileRow {
  email?: string;
  verified: boolean;
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: "待审核",
  ACTIVE: "已激活",
  SUSPENDED: "已暂停",
  REJECTED: "未通过",
};

async function loadUsers(): Promise<UserRow[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("profiles")
      .select("id, username, role, status, created_at")
      .order("created_at", { ascending: false });

    const profiles = (data ?? []) as ProfileRow[];
    let byId = new Map<string, { email?: string; verified: boolean }>();
    try {
      const admin = createAdminSupabase();
      const { data: authData } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      byId = new Map(
        authData.users.map((user) => [
          user.id,
          { email: user.email, verified: Boolean(user.email_confirmed_at) },
        ]),
      );
    } catch {
      // 没有 service role 时仍展示 profile，不阻塞列表。
    }

    return profiles.map((profile) => ({
      ...profile,
      email: byId.get(profile.id)?.email,
      verified: byId.get(profile.id)?.verified ?? false,
    }));
  } catch {
    return [];
  }
}

/** USER MANAGEMENT（9.4）：行式列表，状态用文字，行操作只放一个主动作。 */
export default async function AdminUsersPage() {
  const users = await loadUsers();
  const pending = users.filter((user) => user.status === "PENDING").length;

  return (
    <div className="page-container pb-24 pt-12">
      <Label className="text-ink-muted">USER MANAGEMENT</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">用户管理</h1>
      <p className="mt-3 text-small text-ink-muted tnum">
        {users.length} 位用户 · {pending} 份待审核
      </p>

      {users.length > 0 ? (
        <RowList className="mt-12">
          <Row>
            <div className="hidden grid-cols-12 gap-4 py-3 text-table-head uppercase text-ink-muted lg:grid">
              <span className="col-span-4">邮箱</span>
              <span className="col-span-2">用户名</span>
              <span className="col-span-2">状态</span>
              <span className="col-span-2">注册日期</span>
              <span className="col-span-1">验证</span>
              <span className="col-span-1 text-right">操作</span>
            </div>
          </Row>
          {users.map((user) => (
            <Row key={user.id}>
              <div className="grid grid-cols-4 items-baseline gap-4 py-4 text-small lg:grid-cols-12">
                <div className="col-span-3 min-w-0 lg:col-span-4">
                  <p className="truncate text-ink">{user.email ?? "未知邮箱"}</p>
                  <p className="mt-1 text-ink-muted lg:hidden">
                    {user.username} · {STATUS_LABEL[user.status] ?? user.status}
                  </p>
                </div>
                <span className="hidden text-ink-muted lg:col-span-2 lg:block">
                  {user.username}
                </span>
                <span className="hidden text-ink lg:col-span-2 lg:block">
                  {STATUS_LABEL[user.status] ?? user.status}
                </span>
                <span className="hidden text-ink-muted tnum lg:col-span-2 lg:block">
                  {user.created_at.slice(0, 10)}
                </span>
                <span className="hidden text-ink-muted lg:col-span-1 lg:block">
                  {user.verified ? "已验证" : "未验证"}
                </span>
                <div className="col-span-1 text-right lg:col-span-1">
                  <Link
                    href={`/admin/users/${user.id}`}
                    className="inline-flex min-h-11 items-center text-small text-accent-text underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
                  >
                    {user.status === "PENDING" ? "审核" : "查看"}
                  </Link>
                </div>
              </div>
            </Row>
          ))}
        </RowList>
      ) : (
        <div className="mt-12 border-t border-rule pt-6">
          <EmptyState title="还没有用户" description="新注册的用户会出现在这里" />
        </div>
      )}
    </div>
  );
}

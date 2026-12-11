import type { Metadata } from "next";
import Link from "next/link";
import { Label } from "@/components/primitives/label";
import { Row, RowList } from "@/components/primitives/row-list";
import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Dashboard",
};

interface AuditRow {
  id: string;
  actor_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  created_at: string;
}

interface Counts {
  users: number;
  pending: number;
  articles: number;
  media: number;
  collections: number;
  notes: number;
}

async function loadDashboard(): Promise<{ counts: Counts; logs: AuditRow[] }> {
  const empty: Counts = { users: 0, pending: 0, articles: 0, media: 0, collections: 0, notes: 0 };
  if (!isSupabaseConfigured()) return { counts: empty, logs: [] };

  try {
    const supabase = await createServerSupabase();
    const count = async (table: "profiles" | "articles" | "media" | "collections" | "garden_notes") => {
      const { count: value } = await supabase.from(table).select("*", { count: "exact", head: true });
      return value ?? 0;
    };
    const [users, pending, articles, media, collections, notes, logsResult] = await Promise.all([
      count("profiles"),
      supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("status", "PENDING")
        .then((result) => result.count ?? 0),
      count("articles"),
      count("media"),
      count("collections"),
      count("garden_notes"),
      supabase
        .from("admin_audit_logs")
        .select("id, actor_id, action, target_type, target_id, created_at")
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

    return {
      counts: { users, pending, articles, media, collections, notes },
      logs: (logsResult.data ?? []) as AuditRow[],
    };
  } catch {
    return { counts: empty, logs: [] };
  }
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

/**
 * DASHBOARD（9.3）：一行 6 个数值的数据条 + 最近管理活动（L6，10 行）。
 * 不使用 KPI 卡片；待审核数 > 0 时数据条上方出现一行链接。
 */
export default async function AdminDashboardPage() {
  const { counts, logs } = await loadDashboard();

  const metrics = [
    { label: "用户", value: counts.users, note: "累计注册" },
    { label: "待审核", value: counts.pending, note: "等待处理" },
    { label: "文章", value: counts.articles, note: "含草稿" },
    { label: "图片", value: counts.media, note: "媒体库" },
    { label: "收藏", value: counts.collections, note: "四个分类" },
    { label: "笔记", value: counts.notes, note: "花园" },
  ];

  return (
    <div className="page-container pb-24 pt-12">
      <Label className="text-ink-muted">DASHBOARD</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">概览</h1>

      {counts.pending > 0 ? (
        <p className="mt-6 text-small">
          <Link href="/admin/users" className="text-accent-text underline decoration-1 underline-offset-4">
            {counts.pending} 份申请等待审核 · 前往用户管理
          </Link>
        </p>
      ) : null}

      <dl className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 lg:flex lg:gap-0 lg:divide-x lg:divide-rule">
        {metrics.map((metric) => (
          <div key={metric.label} className="lg:flex-1 lg:px-6 lg:first:pl-0 lg:last:pr-0">
            <dt>
              <Label className="text-ink-muted">{metric.label}</Label>
            </dt>
            <dd className="mt-2 font-display text-display-2 text-ink tnum">{metric.value}</dd>
            <dd className="mt-1 text-small text-ink-muted">{metric.note}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="admin-activity-title" className="mt-24">
        <Label className="text-ink-muted">RECENT ACTIVITY</Label>
        <h2 id="admin-activity-title" className="mt-3 text-h2 text-ink">
          最近管理活动
        </h2>

        {logs.length > 0 ? (
          <RowList className="mt-6">
            {logs.map((log) => (
              <Row key={log.id}>
                <div className="grid grid-cols-4 gap-4 py-4 text-small text-ink lg:grid-cols-12">
                  <span className="col-span-1 text-ink-muted tnum lg:col-span-3">
                    {formatTime(log.created_at)}
                  </span>
                  <span className="col-span-2 text-ink lg:col-span-4">{log.action}</span>
                  <span className="col-span-1 text-ink-muted lg:col-span-3">
                    {log.target_type}
                    {log.target_id ? ` · ${log.target_id.slice(0, 8)}` : ""}
                  </span>
                  <span className="hidden text-ink-muted lg:col-span-2 lg:block">
                    {log.actor_id ? log.actor_id.slice(0, 8) : "系统"}
                  </span>
                </div>
              </Row>
            ))}
          </RowList>
        ) : (
          <p className="mt-6 border-t border-rule py-6 text-small text-ink-muted">
            还没有管理活动
          </p>
        )}
      </section>
    </div>
  );
}

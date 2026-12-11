import type { Metadata } from "next";
import { Label } from "@/components/primitives/label";
import { Row, RowList } from "@/components/primitives/row-list";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Security & Logs",
};

interface AuditRow {
  id: string;
  actor_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  created_at: string;
}

interface BackupRow {
  id: string;
  started_at: string;
  finished_at: string | null;
  status: string;
  bytes: number | null;
  object_path: string | null;
}

async function loadSecurity() {
  if (!isSupabaseConfigured()) return { logs: [] as AuditRow[], backups: [] as BackupRow[] };
  try {
    const supabase = await createServerSupabase();
    const [{ data: logs }, { data: backups }] = await Promise.all([
      supabase
        .from("admin_audit_logs")
        .select("id, actor_id, action, target_type, target_id, created_at")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("backup_runs")
        .select("id, started_at, finished_at, status, bytes, object_path")
        .order("started_at", { ascending: false })
        .limit(14),
    ]);
    return { logs: (logs ?? []) as AuditRow[], backups: (backups ?? []) as BackupRow[] };
  } catch {
    return { logs: [] as AuditRow[], backups: [] as BackupRow[] };
  }
}

function LogGroup({ title, rows, empty }: { title: string; rows: AuditRow[]; empty: string }) {
  return (
    <section className="mt-12">
      <Label className="text-ink-muted">{title}</Label>
      {rows.length > 0 ? (
        <RowList className="mt-4">
          {rows.slice(0, 20).map((row) => (
            <Row key={row.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-3 py-3 text-small">
                <span className="text-ink">{row.action}</span>
                <span className="text-ink-muted">
                  {row.target_type}
                  {row.target_id ? ` · ${row.target_id.slice(0, 8)}` : ""}
                  {row.actor_id ? ` · ${row.actor_id.slice(0, 8)}` : ""}
                </span>
                <span className="text-ink-muted tnum">{row.created_at.slice(0, 16).replace("T", " ")}</span>
              </div>
            </Row>
          ))}
        </RowList>
      ) : (
        <p className="mt-4 border-t border-rule py-4 text-small text-ink-muted">{empty}</p>
      )}
    </section>
  );
}

/** SECURITY & LOGS（9.9）：五组只读列表；本版本登录事件由 Supabase Auth 记录。 */
export default async function AdminSecurityPage() {
  const { logs, backups } = await loadSecurity();

  const approvals = logs.filter((log) => log.action === "user.approved" || log.action === "user.rejected");
  const statusChanges = logs.filter((log) => log.action === "user.suspended" || log.action === "user.restored");
  const adminActions = logs.filter(
    (log) => !["user.approved", "user.rejected", "user.suspended", "user.restored"].includes(log.action),
  );

  return (
    <div className="page-container pb-24 pt-12">
      <Label className="text-ink-muted">SECURITY & LOGS</Label>
      <h1 className="mt-3 font-display text-h1 text-ink">安全与日志</h1>
      <p className="mt-3 text-small text-ink-muted">只读。审计日志不可删除；IP 仅存加盐 SHA-256。</p>

      <LogGroup title="审核记录" rows={approvals} empty="还没有审核记录" />
      <LogGroup title="状态变更" rows={statusChanges} empty="还没有状态变更" />
      <LogGroup title="管理员操作" rows={adminActions} empty="还没有管理员操作" />

      <section className="mt-12">
        <Label className="text-ink-muted">登录事件</Label>
        <p className="mt-4 border-t border-rule py-4 text-small text-ink-muted">
          登录事件由 Supabase Auth 记录，本版本不复制到业务审计表。
        </p>
      </section>

      <section className="mt-12">
        <Label className="text-ink-muted">备份状态</Label>
        {backups.length > 0 ? (
          <RowList className="mt-4">
            {backups.map((backup) => (
              <Row key={backup.id}>
                <div className="grid grid-cols-4 gap-3 py-3 text-small lg:grid-cols-12">
                  <span className="col-span-2 text-ink-muted tnum lg:col-span-4">
                    {backup.started_at.slice(0, 16).replace("T", " ")}
                  </span>
                  <span className="col-span-2 text-ink lg:col-span-3">{backup.status}</span>
                  <span className="col-span-2 text-ink-muted tnum lg:col-span-2">
                    {backup.bytes ? `${Math.round(backup.bytes / 1024)} KB` : "—"}
                  </span>
                  <span className="col-span-2 truncate text-ink-muted lg:col-span-3">
                    {backup.object_path ?? "—"}
                  </span>
                </div>
              </Row>
            ))}
          </RowList>
        ) : (
          <p className="mt-4 border-t border-rule py-4 text-small text-ink-muted">还没有备份记录</p>
        )}
      </section>
    </div>
  );
}

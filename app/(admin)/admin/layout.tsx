import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { getSessionClaims, isOwner } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s · Admin",
  },
  robots: { index: false, follow: false },
};

// 后台永远按请求渲染；禁止在构建时把权限门禁静态化。
export const dynamic = "force-dynamic";

/**
 * 后台外壳（9.1）：顶部单行导航、内容区最大宽 1440、页边距只用 --margin-page。
 * 未配置 Supabase 时以空态运行（Phase 3 开发降级）；配置后仅 OWNER 可见，其余 404。
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const claims = await getSessionClaims();

  if (configured && !isOwner(claims)) notFound();

  const email = typeof claims?.email === "string" ? claims.email : undefined;

  return (
    <div className="min-h-dvh bg-paper">
      <AdminNav email={email} />
      {!configured ? (
        <div className="page-container">
          <p className="border-l-2 border-accent-text py-4 pl-3 text-small text-accent-text">
            Supabase 尚未配置：后台以空态运行，写操作不可用。
          </p>
        </div>
      ) : null}
      <main id="main">{children}</main>
    </div>
  );
}

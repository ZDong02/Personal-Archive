/**
 * RLS 用例（12.5）。
 * 需要真实的 Supabase 测试项目与四个测试账户：
 *   SUPABASE_TEST_URL / SUPABASE_TEST_ANON_KEY / SUPABASE_TEST_SERVICE_ROLE_KEY
 *   RLS_PENDING_EMAIL/PASSWORD、RLS_ACTIVE_EMAIL/PASSWORD、
 *   RLS_OWNER_EMAIL/PASSWORD、RLS_SUSPENDED_EMAIL/PASSWORD
 * 未配置时整组跳过，并在控制台明确说明，避免把“未运行”误报为“通过”。
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.SUPABASE_TEST_URL;
const anonKey = process.env.SUPABASE_TEST_ANON_KEY;
const serviceKey = process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;
const configured = Boolean(url && anonKey && serviceKey);
const suite = configured ? describe : describe.skip;

if (!configured) {
  console.warn("[rls] 跳过：未提供 SUPABASE_TEST_URL / ANON_KEY / SERVICE_ROLE_KEY。");
}

function credentials(prefix: string) {
  return {
    email: process.env[`RLS_${prefix}_EMAIL`] ?? "",
    password: process.env[`RLS_${prefix}_PASSWORD`] ?? "",
  };
}

async function signIn(email: string, password: string): Promise<SupabaseClient> {
  const client = createClient(url!, anonKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`sign-in failed: ${error.message}`);
  return client;
}

suite("RLS（12.5）", () => {
  let anon: SupabaseClient;
  let pending: SupabaseClient;
  let suspended: SupabaseClient;
  let active: SupabaseClient;
  let owner: SupabaseClient;
  let draftArticleId: string;
  let publishedArticleId: string | undefined;
  let signupUserId: string | undefined;

  beforeAll(async () => {
    anon = createClient(url!, anonKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // 测试账户可能被人工在后台修改（例如批准 PENDING），每次运行前用服务角色重置，
    // 保证用例不依赖上一次运行或人工操作留下的状态。
    const service = createClient(url!, serviceKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const resetProfile = async (username: string, role: string, status: string) => {
      const { error } = await service
        .from("profiles")
        .update({
          role,
          status,
          approved_at: status === "ACTIVE" ? new Date().toISOString() : null,
        })
        .eq("username", username);
      if (error) throw error;
    };
    await resetProfile("rls_pending", "MEMBER", "PENDING");
    await resetProfile("rls_active", "MEMBER", "ACTIVE");
    await resetProfile("rls_suspended", "MEMBER", "SUSPENDED");
    await resetProfile("owner", "OWNER", "ACTIVE");
    // 只清理本测试套件创建的 slug；保留站长在后台创建的文章。
    const { error: cleanupError } = await service
      .from("articles")
      .delete()
      .like("slug", "rls-%");
    if (cleanupError) throw cleanupError;

    const [pendingCreds, activeCreds, ownerCreds, suspendedCreds] = [
      credentials("PENDING"),
      credentials("ACTIVE"),
      credentials("OWNER"),
      credentials("SUSPENDED"),
    ];
    [pending, active, owner, suspended] = await Promise.all([
      signIn(pendingCreds.email, pendingCreds.password),
      signIn(activeCreds.email, activeCreds.password),
      signIn(ownerCreds.email, ownerCreds.password),
      signIn(suspendedCreds.email, suspendedCreds.password),
    ]);

    const { data, error } = await owner
      .from("articles")
      .insert({
        title: "RLS draft fixture",
        slug: `rls-draft-${Date.now()}`,
        status: "draft",
      })
      .select("id")
      .single();
    if (error) throw error;
    draftArticleId = data.id as string;
  });

  afterAll(async () => {
    const admin = createClient(url!, serviceKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const articleIds = [draftArticleId, publishedArticleId].filter(
      (value): value is string => Boolean(value),
    );
    if (articleIds.length > 0) {
      await admin.from("articles").delete().in("id", articleIds);
    }
    if (signupUserId) {
      await admin.auth.admin.deleteUser(signupUserId);
    }
  });

  it("1. anon 读 articles 得到 0 行", async () => {
    const { data, error } = await anon.from("articles").select("id");
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("2. PENDING 读 articles 得到 0 行", async () => {
    const { data } = await pending.from("articles").select("id");
    expect(data).toEqual([]);
  });

  it("3. SUSPENDED 读 articles 得到 0 行", async () => {
    const { data } = await suspended.from("articles").select("id");
    expect(data).toEqual([]);
  });

  it("4. ACTIVE 读 draft 得到 0 行", async () => {
    const { data } = await active.from("articles").select("id").eq("id", draftArticleId);
    expect(data).toEqual([]);
  });

  it("5. ACTIVE 读 published 可见", async () => {
    const { data: published, error } = await owner
      .from("articles")
      .insert({
        title: "RLS published fixture",
        slug: `rls-published-${Date.now()}`,
        status: "published",
        published_at: new Date().toISOString(),
      })
      .select("id")
      .single();
    expect(error).toBeNull();
    publishedArticleId = published!.id as string;
    const { data } = await active.from("articles").select("id").eq("id", published!.id);
    expect(data?.length).toBe(1);
  });

  it("6. ACTIVE 插入 article 被拒绝", async () => {
    const { error } = await active.from("articles").insert({ title: "nope", slug: `nope-${Date.now()}` });
    expect(error).not.toBeNull();
  });

  it("7. ACTIVE 把自身 role 改为 OWNER 被拒绝", async () => {
    const { data: user } = await active.auth.getUser();
    await active.from("profiles").update({ role: "OWNER" }).eq("id", user.user!.id);
    // RLS 会把无权行过滤为 0 行更新且不报错；以服务角色读取落库结果为准。
    const service = createClient(url!, serviceKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: profile } = await service
      .from("profiles")
      .select("role")
      .eq("id", user.user!.id)
      .single();
    expect(profile?.role).toBe("MEMBER");
  });

  it("8. ACTIVE 把自身 status 改为 SUSPENDED 被拒绝", async () => {
    const { data: user } = await active.auth.getUser();
    await active.from("profiles").update({ status: "SUSPENDED" }).eq("id", user.user!.id);
    const service = createClient(url!, serviceKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: profile } = await service
      .from("profiles")
      .select("role,status")
      .eq("id", user.user!.id)
      .single();
    expect(profile?.role).toBe("MEMBER");
    expect(profile?.status).toBe("ACTIVE");
  });

  it("9. 创建用户时传 role=OWNER 仍落库为 MEMBER", async () => {
    // 公共 signUp 会触发确认邮件并受 Supabase 邮件限流影响；
    // 这里用 Admin API 创建（email_confirm: true），同样经过 handle_new_user 触发器。
    const email = `rls-signup-${Date.now()}@example.com`;
    const admin = createClient(url!, serviceKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password: "rls-signup-test-password",
      email_confirm: true,
      user_metadata: { role: "OWNER", username: `signup${Date.now()}` },
    });
    expect(error).toBeNull();
    if (!data.user) return;
    signupUserId = data.user.id;
    const { data: profile } = await admin
      .from("profiles")
      .select("role,status")
      .eq("id", data.user.id)
      .single();
    expect(profile?.role).toBe("MEMBER");
    expect(profile?.status).toBe("PENDING");
  });

  it("10. OWNER 读全部可见", async () => {
    const { data, error } = await owner.from("articles").select("id").eq("id", draftArticleId);
    expect(error).toBeNull();
    expect(data?.length).toBe(1);
  });

  it("11. 匿名请求 /media/[id] 重定向到 /login", async () => {
    const response = await fetch(
      `${process.env.SUPABASE_TEST_SITE_URL ?? "http://localhost:3000"}/media/00000000-0000-4000-8000-000000000000`,
      { redirect: "manual" },
    );
    expect([302, 307]).toContain(response.status);
    expect(response.headers.get("location")).toContain("/login");
  });

  it("12. ACTIVE 请求非法 variant 得到 400", async () => {
    const { data: session } = await active.auth.getSession();
    const response = await fetch(
      `${process.env.SUPABASE_TEST_SITE_URL ?? "http://localhost:3000"}/media/00000000-0000-4000-8000-000000000000?variant=999`,
      {
        headers: { Authorization: `Bearer ${session.session?.access_token ?? ""}` },
        redirect: "manual",
      },
    );
    expect(response.status).toBe(400);
  });
});

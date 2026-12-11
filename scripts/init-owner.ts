/**
 * 一次性 OWNER 初始化（12.6）。
 * 用法：
 *   INIT_OWNER_EMAIL=... INIT_OWNER_PASSWORD=... INIT_OWNER_USERNAME=owner \
 *   npx tsx scripts/init-owner.ts
 * 已存在 OWNER 时以退出码 1 终止；不提供任何 HTTP 接口或后台按钮提权。
 */
import { createClient } from "@supabase/supabase-js";

async function main() {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // .env.local 不存在时依赖外部注入的环境变量。
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const email = process.env.INIT_OWNER_EMAIL;
  const password = process.env.INIT_OWNER_PASSWORD;
  const username = (process.env.INIT_OWNER_USERNAME ?? "owner").slice(0, 24);

  if (!url || !serviceKey) {
    console.error("缺少 NEXT_PUBLIC_SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY。");
    process.exit(1);
  }
  if (!email || !password || password.length < 12) {
    console.error("需要 INIT_OWNER_EMAIL 与至少 12 位的 INIT_OWNER_PASSWORD。");
    process.exit(1);
  }
  if (username.length < 2) {
    console.error("INIT_OWNER_USERNAME 至少 2 个字符。");
    process.exit(1);
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });

  const { data: existingOwner, error: ownerError } = await admin
    .from("profiles")
    .select("id")
    .eq("role", "OWNER")
    .limit(1)
    .maybeSingle();

  if (ownerError) {
    console.error("读取 profiles 失败：", ownerError.message);
    process.exit(1);
  }
  if (existingOwner) {
    console.error("已存在 OWNER，初始化终止。");
    process.exit(1);
  }

  let userId: string | undefined;

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { username },
  });

  if (createError) {
    const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    const existing = list?.users.find(
      (user) => user.email?.toLowerCase() === email.toLowerCase(),
    );
    if (!existing) {
      console.error("创建账户失败：", createError.message);
      process.exit(1);
    }
    userId = existing.id;
  } else {
    userId = created.user?.id;
  }

  if (!userId) {
    console.error("未取得用户 id。");
    process.exit(1);
  }

  const now = new Date().toISOString();
  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: userId,
      username,
      role: "OWNER",
      status: "ACTIVE",
      approved_at: now,
      approved_by: userId,
    },
    { onConflict: "id" },
  );

  if (profileError) {
    console.error("写入 OWNER profile 失败：", profileError.message);
    process.exit(1);
  }

  const { error: auditError } = await admin.from("admin_audit_logs").insert({
    actor_id: userId,
    action: "owner.initialized",
    target_type: "profile",
    target_id: userId,
    meta: { email },
  });

  if (auditError) {
    console.error("写审计日志失败：", auditError.message);
    process.exit(1);
  }

  console.log(`OWNER 初始化完成：${email}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

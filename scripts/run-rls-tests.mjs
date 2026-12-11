#!/usr/bin/env node
/**
 * 真实环境 RLS 用例运行器（12.5）。
 * 前置：
 *   - .env.test.local（变量清单见 tests/rls.spec.ts 头部）
 *   - 站点运行中（默认 SUPABASE_TEST_SITE_URL=http://127.0.0.1:3001）
 */
try {
  process.loadEnvFile(".env.test.local");
} catch {
  console.error("缺少 .env.test.local：请先提供测试项目凭据与 4 个测试账户。");
  process.exit(1);
}

const { spawnSync } = await import("node:child_process");
const result = spawnSync(
  process.execPath,
  ["./node_modules/vitest/vitest.mjs", "run", "tests/rls.spec.ts"],
  { stdio: "inherit", env: process.env },
);
process.exit(result.status ?? 1);

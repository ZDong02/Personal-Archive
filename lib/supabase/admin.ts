import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

/**
 * Service Role 客户端：仅限 Route Handler、Server Action、脚本使用。
 * 禁止出现在客户端组件；G2 以构建产物 grep 校验。
 */
export function createAdminSupabase() {
  const config = getSupabaseConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceKey) {
    throw new Error("Supabase admin 尚未配置：需要 URL 与 SUPABASE_SERVICE_ROLE_KEY。");
  }
  return createClient(config.url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "./config";

/**
 * RSC / Server Action / Route Handler 专用客户端。
 * 会话只用 cookies 的 getAll / setAll（@supabase/ssr 官方模式）。
 */
export async function createServerSupabase() {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error("Supabase 尚未配置：请填写 .env.local。");
  }

  const cookieStore = await cookies();

  return createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // 从 RSC 调用时无法写 cookie；proxy 负责刷新。
        }
      },
    },
  });
}

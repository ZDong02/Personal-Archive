"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

/** 浏览器端 Supabase 客户端（仅使用 anon key）。 */
export function createBrowserSupabase() {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error(
      "Supabase 尚未配置：请填写 NEXT_PUBLIC_SUPABASE_URL 与 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY（或旧版 NEXT_PUBLIC_SUPABASE_ANON_KEY）。",
    );
  }
  return createBrowserClient(config.url, config.anonKey);
}

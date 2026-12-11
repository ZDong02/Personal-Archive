import "server-only";

import { cache } from "react";
import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export interface SessionClaims {
  sub?: string;
  email?: string;
  user_role?: "OWNER" | "MEMBER";
  app_status?: "PENDING" | "ACTIVE" | "SUSPENDED" | "REJECTED";
  [key: string]: unknown;
}

/** 请求级缓存的会话 claims；不进入全局长生命周期变量。 */
export const getSessionClaims = cache(async (): Promise<SessionClaims | null> => {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase.auth.getClaims();
    if (error || !data?.claims) return null;
    return data.claims as SessionClaims;
  } catch {
    return null;
  }
});

export function isActiveSession(claims: SessionClaims | null): boolean {
  if (!claims) return false;
  return claims.user_role === "OWNER" || (claims.user_role === "MEMBER" && claims.app_status === "ACTIVE");
}

export function isOwner(claims: SessionClaims | null): boolean {
  return claims?.user_role === "OWNER";
}

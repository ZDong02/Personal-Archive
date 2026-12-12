import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createServerSupabase } from "@/lib/supabase/server";
import { isSafeNextPath } from "@/lib/auth/safe-next";

type OtpType = "signup" | "invite" | "magiclink" | "recovery" | "email_change" | "email";

const OTP_TYPES = new Set<OtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function safeNext(value: string | null): string {
  return isSafeNextPath(value) ? value : "/";
}

/** 邮箱验证 / 密码重置回调：交换 code 或校验 token_hash，然后跳转。 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));

  if (!getSupabaseConfig()) {
    return NextResponse.redirect(new URL("/login?error=config", url.origin));
  }

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");

  const supabase = await createServerSupabase();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(new URL("/login?error=callback", url.origin));
    }
  } else if (tokenHash && type && OTP_TYPES.has(type as OtpType)) {
    const { error } = await supabase.auth.verifyOtp({
      type: type as OtpType,
      token_hash: tokenHash,
    });
    if (error) {
      return NextResponse.redirect(new URL("/login?error=callback", url.origin));
    }
  } else {
    return NextResponse.redirect(new URL("/login?error=callback", url.origin));
  }

  return NextResponse.redirect(new URL(next, url.origin));
}

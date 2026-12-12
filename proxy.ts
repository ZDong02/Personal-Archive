import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

/**
 * proxy.ts（10.4）：只做三件事 —— 刷新会话 cookie、拦截未认证访问、按账户状态重定向。
 * 数据级权限由 RLS 与数据访问层负责，proxy 不是唯一防线。
 * `/media/[id]` 不经过 proxy：该路由自行校验会话、claims 与参数顺序（非法参数返回 400）。
 * 未配置 Supabase 时：开发环境放行（fixtures 只读演示），生产环境整站 503（见 README 与 D-018）。
 */

const PUBLIC_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/pending",
  "/rejected",
  "/suspended",
  "/auth/callback",
];

const STATUS_PAGES = {
  PENDING: "/pending",
  REJECTED: "/rejected",
  SUSPENDED: "/suspended",
} as const;

function isPublic(pathname: string): boolean {
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export async function proxy(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) {
    if (process.env.NODE_ENV === "production") {
      // 生产部署必须显式配置（README 上线清单）；宁可整站 503，也不静默公开全部内容（D-018）。
      return new NextResponse("Service Unavailable", { status: 503 });
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims as Record<string, unknown> | undefined;
  const pathname = request.nextUrl.pathname;

  if (!claims) {
    if (isPublic(pathname)) return response;
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.search = "";
    login.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(login);
  }

  const status = typeof claims.app_status === "string" ? claims.app_status : undefined;
  const statusPath = status ? STATUS_PAGES[status as keyof typeof STATUS_PAGES] : undefined;

  if (status && status !== "ACTIVE" && statusPath && pathname !== statusPath && !isPublic(pathname)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = statusPath;
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  if (pathname.startsWith("/admin") && claims.user_role !== "OWNER") {
    return new NextResponse("Not Found", { status: 404 });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|media/|.*\\.(?:svg|png|jpg|jpeg|webp|avif|woff2|ico)$).*)",
  ],
};

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOutAction } from "@/lib/auth/actions";
import { cn } from "@/lib/utils/cn";

const ADMIN_ITEMS = [
  { label: "DASHBOARD", href: "/admin" },
  { label: "USER MANAGEMENT", href: "/admin/users" },
  { label: "CONTENT MANAGER", href: "/admin/content" },
  { label: "MEDIA LIBRARY", href: "/admin/media" },
  { label: "COLLECTION MANAGER", href: "/admin/collections" },
  { label: "GARDEN MANAGER", href: "/admin/garden" },
  { label: "SITE SETTINGS", href: "/admin/settings" },
  { label: "SECURITY & LOGS", href: "/admin/security" },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

/** 后台顶部单行导航（9.1）；<lg 收进全屏菜单，两行结构（14.2）。 */
export function AdminNav({ email }: { email?: string }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (menuOpen && !dialog.open) dialog.showModal();
    if (!menuOpen && dialog.open) dialog.close();
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [menuOpen]);

  return (
    <header className="border-b border-rule bg-paper">
      <div className="page-container flex h-14 items-center justify-between gap-6 lg:h-16">
        <Link href="/admin" className="shrink-0 text-label uppercase text-ink">
          ADMIN
        </Link>

        <nav aria-label="后台导航" className="hidden min-w-0 flex-1 justify-center lg:flex">
          <ul className="flex items-center gap-4">
            {ADMIN_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "whitespace-nowrap text-label uppercase tracking-normal transition-colors",
                      active ? "text-ink underline decoration-1 underline-offset-4" : "text-ink-muted hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden shrink-0 items-center gap-4 lg:flex">
          {email ? (
            <span className="hidden max-w-40 truncate text-small text-ink-muted 2xl:block 2xl:max-w-none">
              {email}
            </span>
          ) : null}
          <form action={signOutAction}>
            <button type="submit" className="min-h-11 text-small text-ink-muted transition-colors hover:text-ink">
              退出
            </button>
          </form>
        </div>

        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
          className="min-h-11 text-label uppercase text-ink lg:hidden"
        >
          MENU
        </button>
      </div>

      <dialog
        ref={dialogRef}
        aria-label="后台导航"
        onClose={() => setMenuOpen(false)}
        className="menu-screen fixed inset-0 m-0 max-h-none w-full max-w-none border-0 bg-paper p-0"
      >
        <div className="page-container flex h-full flex-col pb-8 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-label uppercase text-ink-muted">ADMIN</span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="min-h-11 text-label uppercase text-ink"
            >
              CLOSE
            </button>
          </div>

          <nav aria-label="后台移动导航" className="mt-8">
            <ul className="flex flex-col">
              {ADMIN_ITEMS.map((item, index) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      style={{ animationDelay: `${index * 60}ms` }}
                      className={cn(
                        "mobile-nav-item flex min-h-14 items-center border-b border-rule text-label uppercase",
                        active ? "border-l-2 border-l-ink pl-3 text-ink" : "text-ink-muted",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-auto flex items-center justify-between gap-4 border-t border-rule pt-6">
            <span className="min-w-0 truncate text-small text-ink-muted">{email}</span>
            <form action={signOutAction}>
              <button type="submit" className="min-h-11 text-small text-ink">
                退出
              </button>
            </form>
          </div>
        </div>
      </dialog>
    </header>
  );
}

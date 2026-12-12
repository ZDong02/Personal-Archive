"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOutAction } from "@/lib/auth/actions";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { cn } from "@/lib/utils/cn";

const NAV_ITEMS = [
  { label: "HOME", href: "/" },
  { label: "ABOUT", href: "/about" },
  { label: "JOURNAL", href: "/journal" },
  { label: "GALLERY", href: "/gallery" },
  { label: "COLLECTION", href: "/collection" },
  { label: "GARDEN", href: "/garden" },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** 粘性页头：64px（<lg 56px），滚动 > 40px 后出现 1px rule 下边框（05 章）；站名由数据层传入。 */
export function SiteHeader({ siteName }: { siteName: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!getSupabaseConfig()) return;
    const supabase = createBrowserSupabase();
    let alive = true;

    const apply = (claims: Record<string, unknown> | undefined) => {
      if (!alive) return;
      setSignedIn(Boolean(claims));
      setIsOwner(claims?.user_role === "OWNER");
    };

    const refresh = async () => {
      const { data } = await supabase.auth.getClaims();
      apply(data?.claims as Record<string, unknown> | undefined);
    };

    void refresh();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      void refresh();
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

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
    <header
      className={cn(
        "sticky top-0 z-10 bg-paper",
        scrolled && "border-b border-rule",
      )}
    >
      <div className="page-container flex h-14 items-center justify-between lg:h-16">
        <Link href="/" className="font-display text-body font-medium text-ink">
          {siteName}
        </Link>

        <nav aria-label="主导航" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "text-label uppercase transition-colors",
                      active ? "nav-current text-ink" : "text-ink-muted hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-6">
          {signedIn ? (
            <>
              {isOwner ? (
                <Link
                  href="/admin"
                  className="hidden text-label uppercase text-ink-muted transition-colors hover:text-ink lg:block"
                >
                  ADMIN
                </Link>
              ) : null}
              <form action={signOutAction} className="hidden lg:block">
                <button
                  type="submit"
                  className="min-h-11 text-label uppercase text-ink-muted transition-colors hover:text-ink"
                >
                  SIGN OUT
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="hidden text-label uppercase text-ink-muted transition-colors hover:text-ink lg:block"
            >
              SIGN IN
            </Link>
          )}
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
      </div>

      <dialog
        ref={dialogRef}
        aria-label="站点导航"
        onClose={() => setMenuOpen(false)}
        className="menu-screen fixed inset-0 m-0 max-h-none w-full max-w-none border-0 bg-paper p-0"
      >
        <div className="page-container flex h-full flex-col pb-8 pt-4">
          <div className="flex h-10 items-center justify-end">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="min-h-11 text-label uppercase text-ink"
            >
              CLOSE
            </button>
          </div>

          <nav aria-label="移动导航" className="mt-12">
            <ul className="flex flex-col">
              {NAV_ITEMS.map((item, index) => {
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
                        active
                          ? "border-l-2 border-l-ink pl-3 text-ink"
                          : "text-ink-muted",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-auto border-t border-rule pt-6">
            {signedIn ? (
              <div className="flex flex-col gap-4">
                {isOwner ? (
                  <Link
                    href="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="min-h-11 text-label uppercase text-ink-muted"
                  >
                    ADMIN
                  </Link>
                ) : null}
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="min-h-11 text-label uppercase text-ink-muted"
                  >
                    SIGN OUT
                  </button>
                </form>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="text-label uppercase text-ink-muted"
              >
                SIGN IN
              </Link>
            )}
          </div>
        </div>
      </dialog>
    </header>
  );
}

import Link from "next/link";
import { site } from "@/config";
import type { SessionUser } from "@/lib/auth";
import { logout } from "@/app/login/actions";
import { NavLink } from "./nav-link";

export function Header({ user, hideLogin }: { user: SessionUser | null; hideLogin?: boolean }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-1 px-3 sm:gap-4 sm:px-4">
        <Link href={user ? "/topics" : "/"} className="whitespace-nowrap text-lg font-extrabold tracking-tight">
          <span className="text-gradient">{site.name}</span>
        </Link>
        <nav aria-label="Asosiy menyu" className="ml-auto flex items-center text-[13px] font-semibold sm:gap-2 sm:text-sm">
          {user ? (
            <>
              <NavLink href="/topics">Mavzular</NavLink>
              {user.role === "admin" && <NavLink href="/admin">Admin</NavLink>}
              <NavLink href="/settings">Sozlamalar</NavLink>
              <form action={logout}>
                <button title="Barcha qurilmalardan chiqiladi" className="rounded-md px-1 py-1.5 text-muted sm:px-2.5 hover:bg-surface-2 hover:text-fg">
                  Chiqish
                </button>
              </form>
            </>
          ) : hideLogin ? null : (
            <Link
              href="/login"
              className="rounded-md bg-surface-2 px-3 py-1.5 text-fg ring-1 ring-line hover:ring-line-strong"
            >
              Kirish
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

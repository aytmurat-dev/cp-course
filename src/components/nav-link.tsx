"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-md px-1 py-1.5 sm:px-2.5 hover:bg-surface-2 hover:text-fg ${active ? "text-fg" : "text-muted"}`}
    >
      {children}
    </Link>
  );
}

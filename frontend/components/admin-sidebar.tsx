"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, Clock3, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/movies", label: "Movies", icon: Clapperboard },
  { href: "/admin/showtimes", label: "Showtimes", icon: Clock3 },
];

export function AdminSidebar() {
  const pathname = usePathname();

  function active(href: string) {
    return href === "/admin" ? pathname === href : pathname.startsWith(href);
  }

  return (
    <>
      <aside className="hidden min-h-[calc(100vh-4rem)] w-64 shrink-0 flex-col bg-black text-white md:flex">
        <div className="border-b border-white/15 px-6 py-7">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--accent)]">Administration</p>
          <p className="mt-3 text-lg font-black tracking-tight">Admin</p>
          <p className="mt-1 text-xs text-white/45">Movie Reservation</p>
        </div>
        <nav className="space-y-1 p-4" aria-label="Admin navigation">
          {items.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold transition-colors",
                active(href) ? "bg-[var(--accent)] text-white" : "text-white/65 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
      </aside>

      <nav className="flex overflow-x-auto border-b border-black/15 bg-white px-4 py-2 md:hidden" aria-label="Admin navigation">
        <div className="flex min-w-max gap-1">
          {items.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold",
                active(href) ? "bg-black text-white" : "text-black/60 hover:bg-black/5 hover:text-black",
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}

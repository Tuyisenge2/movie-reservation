"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Ticket } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AppHeader({ translucent = false }: { translucent?: boolean }) {
  const { session, logout } = useAuth();
  const router = useRouter();
  return (
    <header className={cn("border-b text-white", translucent ? "sticky top-0 z-30 border-white/10 bg-background/70 backdrop-blur-xl" : "border-white/15 bg-black")}>
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-y-1 px-4 py-2 sm:flex-nowrap sm:px-6">
        <Link
          href="/"
          className="mr-2 whitespace-nowrap text-base font-black tracking-[0.04em] sm:mr-8 sm:text-lg"
        >
          Movie Reservation
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-0 sm:gap-1">
          <Link href="/movies" className={cn(buttonVariants({ variant: "ghost" }), "text-white hover:bg-white/10 hover:text-white")}>Movies</Link>
          {session && <Link href="/reservations" aria-label="My bookings" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-white hover:bg-white/10 hover:text-white sm:h-10 sm:px-4 sm:text-sm")}><Ticket className="size-4" /><span className="hidden sm:inline">My bookings</span></Link>}
          {session?.user.role === "ADMIN" && <Link href="/admin" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-white hover:bg-white/10 hover:text-white sm:h-10 sm:px-4 sm:text-sm")}>Admin</Link>}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {session ? (
            <>
              <span className="hidden font-mono text-xs text-white/70 sm:inline">{session.user.username}</span>
              <Button variant="ghost" size="icon" aria-label="Log out" className="text-white hover:bg-white/10 sm:h-8 sm:w-auto sm:px-3" onClick={() => { logout(); router.push("/login"); }}><LogOut className="size-4" /><span className="hidden sm:inline">Logout</span></Button>
            </>
          ) : (
            <Link href="/login" className={buttonVariants({ size: "sm" })}>Sign in</Link>
          )}
        </div>
      </div>
    </header>
  );
}

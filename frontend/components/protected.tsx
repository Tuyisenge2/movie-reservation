"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Skeleton } from "@/components/ui/skeleton";

export function Protected({ children }: { children: React.ReactNode }) {
  const { session, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (ready && !session) router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
  }, [ready, session, router, pathname]);
  if (!ready || !session) return <div className="mx-auto max-w-5xl p-6"><Skeleton className="h-64 w-full" /></div>;
  return children;
}

export function AdminProtected({ children }: { children: React.ReactNode }) {
  const { session, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && (!session || session.user.role !== "ADMIN")) {
      router.replace(session ? "/movies" : "/login");
    }
  }, [ready, session, router]);

  if (!ready || !session || session.user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return children;
}

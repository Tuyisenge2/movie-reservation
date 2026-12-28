import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="cinema">
      <AppHeader translucent />
      <main className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <p className="font-mono text-sm text-accent">404</p>
        <h1 className="mt-3 text-5xl font-black tracking-[-0.05em] sm:text-7xl">This reel is missing.</h1>
        <p className="mt-4 text-ink/70">The page may have moved, or the link is wrong.</p>
        <Link href="/movies" className={`${buttonVariants({ size: "lg" })} mt-8`}>See what’s on</Link>
      </main>
    </div>
  );
}

import { AuthForm } from "@/components/auth-form";

export function AuthShell({ mode }: { mode: "login" | "register" }) {
  const login = mode === "login";
  return (
    <main className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2">
      <section className="relative hidden lg:block">
        <div aria-hidden className="absolute -left-40 -top-40 size-[36rem] rounded-full bg-[radial-gradient(circle,var(--warm),transparent_65%)] opacity-15" />
        <p className="relative max-w-xl text-balance text-7xl font-black leading-[0.95] tracking-[-0.05em]">The best seat is the one you chose.</p>
        <p className="relative mt-6 max-w-md text-lg leading-8 text-ink/70">See which seats are free, pick yours, and keep every booking in one place.</p>
      </section>
      <section className="panel mx-auto w-full max-w-md p-6 sm:p-9">
        <h1 className="text-4xl font-black tracking-[-0.04em]">{login ? "Welcome back" : "Create your account"}</h1>
        <p className="mb-8 mt-3 text-sm leading-6 text-ink/70">{login ? "Sign in to see your bookings and reserve faster." : "Reserve seats and manage your bookings."}</p>
        <AuthForm mode={mode} />
      </section>
    </main>
  );
}

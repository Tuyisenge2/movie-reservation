"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/error-message";
import { safeReturnTo } from "@/lib/return-to";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [loading, setLoading] = useState(false); const [error, setError] = useState(""); const { setSession } = useAuth(); const router = useRouter(); const search = useSearchParams();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError(""); const data = new FormData(event.currentTarget);
    try {
      const result = mode === "login" ? await api.login(String(data.get("username")), String(data.get("password"))) : await api.register({ fullName: String(data.get("fullName")), username: String(data.get("username")), email: String(data.get("email")), password: String(data.get("password")) });
      setSession(result); router.replace(safeReturnTo(search.get("returnTo")));
    } catch (cause) { setError(errorMessage(cause, mode === "login" ? "sign you in" : "create your account")); } finally { setLoading(false); }
  }
  return <form onSubmit={submit} className="space-y-5">
    {error && <Alert>{error}</Alert>}
    {mode === "register" && <div className="space-y-2"><Label htmlFor="fullName">Full name</Label><Input id="fullName" name="fullName" autoComplete="name" required /></div>}
    <div className="space-y-2"><Label htmlFor="username">Username</Label><Input id="username" name="username" autoComplete="username" required minLength={3} /></div>
    {mode === "register" && <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" required /></div>}
    <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={6} /></div>
    <Button className="w-full" size="lg" disabled={loading}>{loading ? <LoaderCircle className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}{mode === "login" ? "Sign in" : "Create account"}</Button>
    <p className="text-center text-sm text-ink/55">{mode === "login" ? "New to FRAME?" : "Already registered?"} <Link className="font-semibold text-ink underline hover:text-[var(--accent)]" href={mode === "login" ? "/register" : "/login"}>{mode === "login" ? "Create an account" : "Sign in"}</Link></p>
  </form>;
}

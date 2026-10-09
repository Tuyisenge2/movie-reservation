"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { AuthResponse } from "@/types";

interface AuthContextValue {
  session: AuthResponse | null;
  ready: boolean;
  setSession: (session: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const STORAGE_KEY = "frame.auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = useState<AuthResponse | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) setSessionState(JSON.parse(saved) as AuthResponse);
    } finally {
      setReady(true);
    }
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    ready,
    setSession(next) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSessionState(next);
    },
    logout() {
      sessionStorage.removeItem(STORAGE_KEY);
      setSessionState(null);
    },
  }), [session, ready]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}

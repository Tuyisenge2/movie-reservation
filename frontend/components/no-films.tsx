"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COPY = {
  empty: { title: "No films on screen right now", text: "The next programme is on its way. Check back soon." },
  offline: { title: "No films to show right now", text: "We can’t reach the box office at the moment. Give it a minute, then try again." },
};

const SEATS = 9;

/** A dark, empty cinema: shown when there are no films, or when the film list cannot be loaded. */
export function NoFilms({ reason, onRetry }: { reason: keyof typeof COPY; onRetry: () => Promise<unknown> }) {
  const [checking, setChecking] = useState(false);
  const { title, text } = COPY[reason];

  function retry() {
    setChecking(true);
    void onRetry().finally(() => setChecking(false));
  }

  return (
    <div className="panel rise relative isolate overflow-hidden px-5 pt-10 text-center sm:pt-14">
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-full w-[44rem] max-w-full -translate-x-1/2 bg-[radial-gradient(50%_60%_at_50%_30%,var(--warm),transparent)] opacity-20" />
      <div className="mx-auto flex min-h-64 max-w-2xl flex-col items-center justify-center rounded-md bg-gradient-to-b from-[#fff6e6] via-[#ffdcae] to-[#c98d55] px-6 py-10 text-[#1d120b] shadow-[0_0_90px_-10px_var(--warm)] sm:min-h-72 sm:px-12">
        <div role="status">
          <h3 className="text-balance text-3xl font-black leading-none tracking-[-0.04em] sm:text-5xl">{title}</h3>
          <p className="mx-auto mt-4 max-w-md text-balance leading-7 text-[#1d120b]/85">{text}</p>
        </div>
        <Button size="lg" className="mt-7 bg-[#1d120b] text-[#fff6e6] hover:bg-black hover:text-white focus-visible:ring-offset-[#ffdcae]" onClick={retry} disabled={checking}>
          <RefreshCw className={cn("size-4", checking && "animate-spin")} />{checking ? "Checking…" : "Try again"}
        </Button>
      </div>
      <div aria-hidden className="mx-auto mt-12 flex max-w-3xl justify-center gap-2 sm:gap-3">
        {Array.from({ length: SEATS }, (_, index) => (
          <span key={index} className="h-14 flex-1 rounded-t-2xl border-t border-warm/40 bg-gradient-to-b from-[#6b3a2a] to-[#1d120e] sm:h-20" />
        ))}
      </div>
    </div>
  );
}

import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-md border border-ink/20 bg-surface px-3 text-sm outline-none placeholder:text-ink/40 focus:border-ink focus:ring-2 focus:ring-[var(--accent)] disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

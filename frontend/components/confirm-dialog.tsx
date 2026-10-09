"use client";

import { useEffect, useRef, type RefObject } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  busy = false,
  onConfirm,
  onClose, returnFocusRef,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  returnFocusRef?: RefObject<HTMLButtonElement | null>;
}) {
  const dialogRef = useRef<HTMLElement>(null);
  const safeActionRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const returnFocusTarget = returnFocusRef?.current;
    const focusFrame = requestAnimationFrame(() => safeActionRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); return; }
      if (event.key !== "Tab") return;
      const elements = dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])");
      if (!elements?.length) return;
      const first = elements[0]; const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { cancelAnimationFrame(focusFrame); document.removeEventListener("keydown", onKeyDown); returnFocusTarget?.focus(); };
  }, [open, onClose, returnFocusRef]);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" role="presentation" onMouseDown={onClose}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="cancel-title" aria-describedby="cancel-description" className="w-full max-w-md rounded-lg border border-white/20 bg-white p-6 text-black shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4"><div><p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent)]">Confirm action</p><h2 id="cancel-title" className="mt-2 text-2xl font-black">{title}</h2></div><Button variant="ghost" size="icon" aria-label="Close dialog" onClick={onClose} disabled={busy}><X className="size-5" /></Button></div>
        <p id="cancel-description" className="mt-4 leading-6 text-black/60">{description}</p>
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button ref={safeActionRef} variant="outline" onClick={onClose} disabled={busy}>Keep booking</Button><Button variant="destructive" onClick={onConfirm} disabled={busy}>{busy ? "Cancelling…" : confirmLabel}</Button></div>
      </section>
    </div>
  );
}

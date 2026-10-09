export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="border-b border-black/15 bg-white"><div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14"><p className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{eyebrow}</p><h1 className="max-w-4xl text-4xl font-black tracking-[-0.05em] sm:text-6xl">{title}</h1><p className="mt-4 max-w-2xl text-base leading-7 text-black/60">{description}</p></div></div>;
}

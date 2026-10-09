import Link from "next/link";
import { ArrowUpRight, Clock3, Star } from "lucide-react";
import type { Movie } from "@/types";
import { Badge } from "@/components/ui/badge";

export function MovieCard({ movie, index }: { movie: Movie; index: number }) {
  return <article className="group grid min-h-80 grid-rows-[1fr_auto] overflow-hidden rounded-lg border border-black/15 bg-white">
    <div className="relative flex min-h-52 items-end overflow-hidden bg-black p-5 text-white">
      {movie.posterUrl && <div aria-hidden className="absolute inset-0 bg-cover bg-center opacity-45 grayscale transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: `url(${movie.posterUrl})` }} />}
      <span className="absolute right-3 top-3 font-mono text-xs text-white/55">{String(index + 1).padStart(2, "0")}</span>
      <div className="relative"><p className="mb-2 font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--accent)]">Now scheduling</p><h2 className="text-3xl font-black leading-none tracking-[-0.04em]">{movie.title}</h2></div>
    </div>
    <div className="p-5"><div className="mb-4 flex flex-wrap items-center gap-2">{movie.genre && <Badge>{movie.genre}</Badge>}{movie.durationMinutes && <span className="flex items-center gap-1 text-xs text-black/55"><Clock3 className="size-3.5" />{movie.durationMinutes} min</span>}{movie.rating != null && <span className="flex items-center gap-1 text-xs text-black/55"><Star className="size-3.5" />{movie.rating}</span>}</div>
      <p className="line-clamp-2 min-h-10 text-sm leading-5 text-black/60">{movie.description || "Showtimes and seat availability are ready to view."}</p>
      <Link href={`/movies/${movie.id}`} className="mt-5 flex items-center justify-between border-t border-black/15 pt-4 text-sm font-bold hover:text-[var(--accent)]">View showtimes <ArrowUpRight className="size-4" /></Link></div>
  </article>;
}

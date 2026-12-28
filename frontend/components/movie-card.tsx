"use client";

import type { PointerEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock3, Star } from "lucide-react";
import { Poster } from "@/components/poster";
import type { Movie } from "@/types";

const MAX_TILT = 7;

function tilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  event.currentTarget.style.setProperty("--ry", `${x * 2 * MAX_TILT}deg`);
  event.currentTarget.style.setProperty("--rx", `${-y * 2 * MAX_TILT}deg`);
}

function settle(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty("--rx");
  event.currentTarget.style.removeProperty("--ry");
}

export function MovieCard({ movie, index }: { movie: Movie; index: number }) {
  return (
    <article className="rise" style={{ "--i": Math.min(index, 8) } as React.CSSProperties}>
      <Link
        href={`/movies/${movie.id}`}
        onPointerMove={tilt}
        onPointerLeave={settle}
        className="tilt group relative block aspect-[2/3] overflow-hidden rounded-2xl bg-surface shadow-[0_30px_60px_-30px_#000] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <Poster movie={movie} className="absolute inset-0 transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 via-35% to-transparent to-75%" />
        <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-accent text-accent-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <ArrowUpRight className="size-4" />
        </span>
        <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
          <h3 className="line-clamp-3 hyphens-auto break-words text-lg font-black leading-[1.05] tracking-[-0.03em] sm:text-2xl">{movie.title}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/80">
            {movie.genre && <span>{movie.genre}</span>}
            {movie.durationMinutes && <span className="flex items-center gap-1"><Clock3 className="size-3.5" />{movie.durationMinutes} min</span>}
            {movie.rating != null && <span className="flex items-center gap-1"><Star className="size-3.5" /><span className="sr-only">Rated </span>{movie.rating}</span>}
          </div>
        </div>
      </Link>
    </article>
  );
}

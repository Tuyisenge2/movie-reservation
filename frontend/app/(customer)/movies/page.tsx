"use client";

import { useCallback, useEffect, useState } from "react";
import { MovieCard } from "@/components/movie-card";
import { NoFilms } from "@/components/no-films";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { Movie } from "@/types";

const GRID = "grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4";

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => api.movies()
    .then((result) => { setMovies(result); setFailed(false); })
    .catch(() => setFailed(true))
    .finally(() => setLoading(false)), []);

  useEffect(() => { void load(); }, [load]);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
      <h1 className="max-w-4xl text-balance text-5xl font-black leading-[0.95] tracking-[-0.05em] sm:text-7xl">Pick the story. We’ll hold the seat.</h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-ink/70">Choose a film, then a showtime, then the exact seats you want.</p>

      <section className="mt-12" aria-busy={loading} aria-labelledby="now-showing">
        <div className="mb-6 flex items-baseline gap-3">
          <h2 id="now-showing" className="text-2xl font-bold tracking-tight">Now showing</h2>
          {!loading && !failed && movies.length > 0 && <span className="text-sm text-ink/60">{movies.length} {movies.length === 1 ? "film" : "films"}</span>}
        </div>
        {failed ? (
          <NoFilms reason="offline" onRetry={load} />
        ) : loading ? (
          <div className={GRID}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-[2/3] rounded-2xl" />)}</div>
        ) : movies.length === 0 ? (
          <NoFilms reason="empty" onRetry={load} />
        ) : (
          <div className={GRID}>{movies.map((movie, i) => <MovieCard key={movie.id} movie={movie} index={i} />)}</div>
        )}
      </section>
    </main>
  );
}

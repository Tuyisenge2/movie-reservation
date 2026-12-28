"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { MovieCard } from "@/components/movie-card";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/error-message";
import type { Movie } from "@/types";

const GRID = "grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4";

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => api.movies()
    .then((result) => { setMovies(result); setError(""); })
    .catch((cause) => setError(errorMessage(cause, "load the films")))
    .finally(() => setLoading(false)), []);

  useEffect(() => { void load(); }, [load]);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
      <h1 className="max-w-4xl text-balance text-5xl font-black leading-[0.95] tracking-[-0.05em] sm:text-7xl">Pick the story. We’ll hold the seat.</h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-ink/70">Choose a film, then a showtime, then the exact seats you want.</p>

      <section className="mt-12" aria-busy={loading} aria-labelledby="now-showing">
        <div className="mb-6 flex items-baseline gap-3">
          <h2 id="now-showing" className="text-2xl font-bold tracking-tight">Now showing</h2>
          {!loading && !error && <span className="text-sm text-ink/60">{movies.length} {movies.length === 1 ? "film" : "films"}</span>}
        </div>
        {error ? (
          <Alert className="flex flex-wrap items-center justify-between gap-3"><span>{error}</span><Button size="sm" variant="outline" onClick={load}><RefreshCw className="size-4" /> Try again</Button></Alert>
        ) : loading ? (
          <div className={GRID}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-[2/3] rounded-2xl" />)}</div>
        ) : movies.length === 0 ? (
          <div className="panel p-12 text-center"><h3 className="text-xl font-bold">Nothing is playing right now</h3><p className="mt-2 text-sm text-ink/70">Check back soon for the next programme.</p><Button className="mt-5" variant="outline" onClick={load}><RefreshCw className="size-4" /> Check again</Button></div>
        ) : (
          <div className={GRID}>{movies.map((movie, i) => <MovieCard key={movie.id} movie={movie} index={i} />)}</div>
        )}
      </section>
    </main>
  );
}

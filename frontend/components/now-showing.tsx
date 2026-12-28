"use client";

import { useCallback, useEffect, useState } from "react";
import { MovieCard } from "@/components/movie-card";
import { NoFilms } from "@/components/no-films";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { Movie } from "@/types";

const LIMIT = 8;

/** Real films for the landing page. */
export function NowShowing() {
  const [movies, setMovies] = useState<Movie[]>();
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => api.movies()
    .then((result) => { setMovies(result.slice(0, LIMIT)); setFailed(false); })
    .catch(() => setFailed(true)), []);

  useEffect(() => { void load(); }, [load]);

  if (failed) return <NoFilms reason="offline" onRetry={load} />;
  if (movies?.length === 0) return <NoFilms reason="empty" onRetry={load} />;

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4" aria-busy={!movies}>
      {movies
        ? movies.map((movie, index) => <MovieCard key={movie.id} movie={movie} index={index} />)
        : [0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-[2/3] rounded-2xl" />)}
    </div>
  );
}

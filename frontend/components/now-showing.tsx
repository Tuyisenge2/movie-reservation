"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MovieCard } from "@/components/movie-card";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { Movie } from "@/types";

const LIMIT = 8;

/** Real films for the landing page. Without any, visitors still get a way to the full list. */
export function NowShowing() {
  const [movies, setMovies] = useState<Movie[]>();

  useEffect(() => {
    api.movies().then((result) => setMovies(result.slice(0, LIMIT))).catch(() => setMovies([]));
  }, []);

  if (movies?.length === 0) {
    return <div className="panel p-10 text-center"><p className="text-lg text-ink/80">The film list has its own page.</p><Link href="/movies" className={`${buttonVariants({ size: "lg" })} mt-5`}>Go to films <ArrowRight className="size-4" /></Link></div>;
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4" aria-busy={!movies}>
      {movies
        ? movies.map((movie, index) => <MovieCard key={movie.id} movie={movie} index={index} />)
        : [0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-[2/3] rounded-2xl" />)}
    </div>
  );
}

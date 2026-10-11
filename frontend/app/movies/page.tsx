"use client";
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { MovieCard } from "@/components/movie-card";
import { PageIntro } from "@/components/page-intro";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/error-message";
import type { Movie } from "@/types";

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const load = async () => {
    try { const result = await api.movies(); setMovies(result); setError(""); }
    catch (cause) { setError(errorMessage(cause, "load the films")); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);
  return <main><PageIntro eyebrow="Programme  /  Today" title="Pick the story. We’ll hold the seat." description="Browse the current programme, choose a showtime, then reserve the exact seats you want." />
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12" aria-busy={loading}><div className="mb-6 flex items-end justify-between border-b border-black/20 pb-3"><h2 className="text-xl font-bold">Now showing</h2><span className="font-mono text-xs text-black/50">{movies.length} TITLES</span></div>
      {error && <Alert className="mb-6 flex items-center justify-between"><span>{error}</span><Button size="sm" variant="outline" onClick={load}><RefreshCw className="size-4" /> Try again</Button></Alert>}
      {!error && (loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0,1,2].map(i => <Skeleton key={i} className="h-80" />)}</div> : movies.length === 0 ? <div className="border border-dashed border-black/30 bg-white p-12 text-center"><h3 className="text-xl font-bold">Nothing is playing right now</h3><p className="mt-2 text-sm text-black/55">Check back soon for the next programme.</p><Button className="mt-5" variant="outline" onClick={load}><RefreshCw className="size-4" /> Check again</Button></div> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{movies.map((movie, i) => <MovieCard key={movie.id} movie={movie} index={i} />)}</div>)}
    </section></main>;
}

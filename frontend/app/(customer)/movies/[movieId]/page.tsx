"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Clock3, Star } from "lucide-react";
import { Poster } from "@/components/poster";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { cinemaTimeZoneLabel, formatCinemaDay, formatCinemaTime } from "@/lib/date";
import { errorMessage } from "@/lib/error-message";
import type { Movie, Showtime } from "@/types";

const loadingView = <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6"><Skeleton className="h-[34rem] rounded-2xl" /></main>;

function MovieDetailPageContent() {
  const { movieId } = useParams<{ movieId: string }>();
  const id = Number(movieId);
  const [movie, setMovie] = useState<Movie>();
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.movie(id), api.showtimesForMovie(id)])
      .then(([nextMovie, nextShowtimes]) => {
        setMovie(nextMovie);
        setShowtimes([...nextShowtimes].sort((a, b) => a.startTime.localeCompare(b.startTime)));
        setError("");
      })
      .catch((cause) => setError(errorMessage(cause, "load this film")));
  }, [id]);

  if (error) return <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6"><Alert>{error}</Alert><Link href="/movies" className={`${buttonVariants({ variant: "outline" })} mt-5`}>Browse films</Link></main>;
  if (!movie) return loadingView;

  const days = Array.from(Map.groupBy(showtimes, (showtime) => formatCinemaDay(showtime.startTime)));

  return (
    <main className="pb-20">
      <div className="relative isolate overflow-hidden">
        <div aria-hidden className="absolute inset-0 -z-10">
          <Poster movie={movie} className="scale-110 opacity-45 blur-2xl" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/60 to-background" />
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6">
          <Link href="/movies" className="inline-flex items-center gap-2 py-2 text-sm text-ink/80 hover:text-ink"><ArrowLeft className="size-4" /> All films</Link>
          <div className="mt-6 grid items-end gap-8 sm:grid-cols-[14rem_1fr] lg:grid-cols-[21rem_1fr] lg:gap-14">
            <div className="rise aspect-[2/3] w-44 overflow-hidden rounded-2xl shadow-[0_40px_80px_-30px_#000] sm:w-auto"><Poster movie={movie} /></div>
            <div className="rise" style={{ "--i": 1 } as React.CSSProperties}>
              <h1 className="text-balance text-5xl font-black leading-[0.95] tracking-[-0.05em] sm:text-6xl lg:text-8xl">{movie.title}</h1>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/80">
                {movie.genre && <span>{movie.genre}</span>}
                {movie.durationMinutes && <span className="flex items-center gap-1.5"><Clock3 className="size-4" />{movie.durationMinutes} min</span>}
                {movie.rating != null && <span className="flex items-center gap-1.5"><Star className="size-4" /><span className="sr-only">Rated </span>{movie.rating}</span>}
              </div>
              {movie.description && <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/80">{movie.description}</p>}
            </div>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6" aria-labelledby="showtimes">
        <div className="mb-8 flex flex-wrap items-baseline gap-x-3"><h2 id="showtimes" className="text-3xl font-black tracking-tight">Choose a showtime</h2><span className="text-sm text-ink/60">{cinemaTimeZoneLabel}</span></div>
        {days.length === 0 ? (
          <div className="panel p-10 text-center"><h3 className="text-xl font-bold">No upcoming showtimes</h3><p className="mt-2 text-sm text-ink/70">Choose another film or check back later.</p><Link href="/movies" className={`${buttonVariants()} mt-5`}>Browse films</Link></div>
        ) : (
          <div className="space-y-8">
            {days.map(([day, items]) => (
              <div key={day} className="grid gap-3 border-t border-ink/12 pt-5 sm:grid-cols-[14rem_1fr]">
                <h3 className="font-bold">{day}</h3>
                <ul className="flex flex-wrap gap-3">
                  {items.map((showtime) => (
                    <li key={showtime.id}>
                      <Link href={`/showtimes/${showtime.id}/seats`} className="block rounded-xl border border-ink/20 bg-surface px-6 py-4 transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                        <span className="block font-mono text-2xl font-bold">{formatCinemaTime(showtime.startTime)}</span>
                        <span className="mt-1 block text-xs opacity-75">Ends {formatCinemaTime(showtime.endTime)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function MovieDetailPage() {
  return <Suspense fallback={loadingView}><MovieDetailPageContent /></Suspense>;
}

"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/error-message";
import { cn } from "@/lib/utils";
import { formatCinemaDateTime } from "@/lib/date";
import type { Movie, Showtime } from "@/types";

function when(value: string) { return formatCinemaDateTime(value); }
function MovieDetailPageContent() {
  const { movieId } = useParams<{ movieId: string }>();
  const id = Number(movieId);
  const [movie, setMovie] = useState<Movie>();
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { Promise.all([api.movie(id), api.showtimesForMovie(id)]).then(([m,s]) => { setMovie(m); setShowtimes(s); }).catch(cause => setError(errorMessage(cause, "load this film"))); }, [id]);
  if (error) return <main className="mx-auto max-w-5xl p-6"><Alert>{error}</Alert></main>;
  if (!movie) return <main className="mx-auto max-w-7xl p-6"><Skeleton className="h-[34rem]" /></main>;
  return <main><div className="bg-black text-white"><div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[.8fr_1.5fr] lg:py-16"><div className="relative aspect-[3/4] max-h-[32rem] overflow-hidden border border-white/20 bg-white/5">{movie.posterUrl && <div className="absolute inset-0 bg-cover bg-center grayscale" style={{ backgroundImage: `url(${movie.posterUrl})` }} />}<div className="absolute inset-0 bg-black/45" /><div className="relative flex h-full items-end p-6"><span className="font-mono text-6xl font-black text-white/10">{movie.id.toString().padStart(2,"0")}</span></div></div><div className="flex flex-col justify-end"><Link href="/movies" className="mb-auto flex items-center gap-2 text-sm text-white/60 hover:text-white"><ArrowLeft className="size-4" /> Programme</Link><Badge className="w-fit border-white/30">{movie.genre || "Feature"}</Badge><h1 className="mt-5 text-5xl font-black tracking-[-0.06em] sm:text-7xl">{movie.title}</h1><div className="mt-5 flex gap-5 font-mono text-xs text-white/55">{movie.durationMinutes && <span className="flex gap-1"><Clock3 className="size-4" />{movie.durationMinutes} MIN</span>}{movie.rating != null && <span>RATING {movie.rating}</span>}</div><p className="mt-8 max-w-2xl text-base leading-7 text-white/65">{movie.description || "Select a showtime to inspect live seat availability."}</p></div></div></div>
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6"><div className="mb-6 flex items-end justify-between border-b border-black/20 pb-3"><h2 className="text-2xl font-bold">Choose a showtime</h2><span className="font-mono text-xs">{showtimes.length} SLOTS</span></div>{showtimes.length === 0 ? <div className="border border-dashed border-black/30 bg-white p-10 text-center"><h3 className="text-xl font-bold">No upcoming showtimes</h3><p className="mt-2 text-sm text-black/55">Choose another film or check back later.</p><Link href="/movies" className={`${buttonVariants()} mt-5`}>Browse films</Link></div> : <div className="grid gap-3">{showtimes.map(s => <Link key={s.id} href={`/showtimes/${s.id}/seats`} className="group flex items-center justify-between rounded-lg border border-black/15 bg-white p-5 hover:border-black"><div><p className="font-mono text-lg font-bold">{when(s.startTime)}</p><p className="mt-1 text-xs text-black/50">Ends {when(s.endTime)} · Showtime #{s.id}</p></div><span className={cn(buttonVariants(), "group-hover:bg-black")}>Select seats <ArrowRight className="size-4" /></span></Link>)}</div>}</section>
  </main>;
}

export default function MovieDetailPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-7xl p-6"><Skeleton className="h-[34rem]" /></main>}>
      <MovieDetailPageContent />
    </Suspense>
  );
}

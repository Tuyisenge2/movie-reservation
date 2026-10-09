"use client";
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Protected } from "@/components/protected";
import { SeatMap } from "@/components/seat-map";
import { useAuth } from "@/components/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api-client";
import { cinemaTimeZoneLabel, formatCinemaDateTime } from "@/lib/date";
import type { MovieSeat, Showtime } from "@/types";

function SeatsPageContent() {
  const { showtimeId } = useParams<{ showtimeId: string }>();
  const id = Number(showtimeId);
  const { session } = useAuth(); const router = useRouter(); const [showtime, setShowtime] = useState<Showtime>(); const [seats, setSeats] = useState<MovieSeat[]>([]); const [selected, setSelected] = useState<number[]>([]); const [loading, setLoading] = useState(true); const [submitting, setSubmitting] = useState(false); const [error, setError] = useState("");
  const load = async () => { try { const [s, ms] = await Promise.all([api.showtime(id), api.seats(id)]); setShowtime(s); setSeats(ms); setSelected(old => old.filter(seatId => ms.some(x => x.seat.id === seatId && x.status === "AVAILABLE"))); setError(""); } catch (e) { setError(e instanceof Error ? e.message : "Could not load seats"); } finally { setLoading(false); } };
  useEffect(() => { void load(); }, [id]);
  const chosen = useMemo(() => seats.filter(x => selected.includes(x.seat.id)), [seats, selected]); const total = chosen.reduce((sum,x) => sum + x.seat.seatType.price, 0);
  async function reserve() { if (!session || !selected.length) return; setSubmitting(true); setError(""); try { const booking = await api.reserve(session.token, id, selected); sessionStorage.setItem(`frame.booking.${booking.bookingId}`, JSON.stringify(booking)); router.push(`/checkout/${booking.bookingId}`); } catch (e) { if (e instanceof ApiError && e.status === 409) { setError("Those seats changed while you were deciding. We refreshed the room—please check your selection."); load(); } else setError(e instanceof Error ? e.message : "Could not reserve these seats"); } finally { setSubmitting(false); } }
  return <Protected><main>{loading ? <div className="mx-auto max-w-7xl p-6"><Skeleton className="h-[36rem]" /></div> : <><div className="border-b bg-white"><div className="mx-auto max-w-7xl px-4 py-7 sm:px-6"><Link href={showtime ? `/movies/${showtime.movie.id}` : "/movies"} className="mb-4 flex items-center gap-2 text-xs font-bold text-black/55 hover:text-black"><ArrowLeft className="size-4" /> Back to showtimes</Link><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--accent)]">Step 3 / Seats</p><h1 className="mt-2 text-3xl font-black tracking-tight">{showtime?.movie.title || "Choose your seats"}</h1></div>{showtime && <p className="font-mono text-sm">{formatCinemaDateTime(showtime.startTime)} · {cinemaTimeZoneLabel}</p>}</div></div></div>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_21rem]"> <div>{error && <Alert className="mb-4 flex items-start justify-between gap-4"><span>{error}</span><Button size="sm" variant="outline" onClick={load}><RefreshCw className="size-4" />Refresh</Button></Alert>}<SeatMap seats={seats} selected={selected} onToggle={seat => setSelected(current => current.includes(seat.seat.id) ? current.filter(x => x !== seat.seat.id) : [...current, seat.seat.id])} /></div>
        <aside className="h-fit rounded-lg border border-black/15 bg-white p-5 lg:sticky lg:top-5"><p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent)]">Your booking</p><h2 className="mt-2 text-2xl font-black">Seat check</h2><div className="my-5 border-y border-black/15 py-4"><div className="flex justify-between text-sm"><span className="text-black/55">Selected</span><strong>{chosen.length ? chosen.map(x => x.seat.seatNumber).join(", ") : "None"}</strong></div>{chosen.map(x => <div key={x.id} className="mt-3 flex justify-between font-mono text-xs"><span>{x.seat.seatNumber} · {x.seat.seatType.name}</span><span>${x.seat.seatType.price.toFixed(2)}</span></div>)}</div><div className="mb-5 flex items-end justify-between"><span className="font-bold">Total</span><strong className="font-mono text-2xl">${total.toFixed(2)}</strong></div><Button size="lg" className="w-full" disabled={!selected.length || submitting} onClick={reserve}>{submitting && <LoaderCircle className="size-4 animate-spin" />}{submitting ? "Holding seats…" : `Reserve ${selected.length || ""} seat${selected.length === 1 ? "" : "s"}`}</Button><p className="mt-3 text-xs leading-5 text-black/50">Availability is checked again when you reserve. A conflict will return you to the refreshed room.</p></aside>
      </div></>}</main></Protected>;
}

export default function SeatsPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-7xl p-6"><Skeleton className="h-[36rem]" /></main>}>
      <SeatsPageContent />
    </Suspense>
  );
}

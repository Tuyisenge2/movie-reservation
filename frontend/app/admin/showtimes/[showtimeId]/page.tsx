"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminProtected } from "@/components/protected";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/auth-provider";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/error-message";
import { formatCinemaDateTime } from "@/lib/date";
import type { AdminSeat, AdminShowtimeOverview } from "@/types";
import { Suspense, useEffect, useState } from "react";

function AdminSeatMap({ seats }: { seats: AdminSeat[] }) {
  const rows = Map.groupBy(
    [...seats].sort((a, b) => a.seatNumber.localeCompare(b.seatNumber, undefined, { numeric: true })),
    seat => seat.seatNumber.replace(/\d+$/, "") || "ROW",
  );

  return (
    <div className="overflow-x-auto rounded-lg bg-black px-4 py-8 text-white sm:px-8">
      <div className="mx-auto min-w-[38rem] max-w-3xl">
        <div className="mb-12"><div className="h-1 w-full bg-white" /><p className="mt-3 text-center font-mono text-[10px] tracking-[0.45em] text-white/55">SCREEN</p></div>
        <div className="space-y-3" aria-label="Read-only auditorium seat map">
          {Array.from(rows.entries()).map(([row, items]) => <div key={row} className="grid grid-cols-[2rem_1fr] items-center gap-3"><span className="font-mono text-xs text-white/55">{row}</span><div className="grid grid-cols-10 gap-2">{items.map(seat => <span key={seat.id} title={`${seat.seatNumber}: ${seat.status.toLowerCase()}`} className={`flex aspect-square items-center justify-center rounded-md border font-mono text-xs font-bold ${seat.status === "AVAILABLE" ? "border-white/65" : seat.status === "HELD" ? "hatch border-white/40 text-white/55" : "border-white/25 bg-white/10 text-white/30"}`}>{seat.status === "HELD" ? "H" : seat.status === "BOOKED" ? "×" : seat.seatNumber.replace(/^\D+/, "")}</span>)}</div></div>)}
        </div>
        <div className="mt-10 flex flex-wrap gap-5 border-t border-white/20 pt-5 font-mono text-[10px] uppercase tracking-wider"><span className="flex items-center gap-2"><i className="size-4 rounded border border-white" />Available</span><span className="flex items-center gap-2"><i className="hatch size-4 rounded border border-white/40" />Held</span><span className="flex items-center gap-2"><i className="flex size-4 items-center justify-center rounded border border-white/30 text-[10px]">×</i>Booked</span></div>
      </div>
    </div>
  );
}

function AdminShowtimeRoomPageContent() {
  const { session } = useAuth();
  const { showtimeId } = useParams<{ showtimeId: string }>();
  const [overview, setOverview] = useState<AdminShowtimeOverview>();
  const [error, setError] = useState("");
  const id = Number(showtimeId);

  useEffect(() => {
    if (!session || !id) return;
    void api.adminShowtimeOverview(session.token, id)
      .then(setOverview)
      .catch(cause => setError(errorMessage(cause, "load this showtime room")));
  }, [id, session]);

  return (
    <AdminProtected>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Link href="/admin/showtimes" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-black/60 hover:text-black"><ArrowLeft className="size-4" />Back to showtimes</Link>
        {error && <Alert className="mb-5">{error}</Alert>}
        {!overview && !error ? <Skeleton className="h-[34rem]" /> : overview && <>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">Showtime room</p><h1 className="mt-2 text-4xl font-black tracking-[-0.05em]">{overview.movieTitle}</h1><p className="mt-2 text-sm text-black/60">{formatCinemaDateTime(overview.startTime)} – {formatCinemaDateTime(overview.endTime)}</p></div><Badge>Read-only view</Badge></div>
          <div className="mb-6 grid gap-3 sm:grid-cols-4"><Card><CardContent className="p-4"><p className="font-mono text-[10px] uppercase tracking-wider text-black/50">Capacity</p><p className="mt-2 text-3xl font-black">{overview.totalSeats}</p></CardContent></Card><Card><CardContent className="p-4"><p className="font-mono text-[10px] uppercase tracking-wider text-black/50">Available</p><p className="mt-2 text-3xl font-black text-[var(--accent)]">{overview.availableSeats}</p></CardContent></Card><Card><CardContent className="p-4"><p className="font-mono text-[10px] uppercase tracking-wider text-black/50">Held</p><p className="mt-2 text-3xl font-black">{overview.heldSeats}</p></CardContent></Card><Card><CardContent className="p-4"><p className="font-mono text-[10px] uppercase tracking-wider text-black/50">Booked</p><p className="mt-2 text-3xl font-black">{overview.bookedSeats}</p></CardContent></Card></div>
          <Card className="mb-6"><CardHeader><CardTitle>Seat availability</CardTitle></CardHeader><CardContent><AdminSeatMap seats={overview.seats} /></CardContent></Card>
          <Card><CardHeader><CardTitle>Bookings for this showtime</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0">{overview.bookings.length === 0 ? <p className="p-5 text-sm text-black/60">No bookings for this showtime yet.</p> : <table className="w-full min-w-[44rem] text-left text-sm"><thead className="border-y border-black/10 bg-black/[.03] font-mono text-[10px] uppercase tracking-wider text-black/55"><tr><th className="px-5 py-3">Booking</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Seats</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Total</th></tr></thead><tbody>{overview.bookings.map(booking => <tr key={booking.bookingId} className="border-b border-black/10 last:border-0"><td className="px-5 py-4 font-mono">#{booking.bookingId}</td><td className="px-5 py-4"><p className="font-semibold">{booking.fullName || booking.username}</p><p className="text-xs text-black/50">{booking.username}</p></td><td className="px-5 py-4 font-mono">{booking.seats.map(seat => seat.seatNumber).join(", ")}</td><td className="px-5 py-4"><Badge>{booking.status}</Badge></td><td className="px-5 py-4 text-right font-mono">${booking.totalPrice.toFixed(2)}</td></tr>)}</tbody></table>}</CardContent></Card>
        </>}
      </main>
    </AdminProtected>
  );
}

export default function AdminShowtimeRoomPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-7xl p-6"><Skeleton className="h-[34rem]" /></main>}>
      <AdminShowtimeRoomPageContent />
    </Suspense>
  );
}

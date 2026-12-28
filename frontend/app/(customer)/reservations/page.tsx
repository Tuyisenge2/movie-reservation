"use client";
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Ticket, X } from "lucide-react";
import { Protected } from "@/components/protected";
import { useAuth } from "@/components/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { api } from "@/lib/api";
import { formatCinemaDateTime, parseCinemaDate } from "@/lib/date";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/lib/error-message";
import type { BookingResponse } from "@/types";

export default function ReservationsPage() {
  const { session } = useAuth();
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [showtimeStarts, setShowtimeStarts] = useState<Record<number, string>>({});
  const [now, setNow] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState<number>();
  const [pendingCancel, setPendingCancel] = useState<number>();
  const cancelTriggerRef = useRef<HTMLButtonElement>(null);
  const load = async () => { if (!session) return; try { const items = await api.bookingsForUser(session.token, session.user.id); const details = await Promise.all(items.map(item => api.bookingDetails(item.id, { authToken: session.token }))); const showtimes = await Promise.all(details.map(item => api.showtime(item.showtimeId))); setBookings(details); setShowtimeStarts(Object.fromEntries(showtimes.map(item => [item.id, item.startTime]))); setNow(Date.now()); setError(""); } catch (cause) { setError(errorMessage(cause, "load your bookings")); } finally { setLoading(false); } };
  useEffect(() => { void load(); }, [session]);
  async function cancel() { if (!session || !pendingCancel) return; setCancelling(pendingCancel); try { await api.cancel(session.token, pendingCancel); setPendingCancel(undefined); load(); } catch (cause) { setError(errorMessage(cause, "cancel this booking")); } finally { setCancelling(undefined); } }
  return (
    <Protected>
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
        <h1 className="text-5xl font-black tracking-[-0.05em] sm:text-7xl">My bookings</h1>
        <p className="mt-4 text-lg text-ink/70">Everything you have reserved, paid for or cancelled.</p>
        <section className="mt-10" aria-busy={loading}>
          {error && <Alert className="mb-5">{error}</Alert>}
          {loading ? (
            <div className="space-y-4"><Skeleton className="h-44 rounded-2xl" /><Skeleton className="h-44 rounded-2xl" /></div>
          ) : bookings.length === 0 && !error ? (
            <div className="panel p-12 text-center"><Ticket className="mx-auto size-8 text-ink/50" /><h2 className="mt-4 text-xl font-bold">No tickets yet</h2><p className="mt-2 text-sm text-ink/70">Choose a movie and your booking will appear here.</p><Link href="/movies" className={`${buttonVariants()} mt-5`}>Browse movies</Link></div>
          ) : (
            <ul className="space-y-4">
              {bookings.map((booking, index) => {
                const start = showtimeStarts[booking.showtimeId];
                const upcoming = Boolean(start && parseCinemaDate(start).getTime() > now);
                const cancelled = booking.status === "CANCELLED";
                return (
                  <li key={booking.bookingId} className="rise" style={{ "--i": Math.min(index, 8) } as React.CSSProperties}>
                    <article className={cn("panel flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6", (cancelled || !upcoming) && "bg-transparent shadow-none")}>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3"><h2 className="text-2xl font-black tracking-tight">{booking.movieTitle}</h2><Badge className={booking.status === "CONFIRMED" ? "border-accent text-accent" : ""}>{booking.status}</Badge></div>
                        {start && <p className="mt-2 font-mono text-sm">{formatCinemaDateTime(start)}</p>}
                        <p className="mt-2 text-sm text-ink/70">Seats {booking.reservedSeats.map((seat) => seat.seatNumber).join(", ")} · Booking #{booking.bookingId} · ${booking.totalPrice.toFixed(2)}</p>
                      </div>
                      {!cancelled && upcoming && <Button variant="outline" disabled={cancelling === booking.bookingId} onClick={(event) => { cancelTriggerRef.current = event.currentTarget; setPendingCancel(booking.bookingId); }}><X className="size-4" />Cancel</Button>}
                      {!cancelled && !upcoming && <p className="text-sm text-ink/70">Past showtime</p>}
                    </article>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <ConfirmDialog open={pendingCancel !== undefined} title="Cancel this reservation?" description="The cinema will release these seats for other customers. This action cannot be undone from this screen." confirmLabel="Cancel reservation" busy={cancelling !== undefined} onConfirm={cancel} onClose={() => setPendingCancel(undefined)} returnFocusRef={cancelTriggerRef} />
      </main>
    </Protected>
  );
}

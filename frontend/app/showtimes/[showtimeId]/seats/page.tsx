"use client";
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, RefreshCw } from "lucide-react";
import { SeatMap } from "@/components/seat-map";
import { useAuth } from "@/components/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api-client";
import { cinemaTimeZoneLabel, formatCinemaDateTime } from "@/lib/date";
import { saveGuestBookingAccess } from "@/lib/guest-booking-access";
import type { MovieSeat, Showtime } from "@/types";

function SeatsPageContent() {
  const { showtimeId } = useParams<{ showtimeId: string }>();
  const id = Number(showtimeId);
  const { session } = useAuth();
  const router = useRouter();

  const [showtime, setShowtime] = useState<Showtime>();
  const [seats, setSeats] = useState<MovieSeat[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [guestFullName, setGuestFullName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestEmailConfirmation, setGuestEmailConfirmation] = useState("");
  const [contactError, setContactError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [nextShowtime, nextSeats] = await Promise.all([
        api.showtime(id),
        api.seats(id),
      ]);

      setShowtime(nextShowtime);
      setSeats(nextSeats);
      setSelected((current) => current.filter((seatId) => nextSeats.some(
        (movieSeat) => movieSeat.seat.id === seatId && movieSeat.status === "AVAILABLE",
      )));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load seats");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [id]);

  const chosen = useMemo(
    () => seats.filter((movieSeat) => selected.includes(movieSeat.seat.id)),
    [seats, selected],
  );
  const total = chosen.reduce(
    (sum, movieSeat) => sum + movieSeat.seat.seatType.price,
    0,
  );
  const isGuestCheckout = !session;

  async function reserve() {
    if (!selected.length) {
      return;
    }

    if (isGuestCheckout) {
      if (!guestFullName.trim() || !guestEmail.trim() || !guestEmailConfirmation.trim()) {
        setContactError("Enter your full name and email address to reserve your seats.");
        return;
      }

      if (guestEmail.trim().toLowerCase() !== guestEmailConfirmation.trim().toLowerCase()) {
        setContactError("Your email addresses do not match. Please check them and try again.");
        return;
      }
    }

    setSubmitting(true);
    setError("");
    setContactError("");

    try {
      const booking = await api.reserve(
        session?.token,
        id,
        selected,
        isGuestCheckout
          ? { fullName: guestFullName.trim(), email: guestEmail.trim() }
          : undefined,
      );

      if (booking.guestAccessToken) {
        saveGuestBookingAccess(booking.bookingId, booking.guestAccessToken);
      }
      router.push(`/checkout/${booking.bookingId}`);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        setError("Those seats changed while you were deciding. We refreshed the room—please check your selection.");
        void load();
      } else {
        setError(cause instanceof Error ? cause.message : "Could not reserve these seats");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      {loading ? (
        <div className="mx-auto max-w-7xl p-6">
          <Skeleton className="h-[36rem]" />
        </div>
      ) : (
        <>
          <div className="border-b bg-white">
            <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
              <Link
                href={showtime ? `/movies/${showtime.movie.id}` : "/movies"}
                className="mb-4 flex items-center gap-2 text-xs font-bold text-black/55 hover:text-black"
              >
                <ArrowLeft className="size-4" />
                Back to showtimes
              </Link>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
                    Step 3 / Seats
                  </p>
                  <h1 className="mt-2 text-3xl font-black tracking-tight">
                    {showtime?.movie.title || "Choose your seats"}
                  </h1>
                </div>
                {showtime && (
                  <p className="font-mono text-sm">
                    {formatCinemaDateTime(showtime.startTime)} · {cinemaTimeZoneLabel}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_21rem]">
            <div>
              {error && (
                <Alert className="mb-4 flex items-start justify-between gap-4">
                  <span>{error}</span>
                  <Button size="sm" variant="outline" onClick={load}>
                    <RefreshCw className="size-4" />
                    Refresh
                  </Button>
                </Alert>
              )}
              <SeatMap
                seats={seats}
                selected={selected}
                onToggle={(movieSeat) => setSelected((current) => (
                  current.includes(movieSeat.seat.id)
                    ? current.filter((seatId) => seatId !== movieSeat.seat.id)
                    : [...current, movieSeat.seat.id]
                ))}
              />
            </div>

            <aside className="h-fit rounded-lg border border-black/15 bg-white p-5 lg:sticky lg:top-5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
                Your booking
              </p>
              <h2 className="mt-2 text-2xl font-black">Seat check</h2>

              <div className="my-5 border-y border-black/15 py-4">
                <div className="flex justify-between text-sm">
                  <span className="text-black/55">Selected</span>
                  <strong>{chosen.length ? chosen.map((seat) => seat.seat.seatNumber).join(", ") : "None"}</strong>
                </div>
                {chosen.map((movieSeat) => (
                  <div key={movieSeat.id} className="mt-3 flex justify-between font-mono text-xs">
                    <span>{movieSeat.seat.seatNumber} · {movieSeat.seat.seatType.name}</span>
                    <span>${movieSeat.seat.seatType.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="mb-5 flex items-end justify-between">
                <span className="font-bold">Total</span>
                <strong className="font-mono text-2xl">${total.toFixed(2)}</strong>
              </div>

              {isGuestCheckout && (
                <div className="mb-5 space-y-4">
                  <div>
                    <p className="text-sm font-bold">Booking contact</p>
                    <p className="mt-1 text-xs leading-5 text-black/50">
                      We use these details for your Stripe receipt and booking information.
                    </p>
                  </div>
                  <div>
                    <label htmlFor="guest-full-name" className="text-sm font-bold">
                      Full name
                    </label>
                    <Input
                      id="guest-full-name"
                      className="mt-2"
                      autoComplete="name"
                      value={guestFullName}
                      onChange={(event) => {
                        setGuestFullName(event.target.value);
                        setContactError("");
                      }}
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label htmlFor="guest-email" className="text-sm font-bold">
                      Email address
                    </label>
                    <Input
                      id="guest-email"
                      className="mt-2"
                      type="email"
                      autoComplete="email"
                      value={guestEmail}
                      onChange={(event) => {
                        setGuestEmail(event.target.value);
                        setContactError("");
                      }}
                      placeholder="you@example.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="guest-email-confirmation" className="text-sm font-bold">
                      Confirm email address
                    </label>
                    <Input
                      id="guest-email-confirmation"
                      className="mt-2"
                      type="email"
                      autoComplete="email"
                      value={guestEmailConfirmation}
                      onChange={(event) => {
                        setGuestEmailConfirmation(event.target.value);
                        setContactError("");
                      }}
                      placeholder="Enter your email again"
                    />
                  </div>
                  {contactError && (
                    <Alert className="border-red-600 bg-red-50 text-red-700">
                      {contactError}
                    </Alert>
                  )}
                </div>
              )}

              <Button
                size="lg"
                className="w-full"
                disabled={!selected.length || submitting}
                onClick={reserve}
              >
                {submitting && <LoaderCircle className="size-4 animate-spin" />}
                {submitting
                  ? "Holding seats…"
                  : `Reserve ${selected.length || ""} seat${selected.length === 1 ? "" : "s"}`}
              </Button>
              <p className="mt-3 text-xs leading-5 text-black/50">
                Availability is checked again when you reserve. A conflict will return you to the refreshed room.
              </p>
            </aside>
          </div>
        </>
      )}
    </main>
  );
}

export default function SeatsPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-7xl p-6"><Skeleton className="h-[36rem]" /></main>}>
      <SeatsPageContent />
    </Suspense>
  );
}

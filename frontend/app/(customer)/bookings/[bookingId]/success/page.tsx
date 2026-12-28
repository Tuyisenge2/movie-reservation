"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, CircleAlert, LoaderCircle, Ticket } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { SceneSlot } from "@/components/three/scene-slot";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/error-message";
import { bookingAccess } from "@/lib/guest-booking-access";
import type { BookingResponse, PaymentStatus } from "@/types";

const TicketScene = dynamic(() => import("@/components/three/ticket-scene"), { ssr: false });

const RETRYABLE_PAYMENT_STATES = new Set(["CANCELLED", "FAILED", "EXPIRED"]);

function SuccessPageContent() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const { session, ready } = useAuth();
  const id = Number(bookingId);
  const [booking, setBooking] = useState<BookingResponse>();
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>();
  const [error, setError] = useState("");
  const access = useMemo(
    () => bookingAccess(id, session?.token),
    [id, session?.token],
  );
  const hasBookingAccess = Boolean(access.authToken || access.guestAccessToken);

  useEffect(() => {
    if (!ready || !hasBookingAccess) {
      return;
    }

    let timer: number | undefined;
    let active = true;

    async function refreshPaymentState() {
      try {
        const [bookingResult, paymentResult] = await Promise.all([
          api.bookingDetails(id, access),
          api.paymentStatus(access, id),
        ]);

        if (!active) {
          return;
        }

        setBooking(bookingResult);
        setPaymentStatus(paymentResult);
        setError("");

        if (bookingResult.status === "PENDING" && !RETRYABLE_PAYMENT_STATES.has(paymentResult.paymentAttemptStatus ?? "")) {
          timer = window.setTimeout(refreshPaymentState, 3_000);
        }
      } catch (cause) {
        if (active) {
          setError(errorMessage(cause, "load this booking"));
        }
      }
    }

    void refreshPaymentState();

    return () => {
      active = false;
      if (timer) {
        window.clearTimeout(timer);
      }
    };
  }, [access, hasBookingAccess, id, ready]);

  const pending = booking?.status === "PENDING";
  const bookingCancelled = booking?.status === "CANCELLED";
  const confirmed = booking?.status === "CONFIRMED";
  const seatNumbers = booking?.reservedSeats.map((seat) => seat.seatNumber).join(", ") ?? "";
  const paymentNeedsRetry = RETRYABLE_PAYMENT_STATES.has(paymentStatus?.paymentAttemptStatus ?? "");
  const paymentIsProcessing = pending && !paymentNeedsRetry;

  const eyebrow = bookingCancelled
    ? "Booking cancelled"
    : paymentNeedsRetry
      ? "Payment needs attention"
      : paymentIsProcessing
        ? "Confirming payment"
        : "Booking confirmed";
  const heading = bookingCancelled
    ? "This booking was cancelled."
    : paymentNeedsRetry
      ? "Try payment again."
      : paymentIsProcessing
        ? "We’re confirming your payment."
        : "You’re on the list.";
  const description = bookingCancelled
    ? "These seats are available for other customers."
    : paymentNeedsRetry
      ? "Your payment did not complete. Your seats remain held while you try again."
      : paymentIsProcessing
        ? "This page refreshes automatically once your payment is confirmed."
        : "Keep this booking number handy. Your seats are confirmed.";

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {ready && !hasBookingAccess ? (
          <Alert>This booking is not available in this browser session. Sign in to access your account booking, or return to the browser where you made this guest booking.</Alert>
        ) : !booking && !error ? (
          <Skeleton className="h-96 rounded-2xl" />
        ) : error ? (
          <Alert>{error}</Alert>
        ) : (
          booking && (
            <>
              {confirmed && (
                <SceneSlot className="mb-6 h-64 sm:h-80">
                  {(scene) => <TicketScene {...scene} title={booking.movieTitle} seats={seatNumbers} bookingId={booking.bookingId} />}
                </SceneSlot>
              )}
              <div className="mb-6 flex size-12 items-center justify-center rounded-full bg-accent text-accent-ink">
                {paymentNeedsRetry ? <CircleAlert className="size-7" /> : paymentIsProcessing ? <LoaderCircle className="size-7 animate-spin" /> : <Check className="size-7" />}
              </div>
              <p className="font-bold text-accent" role="status">{eyebrow}</p>
              <h1 className="mt-2 text-balance text-5xl font-black tracking-[-0.05em] sm:text-6xl">{heading}</h1>
              <p className="mt-4 text-ink/70">{description}</p>

              <section className="ticket mt-8">
                <div className="flex h-20 items-center justify-between border-b-2 border-dashed border-background px-6 sm:px-8">
                  <span className="flex items-center gap-2 font-black">
                    <Ticket className="size-5 text-[var(--accent)]" />
                    Movie Reservation
                  </span>
                  <span className="font-mono text-sm">#{booking.bookingId}</span>
                </div>
                <div className="p-6 sm:p-8">
                <h2 className="text-4xl font-black tracking-[-0.04em]">{booking.movieTitle}</h2>
                <dl className="mt-7 grid gap-5 sm:grid-cols-3">
                  <div>
                    <dt className="text-sm text-ink/65">Seats</dt>
                    <dd className="mt-1 font-bold">
                      {seatNumbers}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-ink/65">Booking</dt>
                    <dd className="mt-1 font-bold">{booking.status}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-ink/65">Payment</dt>
                    <dd className="mt-1 font-bold">{paymentStatus?.paymentAttemptStatus ?? "Not started"}</dd>
                  </div>
                </dl>
                </div>
              </section>

              <div className="mt-6 flex flex-wrap gap-3">
                {pending && (
                  <Link href={`/checkout/${booking.bookingId}`} className={buttonVariants({ size: "lg" })}>
                    {paymentNeedsRetry ? "Try payment again" : "Return to payment"}
                  </Link>
                )}
                {session && (
                  <Link
                    href="/reservations"
                    className={buttonVariants({ size: "lg", variant: pending ? "outline" : "default" })}
                  >
                    View my bookings
                  </Link>
                )}
                <Link href="/movies" className={buttonVariants({ size: "lg", variant: "outline" })}>
                  Browse more films
                </Link>
              </div>
            </>
          )
        )}
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-3xl px-4 py-12 sm:px-6"><Skeleton className="h-96 rounded-2xl" /></main>}>
      <SuccessPageContent />
    </Suspense>
  );
}

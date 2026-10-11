"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, CircleAlert, LoaderCircle, Ticket } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { bookingAccess } from "@/lib/guest-booking-access";
import type { BookingResponse, PaymentStatus } from "@/types";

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
      if (ready) {
        setError("This booking is not available in this browser session. Sign in to access your account booking, or return to the browser where you made this guest booking.");
      }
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
          setError(cause instanceof Error ? cause.message : "Could not load booking");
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
      ? "Stripe could not complete the payment. Your seats remain held while you try again."
      : paymentIsProcessing
        ? "This page refreshes automatically once Stripe confirms the payment."
        : "Keep this booking number handy. Your seats are confirmed in the cinema system.";

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {!booking && !error ? (
          <Skeleton className="h-96" />
        ) : error ? (
          <Alert>{error}</Alert>
        ) : (
          booking && (
            <>
              <div className="mb-8 flex size-14 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                {paymentNeedsRetry ? <CircleAlert className="size-7" /> : paymentIsProcessing ? <LoaderCircle className="size-7 animate-spin" /> : <Check className="size-7" />}
              </div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
                {eyebrow}
              </p>
              <h1 className="mt-3 text-5xl font-black tracking-[-0.06em]">{heading}</h1>
              <p className="mt-4 text-black/55">{description}</p>

              <section className="mt-8 rounded-lg border border-black/20 bg-white p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-dashed border-black/30 pb-5">
                  <span className="flex items-center gap-2 font-black">
                    <Ticket className="size-5 text-[var(--accent)]" />
                    MOVIE RESERVATION
                  </span>
                  <span className="font-mono text-sm">#{booking.bookingId}</span>
                </div>
                <h2 className="mt-6 text-3xl font-black">{booking.movieTitle}</h2>
                <dl className="mt-7 grid gap-5 sm:grid-cols-3">
                  <div>
                    <dt className="font-mono text-[10px] uppercase text-black/45">Seats</dt>
                    <dd className="mt-1 font-bold">
                      {booking.reservedSeats.map((seat) => seat.seatNumber).join(", ")}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase text-black/45">Booking</dt>
                    <dd className="mt-1 font-bold">{booking.status}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase text-black/45">Payment</dt>
                    <dd className="mt-1 font-bold">{paymentStatus?.paymentAttemptStatus ?? "Not started"}</dd>
                  </div>
                </dl>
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
    <Suspense fallback={<main className="mx-auto max-w-3xl px-4 py-12 sm:px-6"><Skeleton className="h-96" /></main>}>
      <SuccessPageContent />
    </Suspense>
  );
}

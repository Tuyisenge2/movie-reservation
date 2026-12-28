"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { LoaderCircle, Ticket } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/error-message";
import { bookingAccess } from "@/lib/guest-booking-access";
import type { BookingResponse, PaymentStatus } from "@/types";

function paymentErrorMessage(cause: unknown) {
  if (
    cause instanceof ApiError
    && cause.status === 409
    && cause.message === "The requested resource is already reserved"
  ) {
    return "Your payment page is already open. Finish that payment, then return here.";
  }

  return errorMessage(cause, "start secure payment");
}

function CheckoutPageContent() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const searchParams = useSearchParams();
  const { session, ready } = useAuth();
  const id = Number(bookingId);
  const cancellationHandled = useRef(false);

  const [booking, setBooking] = useState<BookingResponse>();
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [cancellationSettled, setCancellationSettled] = useState(false);
  const [paymentCancelled, setPaymentCancelled] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>();
  const [error, setError] = useState("");

  const access = useMemo(
    () => bookingAccess(id, session?.token),
    [id, session?.token],
  );
  const hasBookingAccess = Boolean(access.authToken || access.guestAccessToken);
  const accessDenied = ready && !hasBookingAccess;

  // The payment provider returns here with ?payment=cancelled&attemptId=… when the customer backs out.
  const attemptId = Number(searchParams.get("attemptId"));
  const cancellationAttemptId = searchParams.get("payment") === "cancelled" && Number.isSafeInteger(attemptId) && attemptId > 0
    ? attemptId
    : undefined;
  const cancelling = hasBookingAccess && cancellationAttemptId !== undefined && !cancellationSettled;

  useEffect(() => {
    if (!ready || !hasBookingAccess) {
      return;
    }

    void Promise.resolve().then(async () => {
      try {
        const result = await api.bookingDetails(id, access);
        setBooking(result);
      } catch (cause) {
        setError(errorMessage(cause, "load this booking"));
      } finally {
        setLoading(false);
      }
    });
  }, [access, hasBookingAccess, id, ready]);

  useEffect(() => {
    if (!ready || !hasBookingAccess) {
      return;
    }

    void api.paymentStatus(access, id).then(setPaymentStatus).catch(() => undefined);
  }, [access, hasBookingAccess, id, ready]);

  useEffect(() => {
    if (!hasBookingAccess || cancellationAttemptId === undefined || cancellationHandled.current) {
      return;
    }

    cancellationHandled.current = true;

    void api
      .cancelCheckoutSession(access, cancellationAttemptId)
      .then((result) => {
        setPaymentCancelled(true);
        setPaymentStatus((current) => current
          ? { ...current, paymentAttemptStatus: result.status }
          : current);
      })
      .catch(cause => setError(errorMessage(cause, "update the payment")))
      .finally(() => setCancellationSettled(true));
  }, [access, cancellationAttemptId, hasBookingAccess]);

  async function startPayment() {
    if (!hasBookingAccess) {
      return;
    }

    setConfirming(true);
    setError("");

    try {
      const result = await api.createCheckoutSession(access, id);
      window.location.assign(result.checkoutUrl);
    } catch (cause) {
      setError(paymentErrorMessage(cause));
    } finally {
      setConfirming(false);
    }
  }

  const paymentNeedsRetry = ["CANCELLED", "FAILED", "EXPIRED"].includes(
    paymentStatus?.paymentAttemptStatus ?? "",
  );
  const paymentSessionIsOpen = paymentStatus?.paymentAttemptStatus === "OPEN";

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {accessDenied ? (
          <Alert>This booking is not available in this browser session. Sign in to access your account booking, or return to the browser where you made this guest booking.</Alert>
        ) : loading ? (
          <Skeleton className="h-96 rounded-2xl" />
        ) : booking ? (
          <>
            <div className="mb-7">
              <h1 className="text-5xl font-black tracking-[-0.05em] sm:text-6xl">Check the ticket.</h1>
              <p className="mt-3 text-ink/70">You’ll be taken to our secure payment provider to complete payment.</p>
            </div>

            {cancelling && (
              <Alert className="mb-5">Cancelling your unfinished payment…</Alert>
            )}
            {paymentCancelled && (
              <Alert className="mb-5">
                Payment was cancelled. Your seats are still held while you choose whether to try again.
              </Alert>
            )}
            {!paymentCancelled && paymentNeedsRetry && (
              <Alert className="mb-5">
                The previous payment did not complete. Your seats are still held, so you can try again.
              </Alert>
            )}
            {paymentSessionIsOpen && !paymentCancelled && (
              <Alert className="mb-5">
                A payment is already in progress for this booking. Finish it, then return here.
              </Alert>
            )}
            {error && <Alert className="mb-5">{error}</Alert>}

            <section className="ticket">
              <div className="flex h-20 items-center justify-between border-b-2 border-dashed border-background px-6 sm:px-8">
                <div className="flex items-center gap-3">
                  <Ticket className="size-5 text-[var(--accent)]" />
                  <span className="font-black tracking-wide">Movie Reservation</span>
                </div>
                <span className="font-mono text-xs">Booking #{booking.bookingId}</span>
              </div>
              <div className="p-6 sm:p-8">
                <p className="text-4xl font-black tracking-[-0.04em] sm:text-5xl">{booking.movieTitle}</p>
                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-ink/65">Seats</p>
                    <p className="mt-2 text-xl font-bold">
                      {booking.reservedSeats.map((seat) => seat.seatNumber).join(", ")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-ink/65">Status</p>
                    <p className="mt-2 text-xl font-bold">{booking.status}</p>
                  </div>
                </div>
                <div className="mt-8 border-t border-dashed border-ink/25 pt-6">
                  <div className="flex items-end justify-between">
                    <span className="font-bold">Total</span>
                    <span className="font-mono text-3xl font-black">${booking.totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </section>

            <Button
              size="lg"
              className="mt-5 w-full"
              onClick={startPayment}
              disabled={confirming || cancelling || paymentSessionIsOpen || booking.status !== "PENDING"}
            >
              {confirming && <LoaderCircle className="size-4 animate-spin" />}
              {confirming
                ? "Opening secure payment…"
                : paymentCancelled || paymentNeedsRetry
                  ? "Try payment again"
                  : paymentSessionIsOpen
                    ? "Payment session already open"
                  : "Pay securely"}
            </Button>
          </>
        ) : (
          <Alert>{error || "Booking not found"}</Alert>
        )}
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-3xl px-4 py-10 sm:px-6"><Skeleton className="h-96 rounded-2xl" /></main>}>
      <CheckoutPageContent />
    </Suspense>
  );
}

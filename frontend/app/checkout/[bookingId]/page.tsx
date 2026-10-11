"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { LoaderCircle, Ticket } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api-client";
import { bookingAccess } from "@/lib/guest-booking-access";
import type { BookingResponse, PaymentStatus } from "@/types";

function paymentErrorMessage(cause: unknown) {
  if (
    cause instanceof ApiError
    && cause.status === 409
    && cause.message === "The requested resource is already reserved"
  ) {
    return "A payment session is already open for this booking. Finish the existing Stripe payment or wait for its result before trying again.";
  }

  return cause instanceof Error ? cause.message : "Could not start secure payment";
}

function CheckoutPageContent() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const { session, ready } = useAuth();
  const id = Number(bookingId);
  const cancellationHandled = useRef(false);

  const [booking, setBooking] = useState<BookingResponse>();
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paymentCancelled, setPaymentCancelled] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>();
  const [returnedFromCancelledPayment, setReturnedFromCancelledPayment] = useState(false);
  const [cancellationAttemptId, setCancellationAttemptId] = useState<number>();
  const [error, setError] = useState("");

  const access = useMemo(
    () => bookingAccess(id, session?.token),
    [id, session?.token],
  );
  const hasBookingAccess = Boolean(access.authToken || access.guestAccessToken);

  useEffect(() => {
    if (!ready || !hasBookingAccess) {
      if (ready) {
        setLoading(false);
        setError("This booking is not available in this browser session. Sign in to access your account booking, or return to the browser where you made this guest booking.");
      }
      return;
    }

    void Promise.resolve().then(async () => {
      try {
        const result = await api.bookingDetails(id, access);
        setBooking(result);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Could not load booking");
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
    const params = new URLSearchParams(window.location.search);
    const attemptId = Number(params.get("attemptId"));

    if (params.get("payment") === "cancelled" && Number.isSafeInteger(attemptId) && attemptId > 0) {
      setCancellationAttemptId(attemptId);
      setReturnedFromCancelledPayment(true);
    }
  }, []);

  useEffect(() => {
    if (
      !returnedFromCancelledPayment
      || !hasBookingAccess
      || cancellationAttemptId === undefined
      || cancellationHandled.current
    ) {
      return;
    }

    cancellationHandled.current = true;
    setCancelling(true);
    setError("");

    void api
      .cancelCheckoutSession(access, cancellationAttemptId)
      .then((result) => {
        setPaymentCancelled(true);
        setPaymentStatus((current) => current
          ? { ...current, paymentAttemptStatus: result.status }
          : current);
      })
      .catch((cause: Error) => setError(cause.message))
      .finally(() => setCancelling(false));
  }, [access, cancellationAttemptId, hasBookingAccess, returnedFromCancelledPayment]);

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
        {loading ? (
          <Skeleton className="h-96" />
        ) : booking ? (
          <>
            <div className="mb-7">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
                Step 4 / Payment
              </p>
              <h1 className="mt-2 text-4xl font-black tracking-[-0.05em]">Check the ticket.</h1>
              <p className="mt-3 text-black/55">You will complete payment securely on Stripe.</p>
            </div>

            {cancelling && (
              <Alert className="mb-5">Cancelling the unused Stripe Checkout Session…</Alert>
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
                A Stripe payment session is already open for this booking. Complete it in Stripe or wait for its result before starting another payment.
              </Alert>
            )}
            {error && <Alert className="mb-5">{error}</Alert>}

            <section className="overflow-hidden rounded-lg border border-black/20 bg-white">
              <div className="flex items-center justify-between bg-black p-5 text-white">
                <div className="flex items-center gap-3">
                  <Ticket className="size-5 text-[var(--accent)]" />
                  <span className="font-black tracking-wider">MOVIE RESERVATION</span>
                </div>
                <span className="font-mono text-xs">BOOKING #{booking.bookingId}</span>
              </div>
              <div className="p-6 sm:p-8">
                <p className="text-3xl font-black tracking-tight">{booking.movieTitle}</p>
                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-black/45">Seats</p>
                    <p className="mt-2 text-xl font-bold">
                      {booking.reservedSeats.map((seat) => seat.seatNumber).join(", ")}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-black/45">Status</p>
                    <p className="mt-2 text-xl font-bold">{booking.status}</p>
                  </div>
                </div>
                <div className="mt-8 border-t border-dashed border-black/30 pt-6">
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
    <Suspense fallback={<main className="mx-auto max-w-3xl px-4 py-10 sm:px-6"><Skeleton className="h-96" /></main>}>
      <CheckoutPageContent />
    </Suspense>
  );
}

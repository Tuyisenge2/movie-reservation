# Stripe Phase 1: Happy Path and Foundation

## Goal

Implement the smallest real Stripe payment flow for this movie-reservation service:

```text
Customer reserves seats
→ customer clicks Pay securely
→ backend creates a Stripe Checkout Session
→ customer pays by card on Stripe
→ verified Stripe webhook confirms the booking
→ customer sees the confirmed ticket
```

This phase creates the foundation without trying to solve every payment edge case. It deliberately defers retries, refunds, expired-session cleanup, delayed payment methods, and reconciliation. A webhook-event inbox is included to preserve delivery history and deduplicate Stripe events.

## Current user flow

```text
Customer reserves seats
└─ BookingService creates a PENDING booking and HELD seats

Customer opens checkout
└─ frontend/app/checkout/[bookingId]/page.tsx shows Confirm booking

Customer clicks Confirm booking
└─ POST /api/bookings/{id}/confirm directly confirms the booking
```

The direct browser confirmation must be removed because it is not proof of payment.

## Phase 1 happy path

```text
Customer clicks Pay securely
└─ POST /api/payments/checkout-sessions
   └─ Backend validates booking ownership and PENDING status
      └─ Backend creates one payment_attempt
         └─ Backend creates Stripe-hosted card Checkout Session
            └─ Browser redirects to Stripe
               └─ Customer completes payment
                  └─ Stripe sends checkout.session.completed webhook
                     └─ Backend verifies Stripe signature and payment data
                        └─ Backend marks payment PAID
                           └─ Backend confirms booking, reservations, and seats

Stripe redirects customer to the app
└─ App fetches booking status
   ├─ CONFIRMED → ticket success page
   └─ PENDING → Processing payment page until the webhook finishes
```

The browser redirect never confirms a booking. The verified webhook is the only confirmation authority.

## Phase 1 data model

Use one new table only:

```text
bookings
    1
    │
    └── many payment_attempts
```

```text
payment_attempts
- id
- booking_id                 FK to bookings
- provider                   STRIPE
- provider_session_id        Stripe Checkout Session ID, unique
- provider_payment_intent_id Stripe PaymentIntent ID, unique and nullable
- provider_success_event_id  successful webhook event ID, unique and nullable
- idempotency_key            unique key used when creating the Stripe Session
- status                     CREATING, OPEN, PAID
- amount_minor               amount in the smallest currency unit
- currency                   ISO currency code
- paid_at
- created_at
- updated_at
```

Required constraints:

```text
UNIQUE(provider_session_id)
UNIQUE(provider_payment_intent_id)
UNIQUE(provider_success_event_id)
UNIQUE(idempotency_key)
one active CREATING or OPEN attempt per booking
one PAID attempt per booking
```

Use a `payment_webhook_events` inbox table to persist each verified Stripe delivery. Its unique provider-event ID prevents the same event from being processed twice. The webhook handler updates the event, payment attempt, booking, reservations, and seats in one transaction.

## Small, reviewable implementation changes

### 1. Validate and pin Stripe dependency

Purpose: approve one backend dependency before any payment code exists.

- Review the official `stripe-java` Maven artifact: exact version, license, Java 26 compatibility, maintenance, dependency tree, and vulnerability scan.
- Add the pinned dependency only after that review passes.
- Add backend-only configuration placeholders:

```text
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
APP_FRONTEND_BASE_URL
APP_PAYMENT_CURRENCY=usd
```

- Do not expose any Stripe secret as a `NEXT_PUBLIC_*` variable.
- Add a short dependency-review record to the payment documentation.

Review boundary: dependency and configuration only; no endpoint or database behavior changes.

### 2. Make booking prices safe for payments

Purpose: remove floating-point money before charging customers.

- Change persisted monetary values from `DOUBLE PRECISION`/`Double` to `NUMERIC`/`BigDecimal` in the booking, reservation, and seat-price model.
- Add a conversion at the Stripe boundary from `BigDecimal` to `amount_minor`.
- Keep the frontend API value as a JSON number for now, so the existing UI change is small.
- Add tests proving totals such as `19.99 + 19.99` become the expected Stripe amount (`3998` minor units), with no floating-point rounding error.

Review boundary: monetary representation only; bookings still confirm through the existing endpoint until the webhook slice is introduced.

### 3. Add payment-attempt persistence

Purpose: persist payment state independently from booking state.

- Add Flyway migration `V5__add_payment_attempts.sql`.
- Add `PaymentAttempt`, `PaymentAttemptStatus`, `PaymentProvider`, and `PaymentAttemptRepository`.
- Add the constraints listed above.
- Add a `PaymentAttemptService` method that creates one `CREATING` attempt for an eligible pending booking.
- Add database locking/repository support so two Pay clicks cannot create two active attempts.

Review boundary: database and service model only; no Stripe network call and no frontend redirect yet.

### 4. Create a Stripe Checkout Session

Purpose: let an authenticated customer begin card checkout.

- Add a provider boundary:

```text
PaymentGateway
└─ StripePaymentGateway
```

- `PaymentService.createCheckoutSession(user, bookingId)` validates ownership and the booking's PENDING state.
- Create the Stripe Session with:
  - `mode=payment`
  - card payments only
  - server-calculated amount and configured currency
  - `client_reference_id=bookingId`
  - metadata for booking and payment-attempt IDs
  - a Stripe idempotency key equal to the stored attempt key
  - `success_url` and `cancel_url` for the frontend
- Save the returned Stripe Session ID and mark the attempt `OPEN`.
- Add `POST /api/payments/checkout-sessions`, returning only `checkoutUrl`, `paymentAttemptId`, and safe status fields.

Review boundary: one authenticated endpoint; it creates a real Stripe test-mode Checkout Session but does not confirm a booking.

### 5. Redirect the existing checkout UI to Stripe

Purpose: replace fake confirmation with hosted payment.

- In `frontend/lib/api.ts`, replace `api.confirm(...)` with `api.createCheckoutSession(...)`.
- In `frontend/app/checkout/[bookingId]/page.tsx`, replace `confirm()` with `pay()`.
- Change copy from **Confirm booking** to **Pay securely**.
- Disable the button while the session is being created.
- Redirect the browser to the backend-provided Stripe Checkout URL.
- Keep the existing ticket summary; it remains a booking summary, not a payment receipt.

Review boundary: frontend behavior only; no Stripe secret or amount comes from the browser.

### 6. Confirm the happy-path webhook

Purpose: make a successful Stripe card payment reserve the seats permanently.

- Add unauthenticated `POST /api/payments/webhooks/stripe`.
- Preserve the raw body and verify `Stripe-Signature` with `STRIPE_WEBHOOK_SECRET`.
- Handle only `checkout.session.completed` in this phase.
- Load and lock the matching `payment_attempt` by Stripe Session ID.
- Validate session ID, booking ID metadata, amount, currency, and `payment_status=paid`.
- If the attempt is already `PAID`, return `200` without doing work again.
- In one transaction:
  - mark the attempt `PAID`;
  - store the successful Stripe event ID;
  - call an internal `BookingService.confirmPaidBooking(...)`;
  - mark reservations `CONFIRMED` and seats `BOOKED`.
- Remove the public `POST /api/bookings/{id}/confirm` endpoint. The equivalent service method becomes internal webhook-only behavior.

Review boundary: one verified successful card event; no failure, refund, expiry, or delayed-payment handling yet.

### 7. Show payment completion in the UI

Purpose: give the customer an honest payment result after Stripe redirects back.

- Add `GET /api/bookings/{id}/payment-status` for the booking owner.
- Adapt `frontend/app/bookings/[bookingId]/success/page.tsx` or add a payment-return route.
- Show **Processing payment** until the backend reports booking `CONFIRMED`.
- Show the ticket only after the backend confirms it.

Review boundary: status display only; it does not create or mutate payment state.

## Files expected to change

```text
pom.xml
src/main/resources/application.properties
src/main/resources/db/migration/V5__add_payment_attempts.sql
src/main/java/.../model/PaymentAttempt.java
src/main/java/.../model/PaymentAttemptStatus.java
src/main/java/.../model/PaymentProvider.java
src/main/java/.../repository/PaymentAttemptRepository.java
src/main/java/.../payment/PaymentGateway.java
src/main/java/.../payment/StripePaymentGateway.java
src/main/java/.../service/PaymentService.java
src/main/java/.../service/StripeWebhookService.java
src/main/java/.../service/BookingService.java
src/main/java/.../controller/PaymentController.java
src/main/java/.../controller/BookingController.java
frontend/lib/api.ts
frontend/types/index.ts
frontend/app/checkout/[bookingId]/page.tsx
frontend/app/bookings/[bookingId]/success/page.tsx
```

## Minimum tests for this phase

- A customer cannot create a session for another user's booking.
- A non-pending booking cannot create a session.
- Two concurrent Pay requests result in one active payment attempt.
- Stripe session amount and currency match server-side booking data.
- An invalid webhook signature makes no database changes.
- A valid paid `checkout.session.completed` confirms booking, reservations, and seats.
- Replaying the same successful webhook leaves the already-confirmed booking unchanged.
- The public booking-confirm endpoint no longer exists.
- The frontend redirects only after it receives a Checkout URL.
- The return page does not show a confirmed ticket until the backend reports `CONFIRMED`.

## Explicitly deferred

- Checkout cancellation UX and starting a new attempt.
- Failed-payment events and failure messages.
- Session expiry, automatic seat release, and a scheduled cleanup job.
- Delayed/asynchronous payment methods.
- Stripe refunds after booking cancellation.
- Payment reconciliation and late-payment recovery.
- Emails, QR tickets, loyalty points, and revenue reporting side effects.

## Decisions required before coding

1. Confirm the first currency. The current UI uses `$`, so this plan assumes `usd` unless you choose another Stripe-supported currency.
2. Confirm cards-only for Phase 1. This plan recommends it.
3. Confirm whether Phase 1 should use Stripe test mode only. This plan recommends test mode until all tests pass.

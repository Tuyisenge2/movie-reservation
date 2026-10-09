# Stripe Payment Integration Plan

For the first small implementation slice—foundation plus the successful card-payment path—see [Stripe Phase 1: happy path and foundation](./stripe-payment-phase-1-plan.md). The remaining retry, expiry, refund, and reconciliation work stays in this full plan for a later phase.

## Product goal

A customer with a pending booking can pay through Stripe-hosted Checkout. The booking becomes confirmed only after the backend receives and verifies a successful Stripe webhook. Booking state and payment-attempt state remain independent: one booking can have multiple payment attempts, while only one successful payment may confirm it. A `payment_webhook_events` inbox retains verified Stripe deliveries and prevents duplicate processing.

## Scope and assumptions

- Use Stripe-hosted Checkout in one-time `payment` mode.
- Support cards first. Delayed payment methods remain disabled until their asynchronous states are deliberately supported.
- Use one configured currency initially and persist that currency on every payment attempt.
- Use a 30-minute seat hold and set the Stripe Checkout Session to the same expiry. Stripe allows `expires_at` from 30 minutes to 24 hours after creation.
- The browser never confirms a booking. Only a verified webhook can do that.
- Do not add Stripe.js to the frontend for hosted Checkout; redirect to the URL returned by the backend.
- Validate and pin the official Stripe Java SDK before adding it. Review compatibility, license, maintenance, transitive dependencies, and vulnerability results as required by this repository's dependency policy.

## Current user flow

```text
Customer selects seats
└─ Backend creates a PENDING booking and HELD movie seats
   └─ BookingService.createPendingBooking(...)
      └─ src/main/java/com/example/moviereservation/service/BookingService.java

Customer opens checkout
└─ Frontend displays booking total and a Confirm booking button
   └─ CheckoutPage.confirm()
      └─ frontend/app/checkout/[bookingId]/page.tsx

Customer clicks Confirm booking
└─ Browser calls POST /api/bookings/{id}/confirm
   └─ BookingController.confirmBooking(...)
      └─ BookingService.confirmBooking(...) directly marks the booking CONFIRMED
```

The current weakness is that an authenticated browser can confirm a booking without proof of payment.

## Desired happy-path flow

```text
Customer selects seats
└─ Backend creates a PENDING booking with a 30-minute seat-hold deadline
   └─ Seats become HELD

Customer clicks Pay securely
└─ Frontend calls POST /api/payments/checkout-sessions with bookingId
   └─ Backend authenticates the customer and validates:
      ├─ booking belongs to the customer
      ├─ booking is PENDING
      ├─ seat hold has not expired
      └─ amount and currency come from the database, never the browser
         └─ PaymentService.createCheckoutSession(...)

Backend starts a payment attempt
└─ Persist CREATING payment_attempt with a unique idempotency key
   └─ Create Stripe Checkout Session using that same key
      ├─ mode=payment
      ├─ submit_type=book
      ├─ client_reference_id=bookingId
      ├─ metadata.booking_id and metadata.payment_attempt_id
      ├─ expires_at=booking hold deadline
      └─ success_url and cancel_url point back to the frontend
         └─ Persist Stripe Session ID and mark attempt OPEN

Frontend receives checkoutUrl
└─ Browser redirects to Stripe-hosted Checkout
   └─ Stripe collects and processes the payment

Stripe reports the result
└─ POST /api/payments/webhooks/stripe receives the raw request body
   ├─ Verify Stripe-Signature using STRIPE_WEBHOOK_SECRET
   ├─ Lock the payment attempt and booking rows
   ├─ Verify provider session ID, amount, currency, and payment_status
   ├─ Ignore a duplicate success when the attempt is already PAID
   ├─ Refuse any transition that would move PAID backward
   └─ On a paid event:
      ├─ store the successful Stripe event ID on the attempt
      ├─ mark payment attempt PAID
      ├─ mark booking CONFIRMED
      ├─ mark reservations CONFIRMED
      └─ mark movie seats BOOKED

Stripe redirects customer back
└─ Frontend shows Processing payment while webhook completion is pending
   └─ Poll booking/payment status for a short bounded period
      ├─ CONFIRMED → show ticket success page
      ├─ still PENDING → keep processing/retry status check
      └─ CANCELLED or expired → explain that the seats were released
```

The redirect improves UX, but it is not evidence of payment. The webhook owns fulfillment.

## Alternate and failure flows

### Customer cancels Checkout

```text
Stripe redirects to /checkout/{bookingId}?payment=cancelled
└─ Booking remains PENDING until its hold deadline
   ├─ Customer may start another payment attempt
   └─ Expiry worker eventually releases the seats
```

### Checkout Session expires

```text
checkout.session.expired webhook
└─ Mark matching attempt EXPIRED
   └─ If the booking hold has expired and no attempt is PAID:
      ├─ mark booking CANCELLED/EXPIRED
      ├─ mark reservations CANCELLED
      └─ return movie seats to AVAILABLE
```

### Payment fails

```text
Payment failure event
└─ Mark attempt FAILED
   └─ Keep booking pending only until the original hold deadline
      └─ Customer may create a fresh payment attempt
```

### Duplicate or out-of-order webhook

```text
Webhook event arrives
└─ Lock the matching payment_attempt row
   ├─ attempt already PAID → return 200 without repeating side effects
   ├─ event would move a terminal state backward → ignore it
   └─ valid forward transition → update attempt and booking atomically
```

This MVP deduplicates by the payment attempt's state, provider IDs, and stored successful event ID. It does not retain every webhook delivery. That is sufficient while confirmation has only database side effects. Add an event-inbox or outbox table before adding non-idempotent side effects such as email, loyalty points, or external reporting.

### Payment arrives after booking cancellation or seat release

```text
Paid webhook finds non-payable booking
└─ Do not reassign seats
   ├─ mark attempt REQUIRES_REVIEW
   ├─ record the inconsistency
   └─ refund or reconcile through an explicit recovery path
```

The system should also expire the open Stripe Session when a customer explicitly cancels a pending booking, reducing the chance of a late payment.

## Architecture boundaries

| Responsibility | Owner |
| --- | --- |
| Calculate booking amount | Backend booking domain |
| Hold and release seats | `BookingService` |
| Create/retrieve/expire provider sessions | `PaymentGateway` interface and Stripe adapter |
| Persist attempts and payment status | `PaymentService` and payment repositories |
| Verify webhook signatures | Stripe webhook adapter |
| Make webhook processing idempotent | Row lock plus forward-only `payment_attempts` transitions |
| Confirm a paid booking | Internal backend service method called only from verified webhook processing |
| Display redirect/progress/result | Next.js frontend |

Stripe-specific SDK objects must not leak into booking entities, controllers, or frontend DTOs.

## Persistence design

### `bookings` changes

- Keep booking lifecycle status independent from payment status.
- Add `hold_expires_at TIMESTAMPTZ NOT NULL`.
- Add `confirmed_at TIMESTAMPTZ NULL`.
- Prefer an explicit terminal `EXPIRED` status; if keeping the current enum small, map hold expiry to `CANCELLED` and preserve the reason separately.

### `payment_attempts`

```text
id                          BIGSERIAL PRIMARY KEY
booking_id                  BIGINT NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT
provider                    VARCHAR(30) NOT NULL
provider_session_id         VARCHAR(255) UNIQUE
provider_payment_intent_id  VARCHAR(255) UNIQUE
provider_success_event_id   VARCHAR(255) UNIQUE
idempotency_key             VARCHAR(255) NOT NULL UNIQUE
status                      VARCHAR(40) NOT NULL
amount_minor                BIGINT NOT NULL CHECK (amount_minor >= 0)
currency                    CHAR(3) NOT NULL
expires_at                  TIMESTAMPTZ
paid_at                     TIMESTAMPTZ
failure_code                VARCHAR(100)
created_at                  TIMESTAMPTZ NOT NULL
updated_at                  TIMESTAMPTZ NOT NULL
```

Attempt states:

```text
CREATING → OPEN → PAID
                ↘ FAILED
                ↘ EXPIRED
                ↘ REQUIRES_REVIEW
```

Database constraints:

- Unique provider session ID.
- Unique provider payment-intent ID when present.
- Unique idempotency key.
- Unique successful provider event ID when present.
- Partial unique index allowing at most one `PAID` attempt per booking.
- Partial unique index allowing at most one active `CREATING` or `OPEN` attempt per booking.

The webhook handler stores each verified Stripe event in `payment_webhook_events` before processing it. A unique `(provider, provider_event_id)` constraint makes duplicate deliveries harmless. The event, attempt, booking, reservations, and seats are updated inside one database transaction; if processing fails, that transaction rolls back and Stripe can safely retry.

### Money representation

Before enabling real payments, replace floating-point money in `seat_types.price`, `reservations.price`, and `bookings.total_price` with minor-unit integers, or use `NUMERIC` plus Java `BigDecimal`. The recommended model is minor units (`BIGINT`/`Long`) because Stripe uses minor-unit amounts. Never derive the charge from a frontend value.

## Backend implementation anchors

### New types and persistence

- `model/PaymentAttempt.java`
- `model/PaymentAttemptStatus.java`
- `model/PaymentProvider.java`
- `repository/PaymentAttemptRepository.java`
- Flyway migration `V5__add_payment_attempts.sql`

### Provider boundary

- `payment/PaymentGateway.java`
  - `createCheckoutSession(...)`
  - `retrieveCheckoutSession(...)`
  - `expireCheckoutSession(...)`
- `payment/StripePaymentGateway.java`
- `config/StripeProperties.java`

This interface keeps Stripe isolated and makes service tests deterministic with a fake gateway.

### Application services

- `PaymentService.createCheckoutSession(user, bookingId)`
- `PaymentService.getPaymentStatus(user, bookingId)`
- `StripeWebhookService.process(rawBody, signatureHeader)`
- `BookingService.confirmPaidBooking(bookingId)` as an internal operation
- `BookingService.expirePendingBooking(bookingId)`
- `BookingExpiryService.releaseExpiredHolds()` as a safety net when webhooks are delayed or absent

Remove the customer-accessible `POST /api/bookings/{id}/confirm` flow. A browser must not be able to turn a pending booking into a confirmed booking.

### API contract

```text
POST /api/payments/checkout-sessions
Authorization: Bearer ...
Body: { "bookingId": 52 }
Response: { "paymentAttemptId": 8, "checkoutUrl": "https://checkout.stripe.com/...", "expiresAt": "..." }

GET /api/bookings/52/payment-status
Authorization: Bearer ...
Response: { "bookingStatus": "PENDING", "paymentStatus": "OPEN", "expiresAt": "..." }

POST /api/payments/webhooks/stripe
Stripe-Signature: ...
Raw body required
Response: 200 after successful or previously completed processing
```

The webhook endpoint is not JWT-authenticated. Its authentication is Stripe signature verification, and the exact raw body must be preserved.

## Frontend implementation anchors

- Replace `api.confirm(...)` in `frontend/lib/api.ts` with:
  - `createCheckoutSession(token, bookingId)`
  - `paymentStatus(token, bookingId)`
- Replace `CheckoutPage.confirm()` in `frontend/app/checkout/[bookingId]/page.tsx` with a `pay()` action that requests a Checkout Session and redirects to the returned URL.
- Change button copy from `Confirm booking` to `Pay securely`.
- Add clear disabled/loading behavior so repeated clicks do not create concurrent attempts.
- Add `payment=cancelled` messaging when Stripe returns through the cancel URL.
- Add a payment-return route or adapt the existing success route to show `Processing payment` until the backend reports `CONFIRMED`.
- Never show success based only on `session_id` or the Stripe redirect.
- Reservations should display booking state and a separate payment state when useful.

No additional frontend payment package is required for hosted Checkout.

## Configuration and secret handling

Backend-only environment variables:

```text
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
APP_FRONTEND_BASE_URL
APP_PAYMENT_CURRENCY
APP_BOOKING_HOLD_MINUTES=30
```

- Never expose the secret key or webhook secret through `NEXT_PUBLIC_*` variables.
- Use Stripe test keys locally and live keys only in the production secret store.
- Pin the Stripe API version used by the integration.
- Log IDs and state transitions, but never card data, secrets, or entire webhook payloads.

## Implementation sequence

1. **Money and hold foundation**
   - Move monetary values away from `Double`/`DOUBLE PRECISION`.
   - Add booking hold and confirmation timestamps.
   - Add expiry logic independent of Stripe.

2. **Payment persistence**
   - Add the payment-attempt migration, entity, enums, repository, and constraints.

3. **Stripe adapter**
   - Validate and pin the official Java SDK.
   - Add configuration binding and the `PaymentGateway` boundary.
   - Implement Checkout Session create/retrieve/expire operations with Stripe idempotency keys.

4. **Checkout creation endpoint**
   - Validate ownership and booking state.
   - Serialize concurrent clicks to one active attempt.
   - Return a reusable active Checkout URL or create a new attempt after failure/expiry.

5. **Webhook fulfillment**
   - Preserve raw request body and verify its signature.
   - Lock the payment attempt and enforce forward-only transitions.
   - Treat an already-PAID attempt as a successful no-op.
   - Validate amount, currency, provider identifiers, and payment status.
   - Confirm booking and seats exactly once.

6. **Expiry and recovery**
   - Handle expired and failed sessions.
   - Add a scheduled reconciliation/hold-release safety net.
   - Define the late-payment `REQUIRES_REVIEW` recovery path.

7. **Frontend payment UX**
   - Redirect to hosted Checkout.
   - Handle cancellation, processing, confirmed, expired, and failure states.
   - Remove direct booking confirmation from the UI.

8. **Operational setup**
   - Configure the Stripe CLI locally and a webhook endpoint in deployed environments.
   - Document test/live secrets and key rotation.
   - Add monitoring for failed webhooks, expiring holds, and reconciliation cases.

## Verification plan

### Service tests

- A customer cannot pay another customer's booking.
- A confirmed, cancelled, or expired booking cannot create a Checkout Session.
- Two concurrent Pay clicks create only one active payment attempt/session.
- Retrying a failed Stripe API request uses the same idempotency key.
- A failed or expired attempt can be followed by a new attempt.

### Webhook tests

- Invalid signature returns an error and changes no state.
- Paid Checkout event confirms the booking, reservations, and seats atomically.
- Duplicate event returns success without repeating side effects.
- Out-of-order failure after PAID cannot downgrade the attempt.
- Amount, currency, booking ID, or session mismatch is rejected and flagged.
- Paid event for an expired/cancelled booking enters `REQUIRES_REVIEW` and does not steal seats.

### Integration tests

- Reserve → create Checkout → paid webhook → confirmed ticket.
- Reserve → cancel at Stripe → retry → paid webhook.
- Reserve → Checkout expires → seats become available.
- Backend fails during webhook processing → transaction rolls back and Stripe retry completes once.
- Existing double-booking concurrency test still produces one seat winner.

### Frontend checks

- Pay button disables while creating the session.
- Cancel return explains that payment was not completed.
- Success return waits for backend confirmation rather than trusting the URL.
- Expired holds provide a path back to seat selection.
- Refreshing any payment-state page preserves the correct state from the backend.

## Completion criteria

- No public endpoint can confirm an unpaid booking.
- A booking can retain multiple payment-attempt records without overwriting history.
- At most one active attempt and at most one paid attempt exist per booking.
- Duplicate webhooks are harmless.
- Payment amount and currency are validated against server-owned booking data.
- Seat holds expire and release even if Stripe never sends a webhook.
- The frontend handles cancel, retry, processing, success, failure, and expiry states.
- Stripe secrets remain backend-only.
- All existing reservation concurrency protections continue to pass.

## Decisions and remaining assumptions

### Accepted

- Payment attempts are independent records linked one-to-many from a booking.
- Stripe-hosted Checkout is used for the first payment version.
- Webhooks, not browser redirects, confirm bookings.
- Provider code is isolated behind a payment gateway boundary.
- The successful Stripe event ID remains on `payment_attempts`, while `payment_webhook_events` keeps the verified delivery history.

### Rejected

- Stripe fields directly on `bookings` because retries overwrite history and couple booking state to one provider.
- Browser-driven booking confirmation because redirects and clients are not trusted proof of payment.
- Floating-point amounts for real payment calculations.

### Assumptions to confirm before implementation

- Initial currency code.
- Cards-only first release versus delayed payment methods.
- Whether expired bookings should use a new `EXPIRED` status or the existing `CANCELLED` status with a reason.
- Whether paid booking cancellation should trigger automatic Stripe refunds now or remain a later feature.

# Customer Booking UI — MVP Plan

## Objective

Build a customer-facing Next.js application that demonstrates the complete booking lifecycle against the existing Spring Boot API:

```text
Register/Login
    → Browse movies
    → Choose a showtime
    → Inspect and select seats
    → Reserve seats
    → Confirm the booking
    → View my reservations
    → Cancel an upcoming reservation
```

Administration, payments, reviews, trailers, recommendations, and other marketplace functionality are outside this MVP.

## Repository structure

The frontend will live inside the existing repository as an independent application:

```text
moviereservation/
├── src/                         # Spring Boot backend
├── pom.xml
├── load-tests/
├── docs/
│   └── frontend-mvp-plan.md
└── frontend/                    # Next.js frontend
    ├── app/
    ├── components/
    ├── lib/
    ├── types/
    ├── public/
    ├── package.json
    └── .env.local
```

During local development:

```text
Next.js UI:      http://localhost:3000
Spring Boot API: http://localhost:8080
```

## Mandatory technology constraints

- Use Next.js with the App Router and TypeScript.
- Use shadcn/ui as the component foundation.
- Use Tailwind CSS through the setup supported by the chosen Next.js and shadcn/ui versions.
- Use the real Spring Boot API for business operations. Do not mock successful bookings in the final MVP.
- Keep API access, authentication state, and presentation components separated.
- Do not add an external package merely for a small convenience that can be implemented clearly with platform or framework capabilities.
- Use only black, white, and one accent color. The accent is safety orange and is reserved for primary actions, selected seats, and important focus states.

## Visual direction

The interface follows a modern projectionist's cue-sheet concept: precise showtime typography, numbered seat geometry, alignment marks, and ticket-like confirmation details. It must remain operational and familiar rather than theatrical or decorative.

The palette is strictly restrained:

```text
Black:         primary background and strong text
White:         primary surface, inverse text, and neutral structure
Safety orange: calls to action, selected seats, and important focus
```

Opacity and border weight may create neutral hierarchy, but no additional chromatic accent, gradient, glow, or glass effect may be introduced. Available, held, and booked seats must also use text, symbols, border style, or pattern so status never depends on color alone.

### shadcn/ui usage

Use shadcn/ui components for standard interface primitives, including:

- Buttons and form inputs.
- Cards and badges.
- Dialogs and confirmation prompts.
- Dropdown menus and navigation elements.
- Skeletons, alerts, and toast notifications.
- Tabs or segmented views where they materially improve the reservation screen.

The seat map is product-specific and should be implemented locally. It may compose shadcn/ui primitives, but it must not depend on an unrelated third-party seat-map package.

## External-package validation gate

No external package may be installed until its review is recorded in the dependency review table below.

For every proposed package:

1. **Necessity:** Explain the problem it solves and why Next.js, React, browser APIs, or existing dependencies are insufficient.
2. **Official source:** Confirm the package name using its official documentation and official registry entry. Avoid similarly named or typo-squatted packages.
3. **Compatibility:** Verify support for the project's exact Node.js, React, Next.js, TypeScript, and Tailwind versions.
4. **Maintenance:** Check the latest release date, release history, active maintainers, repository activity, and unresolved critical issues.
5. **Security:** Review known advisories and run the package manager's audit after installation.
6. **License:** Confirm that the license is acceptable for the project.
7. **Dependency cost:** Review transitive dependencies, installation size, client-bundle impact, and whether the package executes install scripts.
8. **Version control:** Install a deliberate version and commit the lockfile. Do not use an unreviewed floating or copied CDN dependency.
9. **Post-install verification:** Run linting, type checking, the production build, and relevant tests.
10. **Removal plan:** Prefer packages that can be isolated behind a local module or component so they can be replaced later.

### Dependency review record

Update this table before running an installation command:

| Package | Purpose | Official source | Compatibility | Maintenance | Security | License | Bundle/transitive cost | Decision |
|---|---|---|---|---|---|---|---|---|
| `next@16.4.6` | Application framework | Official Next.js documentation and npm registry | Node `>=20.9.0`; local Node `24.15.0` | Current stable registry release; official project | Audit after lockfile generation | MIT | Core framework; server package is large but required | Approved |
| `react@19.3.0` / `react-dom@19.3.0` | UI runtime required by Next.js | Official Next.js documentation and npm registry | Declared by the reviewed Next.js setup | Current stable registry release; official React project | Audit after lockfile generation | MIT | Required runtime | Approved |
| `shadcn@4.21.4` CLI | Generate owned UI component source | Official shadcn/ui documentation, official GitHub repository, and npm registry | Node `>=20.18.1`; local Node `24.15.0` | Actively maintained official repository and release process | Audit after lockfile generation; CLI is development-time only | MIT | CLI has many transitive tooling dependencies but does not ship in the client bundle | Approved for scaffolding |
| `class-variance-authority@0.7.1` | shadcn component variants | npm registry and shadcn component pattern | React-independent utility, compatible with the app | Stable published utility | Offline production audit clean | Apache-2.0 | Depends only on `clsx` | Approved |
| `clsx@2.1.1` / `tailwind-merge@3.7.0` | shadcn class composition | npm registry and shadcn component pattern | Compatible with current Tailwind setup | Stable published utilities | Offline production audit clean | MIT / MIT | Small runtime utilities | Approved |
| `lucide-react@1.53.0` | shadcn-compatible icons | npm registry and official Lucide project | React peer range includes React 19 | Current published release | Offline production audit clean | ISC | Tree-shaken icon imports only | Approved |
| `three@0.188.0` / `@types/three@0.188.0` (dev) | WebGL scenes: landing page, seat-view preview, confirmed ticket | npm registry and official three.js project | Inside the peer ranges of Fiber (`>=0.156`) and Drei (`>=0.159`) | Published 2026-12-21 | No install scripts; `pnpm audit --prod` after install | MIT | Large; loaded only by pages that show a scene, through `next/dynamic` | Approved |
| `@react-three/fiber@9.8.2` | React renderer for three.js | npm registry and official pmndrs project | Peer range React `>=19 <19.4`; project uses 19.3.0 | Current published release | As above | MIT | Shares the lazy 3D chunk | Approved |
| `@react-three/drei@10.7.9` | `Float`, `Environment`, `Lightformer` helpers | npm registry and official pmndrs project | Peers React `^19`, Fiber `^9` | Current published release | As above | MIT | Many transitive packages; only named imports are bundled | Approved |
| `gsap@3.15.1` / `@gsap/react@2.1.2` | Entrances and scroll timelines with cleanup | npm registry and official GSAP project | React `>=17` | Current published releases | As above | GSAP standard "no charge" license (not MIT) | Customer landing and success pages | Approved |
| `lenis@1.3.32` | Smooth scrolling on the landing page | npm registry; replaces the deprecated `@studio-freight/lenis` | React `>=17` | Current published release | As above | MIT | Landing page only | Approved |

Validation date: 2026-10-08. Primary evidence: the official Next.js installation guide, official shadcn/ui Next.js installation guide and official-source guide, the shadcn/ui MIT license and release documentation, and npm registry metadata. Generated component dependencies must still be inspected after the CLI resolves them; approval of the CLI is not blanket approval for unrelated packages.

Post-install result: `pnpm audit --prod` is the project audit command. The pnpm lockfile contains exact approved production versions. A full production build was not completed in the restricted execution environment because the compiler required an unrestricted runtime cache; run it locally before deployment.

The review must contain evidence rather than only the word “safe.” If a package fails a material check, do not install it; document the rejection and use an existing capability or a smaller alternative.

## Application routes

```text
frontend/app/
├── layout.tsx
├── page.tsx                         # Redirect to /movies
├── login/
│   └── page.tsx
├── register/
│   └── page.tsx
├── movies/
│   ├── page.tsx
│   └── [movieId]/
│       └── page.tsx
├── showtimes/
│   └── [showtimeId]/
│       └── seats/
│           └── page.tsx
├── checkout/
│   └── [bookingId]/
│       └── page.tsx
├── bookings/
│   └── [bookingId]/
│       └── success/
│           └── page.tsx
└── reservations/
    └── page.tsx
```

## Screen plan

### Login

- Username and password fields.
- Submitting, invalid-credentials, server-error, and success states.
- Preserve a `returnTo` destination when authentication interrupts booking.
- Call `POST /api/auth/login`.

### Registration

- Full name, username, email, and password fields.
- Client-side guidance must not replace server validation.
- Store the returned authenticated session and continue to `/movies`.
- Call `POST /api/auth/register`.

### Movie catalogue

- Display poster, title, genre, duration, and rating.
- Include loading skeletons, empty state, and retryable API error.
- Call `GET /api/movies`.

### Movie details and showtimes

- Display full movie information and available showtimes.
- Present dates and times clearly in the cinema's timezone.
- Call `GET /api/movies/{movieId}` and `GET /api/showtimes/movie/{movieId}`.

### Seat selection

- Display the screen position, seat rows, seat numbers, and a persistent legend.
- Distinguish available, selected, held, booked, and keyboard-focused states without relying on color alone.
- Support keyboard selection and visible focus.
- Display selected seats, individual prices, total price, and reserve action.
- Call `GET /api/movie-seats/showtime/{showtimeId}`.

### Checkout and confirmation

- Reserve the selected seats with `POST /api/bookings/reserve`.
- Show a focused recovery message for `409 Conflict`: seats changed while the user was deciding, so refresh availability and preserve only selections that remain available.
- Display the pending booking before confirmation.
- Confirm with `POST /api/bookings/{bookingId}/confirm`.
- Prevent repeated submissions while either request is running.

### Booking success

- Display booking number, movie, showtime, seats, total, and confirmed status.
- Provide a direct action to view all reservations.

### My reservations

- Separate upcoming and past bookings.
- Display confirmed, pending, and cancelled status explicitly.
- Use the current user ID from the authenticated session for the existing user-bookings endpoint.
- Load booking details where required.
- Confirm cancellation in a dialog, then call `POST /api/bookings/{bookingId}/cancel`.
- Refresh the reservation and seat data after successful cancellation.

## Suggested local modules

```text
frontend/components/
├── app-header.tsx
├── auth-form.tsx
├── movie-card.tsx
├── showtime-picker.tsx
├── seat-map.tsx
├── seat-button.tsx
├── seat-legend.tsx
├── booking-summary.tsx
├── reservation-card.tsx
├── loading-state.tsx
├── empty-state.tsx
└── api-error.tsx

frontend/lib/
├── api-client.ts
├── auth-api.ts
├── movies-api.ts
├── showtimes-api.ts
├── bookings-api.ts
└── auth-session.ts

frontend/types/
├── auth.ts
├── movie.ts
├── showtime.ts
├── seat.ts
└── booking.ts
```

HTTP modules must return typed domain data and normalized API errors. Page components should not repeat token-header construction or response parsing.

## Authentication plan

For the first local MVP, a small authentication provider may keep the JWT and user response in session storage. Protected routes include seat selection, checkout, booking success, and reservations.

An unauthenticated visitor entering a protected route should be sent to:

```text
/login?returnTo=<original route>
```

For production hardening, replace browser-readable token storage with an HTTP-only cookie and a Next.js backend-for-frontend layer. This is a planned security improvement, not something the MVP should pretend is already complete.

## API configuration

Use an environment variable rather than embedding the development URL throughout the application:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

Production supplies the deployed backend URL through the hosting environment.

## Required interface states

- Initial, loading, empty, success, and retryable-error states.
- Invalid or expired authentication.
- No movies or no showtimes.
- No available seats.
- No seat selected.
- Seat conflict during reservation.
- Slow reservation request.
- Confirmation failure after a reservation was created.
- No personal reservations.
- Successful and failed cancellation.
- Backend unavailable.

Status changes must be announced to assistive technology, and focus must move deliberately after dialogs, errors, and successful transitions.

## Backend gaps relevant to the MVP

The current API is sufficient for an initial demonstration, but these improvements should follow:

1. Add authenticated `GET /api/bookings/me` instead of accepting an arbitrary user ID.
2. Return booking-detail DTOs from the user-bookings endpoint.
3. Enforce upcoming-only cancellation in the backend; a disabled UI button is not a security rule.
4. Protect booking and reservation reads with ownership or admin authorization.
5. Restrict direct CRUD endpoints that bypass the booking workflow.

## Implementation phases

### Phase 1 — Foundation

- Review the versions and official setup requirements for Next.js, shadcn/ui, Tailwind, Node.js, and the selected package manager.
- Create `frontend/`.
- Initialize shadcn/ui only after recording its dependency review.
- Configure the API URL, global layout, types, API client, and normalized errors.

### Phase 2 — Authentication

- Registration and login pages.
- Authenticated session provider.
- Logout and protected-route behavior.
- Token-expiration recovery.

### Phase 3 — Discovery

- Movie catalogue.
- Movie details.
- Showtime selection.
- Loading, empty, and error states.

### Phase 4 — Reservation

- Accessible seat map.
- Selection and pricing summary.
- Reservation request.
- Concurrency-conflict recovery.

### Phase 5 — Booking lifecycle

- Pending checkout.
- Booking confirmation.
- Success ticket.
- Personal reservations.
- Cancellation flow.

### Phase 6 — Hardening

- Responsive desktop and mobile layouts.
- Keyboard and screen-reader validation.
- Full production build and type checking.
- Real backend walkthrough.
- Verify a concurrency conflict is understandable in the UI.

## Completion criteria

The MVP is complete when a user can:

1. Register or log in.
2. Browse movies returned by Spring Boot.
3. select a real showtime.
4. View real seat availability.
5. Select multiple seats and see an accurate total.
6. Reserve seats using an authenticated request.
7. Recover from a `409 Conflict` without a generic failure page.
8. Confirm the booking.
9. View the confirmed reservation.
10. Cancel an upcoming reservation.
11. See released seats become available again.

The production build, linting, type checking, and the complete real-API journey must pass before the MVP is considered finished.

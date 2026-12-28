# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary user is a moviegoer using a browser to discover a movie and complete a seat reservation. The MVP also serves as a demonstrable client for the existing Spring Boot backend.

## Product Purpose

The product lets a user create an account, sign in, browse movies and showtimes, inspect seat availability, reserve selected seats, review their reservations, and cancel an upcoming reservation. Success means the complete customer booking lifecycle can be demonstrated through the real backend APIs.

## Positioning

The interface is a focused demonstration of the backend's live showtime availability, seat-level selection, booking ownership, and concurrency-safe reservation behavior rather than a broad cinema marketplace.

## Operating Context

The Next.js frontend lives in `frontend/` within the existing repository and communicates with the Spring Boot REST API over HTTP. The backend runs separately on port 8080 during local development. A 3D landing page introduces the customer journey. A small administration area manages movies and showtimes.

## Capabilities and Constraints

- Next.js is the required frontend framework.
- shadcn/ui is the required component foundation for the frontend.
- Every external package must pass a documented necessity, provenance, compatibility, maintenance, license, and security review before installation.
- The UI must use the existing backend rather than mocked business operations.
- The journey includes registration, login, movie browsing, showtime selection, seat selection, reservation, confirmation, viewing personal reservations, and cancellation.
- JWT authentication is required for booking operations.
- The existing backend remains in place; frontend code belongs under `frontend/`.
- Deployment may build the frontend and backend separately from the same repository.

## Brand Commitments

Customer pages use a dark cinema look: near-black, warm white, and projector light for atmosphere. Safety orange is the only accent, used for primary actions, selection, confirmed status, and critical focus—not decoration. Administration keeps a plain light theme. See `DESIGN.md`.

## Evidence on Hand

The repository contains the Spring Boot API, PostgreSQL/Flyway schema, seat inventory, booking flow, JWT authentication, and a k6 concurrency test. No confirmed brand assets, movie artwork library, customer claims, or production analytics are available and should not be fabricated.

## Product Principles

- Prove backend behavior through real end-to-end customer actions.
- Keep the booking path short and obvious.
- Make seat availability and reservation outcomes unambiguous.
- Handle loading, authentication, conflict, empty, and cancellation states honestly.
- Keep administration and unrelated marketplace features out of the MVP.

## Accessibility & Inclusion

Seat selection must not rely on color alone, all actions must be keyboard accessible, focus must remain visible, and status changes must be announced to assistive technology.

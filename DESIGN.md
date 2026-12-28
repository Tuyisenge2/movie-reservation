# Design System

## Direction

FRAME's customer pages are a dark auditorium. The room is quiet, and projector light picks out what matters: the film, the seat, the ticket. Admin stays a plain, light work surface.

## Themes

Color comes from semantic tokens in `frontend/app/globals.css`: `background`, `foreground`, `surface`, `ink`, `accent`, `accent-ink`. `:root` holds the light admin values. `.cinema`, applied by `frontend/app/(customer)/layout.tsx`, holds the dark ones. Shared components use tokens, never fixed black or white.

| Token | Admin | Customer |
|---|---|---|
| `background` | `#ffffff` | `#0b0908` |
| `surface` | `#ffffff` | `#171310` |
| `ink` | `#000000` | `#f6efe6` |
| `accent` | `#ff4d00` | `#ff4d00` |
| `accent-ink` (text on orange) | `#ffffff` | `#0b0908` |

- Safety orange means action, selection, confirmed status or focus. It is not decoration.
- `warm` (`#ffc98a`) is projector light. Use it for atmosphere only, never for controls.
- Gradients, glow and blur are allowed when they behave like light: screen spill, poster backdrops, the header. Film grain stays at 5% opacity.
- Posters appear in full color. A missing or broken poster gets the designed fallback in `components/poster.tsx`.

## Typography

Geist is the interface face. Geist Mono is for times, prices and booking numbers. Page headings are large, heavy and tightly tracked. Labels are sentence case.

## Components and layout

- shadcn/ui source components are owned locally under `frontend/components/ui`.
- `.panel` holds a group of controls. `.ticket` is reserved for bookings.
- Seat state uses shape, border, pattern, text and ARIA labels in addition to color.
- Desktop seat selection uses a dominant map plus a sticky summary; mobile stacks the summary beneath the map.

## 3D

- 3D appears in three places: the landing page, the seat-view preview and the confirmed ticket.
- Every scene goes through `SceneSlot` and `SceneCanvas` in `frontend/components/three`, loaded with `next/dynamic`. No other page may load three.js.
- 3D never carries information or controls on its own. It is hidden from assistive technology, and the same facts are in the page.
- Every scene needs a fallback for missing WebGL.
- Shapes are built in code. No downloaded models, HDR files or 3D fonts.

## Motion

Entrances are short and play once. Only the landing page moves with scrolling. With reduced motion on, there is no smooth scrolling or tilt, and scenes show a still frame.

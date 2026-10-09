# Design System

## Direction

FRAME uses the visual language of a modern projectionist's cue sheet: strict geometry, large showtime numerals, numbered seat maps, alignment rules, and compact ticket details. It is an operational interface, not a decorative cinema theme.

## Palette

- Black `#090909`: primary background and strong foreground.
- White `#ffffff`: primary surface and inverse foreground.
- Safety orange `#ff4d00`: the only chromatic accent, reserved for primary actions, selection, and focus.
- Neutral hierarchy is produced only with opacity and borders derived from black or white.
- No gradients, glow, glass, or additional colors.

## Typography

Geist is the workhorse interface face. Geist Mono is used for times, identifiers, seat coordinates, prices, and operational labels. Large type is compact and declarative, never a marketing hero.

## Components and layout

- shadcn/ui source components are owned locally under `frontend/components/ui`.
- Controls are rectangular with restrained rounding and visible borders.
- Cards are structural panels rather than floating decorative containers.
- Seat state uses shape, border, pattern, text, and ARIA labels in addition to color.
- Desktop seat selection uses a dominant map plus sticky summary; mobile stacks the summary beneath the map.

## Motion

Motion is limited to short state transitions on buttons, seats, alerts, and route loading. Reduced-motion preferences are respected.

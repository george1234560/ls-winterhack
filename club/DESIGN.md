# AI Club site design

On 2026-12-07 Lalal dropped the brandbook's colours and fonts for this site to make something one of a kind.
The logo icon and Sparky's shape (the full flame icon) still come from `brand/`. CLAUDE.md's hard rules still apply.

Direction: **gig poster**. Condensed, heavy uppercase type that fills the width, hot pink on near-black,
ticket stubs for events, a ticker, and Sparky as a living pixel flame you can poke.

## Name

- "AI Club". Never "La Salle AI Club". "La Salle Campus Barcelona" is the signature in the header.

## Colour

| Token | Value | Use |
|---|---|---|
| `--ink` | #121116 | Page background, text on pink |
| `--ink-2` | #1C1A21 | Strips and tickets |
| `--line` | #34303A | Borders |
| `--pink` | #FF4F8B | Headlines, buttons, ticker, Join section, Sparky |
| `--berry` | #8E3456 | Offset button shadows, dark embers |
| `--bone` | #F4ECE6 | Body text on dark, accessories |
| `--smoke` | #A39AA6 | Secondary text on dark |

Sparky colours: pink #FF4F8B, ember #FFB547, sky #5CE1E6, lilac #B69CFF, snow #F4ECE6, lime #C6F36B.

## Type

Self-hosted in `fonts/` (OFL), no Google Fonts link.

| Font | Use |
|---|---|
| Big Shoulders Display 900 / 700 | `.poster-type` headlines (uppercase, line height .88), ticker, stub dates, footer word |
| Archivo (variable) | Body, buttons, tags, forms |

Headline emphasis is `<mark>`: a pink block with ink text (ink block with pink text in the Join section).

## Shape

Square corners. Buttons have a hard berry offset shadow that steps on hover and press. No blur, no gradients.

## Sparky

- **Sparky is always the full flame icon (icon 2c), never the version with the gap and bar.**
- `club.js` draws him from a 16 x 16 grid copied from the official icon. Rows 0 to 6 (the flame tips) have two extra
  frames for flicker. The eyes are drawn separately so they can move, blink, close or turn happy (^ ^).
- Markup: `<span class="sparky" data-color="pink" data-extra="cap" data-pose="rest|wave|sleep|hero" data-flicker>`.
  `data-size="small"` draws only the icon (header). `data-embers="N"` on a parent adds rising pixels.
- Accessories (glasses, headphones, cap, beanie, antenna) are pixel overlays, never part of the shape.

| Where | What he does |
|---|---|
| Hero | Big, flickers, looks at the cursor, blinks. Press him: squash and jump, colour change, pixel confetti; every 5th press is a big burst |
| About strips | No Sparky: countdown to WinterHack (hackathons), a terminal that types (workshops), name stickers (people) |
| WinterHack ticket | Snow Sparky in a beanie |
| Workshops ticket | Asleep, z's floating up |
| Crew | One per person, colour plus accessory |
| Join | Visitor picks colour and accessory (or shuffles). Jump and pixel confetti on submit |

## Motion

- Flicker 4 frames a second, eyes 1 pixel toward the cursor, blinks every 2.5 to 6.5 s.
- Ticker scrolls (40 s loop), pauses on hover.
- Stepped animations only (`steps()`), so everything moves like pixels.
- Motion off (system reduced-motion setting, or the "Pause motion" button in the header, saved in localStorage): no flicker, gaze, blink, ticker, embers, typing, z's, hops or confetti. The countdown updates once a minute.

## Components

- Strips: big headline left, Sparky right, every second one flipped.
- Tickets: pink stub with the date and a dashed tear line, body, Sparky. "Soon" ticket has an outlined stub.
- Join form is a **preview** and sends nothing until the Microsoft Form link exists.

## Accessibility

WCAG AA contrast on every text pair, visible focus, 44px tap targets, labels on every field, no flashing,
`prefers-reduced-motion` respected. Headlines shrink on phones so no word overflows at 320px.

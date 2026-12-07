# AI Club site design

Source of truth: **AI Club Brandbook v1** (Nov 2026) and its exports in `brand/`. If this file and the brandbook disagree, the brandbook wins.

Direction: dark "Pink Night" page, big Instrument Serif headlines, the full flame icon as the one loud element in the hero. Everything else stays quiet.

## Name

- "AI Club" in running text. "AI CLUB" only inside the logo.
- "La Salle Campus Barcelona" is the signature (signature lockup in the footer).
- Never "La Salle AI Club".
- Slogan: "This is not just a story, it's our future." Second half in pink italics.

## Colour (no others)

| Token | Value | Use on the site |
|---|---|---|
| `--aic-bg` | #141216 | Page background, buttons on cream |
| `--aic-surface` | #1F1B22 | WinterHack card, avatar tiles |
| `--aic-cream` | #F3EEE7 | Text on dark, Join section background |
| `--aic-muted` | #A29AA5 | Secondary text on dark |
| `--aic-pink` | #F2709C | Primary buttons, focus ring, dates, emphasis |
| `--aic-pink-deep` | #B83A66 | Pink on cream: emphasis, errors, focus ring in Join |
| `--aic-sage` | #C5D3BD | Details only (confetti) |
| `--aic-grey` | #6B6468 | Lines and input borders, never text on dark |

On cream, pink becomes deep pink (`.join` sets the on-cream roles). Text on pink is always night.

## Type

Self-hosted in `fonts/` (OFL), no Google Fonts link.

| Font | Use |
|---|---|
| Instrument Serif 400 (+ italic) | h1 to h3, "what we do" terms. Emphasis in pink italics |
| Geist | Body, buttons, labels in forms |
| Geist Mono 500, uppercase, 0.12em tracking | Dates, roles, tags |

| Use | Size |
|---|---|
| h1 | clamp(56px, 8.4vw, 112px), line height 0.95 |
| h2 | clamp(40px, 5.4vw, 64px) |
| h3 (event) | clamp(36px, 4.2vw, 56px) |
| lead | 19 to 22px |
| body | 17px / 1.6 |
| mono labels | 12 to 15px |

## Space and shape

Base 8 (brand tokens `--aic-space-1` to `-7`), plus 128px between sections (72px on phones). Content width 1240px. Left-aligned.
Cards 4px radius, buttons and chips are pills. No shadows, no gradients, no blur.

## Logo and Sparky

- **Sparky is the full flame icon (icon 2c), never the version with the gap and bar.**
- Logo: header uses the horizontal lockup, footer the lockup with signature, favicon the icon. Never redraw them.
- Sparky is built in `club.js` from the official path in `brand/.../icon/svg/ai-club-icon-2c-pink.svg`, unchanged
  except that the two eye pixels are drawn separately so they can move and blink. Without JS the official SVG shows.
- Where Sparky appears:
  - Hero: large, eyes follow the cursor, blinks, embers.
  - WinterHack: eyes follow the cursor, embers.
  - Workshops: eyes closed, two z's floating up.
  - Team: one Sparky per person in a brand colour (pink, cream or sage on night, deep pink on cream) with an accessory.
  - Join: the visitor picks colour and accessory. Jump and pixel confetti on submit.
- Accessories (glasses, headphones, cap, beanie, antenna) are pixel overlays on top, never part of the icon's shape.
  This goes against the brandbook's "don't add elements"; Lalal decided to have them anyway.
- Colours come only from the brand palette.

## Motion

- Eyes: move one pixel left, right or up toward the cursor, on every Sparky on screen.
- Blink: every 2.5 to 6.5 s, each Sparky on its own rhythm.
- Embers: loose pixels rising beside Sparky, like the particles on the posters (`data-embers="N"`).
- Bob: one stepped pixel up and back. Team Sparkies hop on hover.
- Reduced motion: no blink, gaze, bob, z's or confetti.

## Graphic elements

- Greek meander band above the footer, pink, drawn in CSS (not part of the logo).

## Components

- Primary button: pink, night text, 52px (44px in the header). Hover: cream.
- Dark button (on cream): night fill, cream text. Hover: deep pink.
- Lists (what we do, events): rows divided by grey lines, the WinterHack row raised on surface.
- Form: labels above inputs, 52px white inputs with grey border, errors in deep pink text under the field.
- Join form is a **preview** and sends nothing until the Microsoft Form link exists.

## Accessibility

WCAG AA contrast on every text pair, 3px focus ring (pink on dark, deep pink on cream), 44px tap targets, labels on every field, no flashing, `prefers-reduced-motion` respected.

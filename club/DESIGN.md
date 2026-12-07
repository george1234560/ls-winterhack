# La Salle AI Club design system

Direction: built from the club's own logo, a pixel flame with two eyes next to a narrow serif wordmark. The pixels give it character, the serif keeps it grown-up. The one loud element is the big pixel flame in the hero, which flickers like a game sprite and looks at your cursor. Everything else stays quiet.

## Color

| Token | Value | Role |
|---|---|---|
| --night | #16132B | Page background |
| --night-2 | #1E1A3A | Raised blocks: event card, avatars |
| --line | #322D57 | Borders and dividers |
| --text | #F2F0F5 | Main text on night |
| --muted | #ABA5C4 | Secondary text on night (7:1 contrast) |
| --pink | #FF4F8B | Primary buttons, focus ring, the flame and the join section |
| --ember | #FFB547 | Lit windows on the WinterHack card only |
| --ink | #16132B | Text on pink |

Pink is never used for body text on night. Text on pink is always --ink.

## Typography

- Headings: **Roboto Serif**, light (300), narrow (width 56% to 62%), close to the wordmark in the logo.
- Text: **Archivo**, 400, strong text 600.
- Both are self-hosted in `fonts/`, trimmed to Latin.
- Sentence case everywhere. No all-caps labels.

| Use | Size | Line height |
|---|---|---|
| h1 | clamp(88px, 15vw, 212px) | 0.84 |
| h2 | clamp(44px, 6.4vw, 88px) | 0.95 |
| h3 / event title | clamp(40px, 4.6vw, 64px) | 0.95 |
| list titles | 30px serif | 1.05 |
| lead | 19 to 22px | 1.45 |
| body | 17px | 1.6 |
| small | 15px | 1.5 |

## Spacing

8px base: 8, 16, 24, 32, 48, 64, 96, 144. Sections are 144px apart (96px on phones). Content width 1240px with a 20 to 64px gutter. Everything is left-aligned.

## Shape and depth

Buttons are pills (999px). Cards and inputs have a 4px radius. No shadows.

## Components

- Primary button: pink, ink text, 52px tall (44px in the header).
- Dark button: ink fill, used on pink backgrounds.
- Quiet link: underlined text.
- Lists (what we do, events): rows separated by lines, not cards.
- Team: square avatar with an initial, name, role.
- Form: labels above inputs, 52px inputs with a 2px ink border, errors in text under the field.

## Imagery

No photos, no icons, no stock. The pixel flame is drawn in code from the logo (16x16 cells). Respect reduced motion: the flame stays still.

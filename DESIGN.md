# Commons — Design Guidelines (v0.2)

The visual foundations for the Commons prototype. Use this as the source of truth when building or restyling screens.

- **Figma:** [Brand Guide → Design Guidelines page](https://www.figma.com/design/sNs61X1jt5uukq10GL61Es/Brand-Guide?node-id=48-3)
- **Logo source:** [Brand Guide, node 46:131](https://www.figma.com/design/sNs61X1jt5uukq10GL61Es/Brand-Guide?node-id=46-131)
- **Tokens:** live in `theme/tokens.css` (loaded after `styles.css`). The [CSS block](#css-tokens) below is a reference copy.
- **Visual redesign review (v0.2):** the review canvas that set the motion, faces, Dawn backgrounds and landing (Dec 2026).

---

## 01 — Brand keywords

How Commons should feel at every touchpoint.

| Keyword | In practice |
|---|---|
| Welcoming | Warm first impressions; never gatekept. |
| Inviting | Clear next steps that pull you in. |
| Trustworthy | Verified people, honest information. |
| Professional | Calm, credible, well organized. |
| Growth | Progress you can see and track. |
| Information | Clear, scannable, plain language. |
| Connections | People first; faces and names. |
| Community | Shared, public-good spaces. |
| Mentorship | Guidance from those a step ahead. |

## 02 — Logo

The wordmark: "Commons" in Pine, where the two "o"s are small faces: a Citron face and a Mist face wearing a graduation cap. The faces are reused across the product (see §09).

- **Use on:** Cream (primary) or White.
- **Clear space:** keep empty space equal to the height of the "C" on all sides.
- **Minimum size:** 96px wide on screen.
- **Don't:** place it on Mist (the cap disappears), on Citron, or on busy photos. Don't recolor it outside the palette, stretch it, rotate it or add shadows.

## 03 — Color

### Core palette

| Token | Hex | Role | Use for |
|---|---|---|---|
| Pine | `#344847` | Primary · ink | Text, logo, primary buttons, icons |
| Cream | `#F5F4EE` | Base · background | Page backgrounds, large calm surfaces. The warmer `#F5F4D8` is now `cream-300`, used in gradients |
| Mist | `#B2C2CF` | Secondary · surface | Cards, tags, selected states, info callouts |
| Citron | `#D1C406` | Accent · highlight | Key CTAs, badges, progress, "new". Use sparingly |

**Suggested proportion:** Cream 60% · Pine 25% · Mist 10% · Citron 5%.

### Accessible pairings (WCAG 2.x)

| Pairing | Contrast | Verdict |
|---|---|---|
| Pine on Cream | 8.7:1 | AAA |
| Cream on Pine | 8.7:1 | AAA |
| Pine on Citron | 5.4:1 | AA |
| Pine on Mist | 5.3:1 | AA |
| Citron on Cream | 1.6:1 | **Fail.** Fill only, never text. Use `citron-700` for accent text. |

### Tints & neutrals

| Token | Hex | Use for |
|---|---|---|
| `pine-900` | `#344847` | Primary text, icons, primary buttons |
| `pine-700` | `#506261` | Secondary text, hover on Pine buttons |
| `pine-600` | `#647171` | Muted text, captions (4.5:1 on Cream) |
| `pine-400` | `#A4ADAC` | Placeholder, disabled text and icons |
| `pine-200` | `#D2D7D7` | Strong border, input border |
| `pine-100` | `#E7E9E9` | Default border, dividers |
| `pine-50` | `#F5F6F6` | Subtle fill, row hover |
| `mist-500` | `#B2C2CF` | Selected state, tag fill |
| `mist-200` | `#E7ECEF` | Info surface, secondary card |
| `mist-100` | `#F3F5F6` | Hover on surfaces |
| `cream-500` | `#F5F4EE` | Page background |
| `cream-300` | `#F5F4D8` | Warm tint in Dawn gradients |
| `cream-100` | `#FDFCF9` | Alternate section background, card fill |
| `citron-500` | `#D1C406` | Accent fill only |
| `citron-700` | `#756E03` | Accent as text or links on light backgrounds (4.7:1 on Cream) |

Text on Cream or White: use `pine-900`, `pine-700` or `pine-600` only. `pine-400` and lighter are for non-essential or disabled content.

### Status colors

Each status color has a text color (`-fg`) and a background (`-bg`). The `-fg` color passes AA on both its own `-bg` and on Cream.

| Status | `-fg` | `-bg` | Example |
|---|---|---|---|
| success | `#467350` | `#E4EEE3` | Registered · Verified |
| warning | `#866700` | `#F7F0C9` | Deadline in 3 days |
| error | `#A9473A` | `#F7E3DE` | Missing required document |
| info | `#3F607C` | `#E0E7EC` | Recording available |

Don't rely on color alone: pair status color with an icon or label.

## 04 — Typography

**Instrument Sans** speaks (headings, body, UI). **Space Mono** labels (tags, eyebrows, subtitles, dates, data).

Load from Google Fonts:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
```

| Style | Font | Weight | Size / line height | Tracking | Example |
|---|---|---|---|---|---|
| Display | Instrument Sans | 600 | 48 / 53 | −2% | Find your people. |
| H1 | Instrument Sans | 600 | 32 / 37 | −1% | Meridian Scholars info session |
| H2 | Instrument Sans | 600 | 22 / 28 | −1% | Upcoming events for you |
| H3 | Instrument Sans | 600 | 17 / 22 | 0 | Ask a mentor |
| Body | Instrument Sans | 400 | 15 / 23 | 0 | Hear from verified students… |
| Small | Instrument Sans | 400 | 13 / 19 | 0 | Hosted by Bright Futures · Verified org |
| Subtitle | Space Mono | 400 | 14 / 20 | 0 | Thursday, March 18 · 6:00 PM |
| Tag | Space Mono | 700 | 11 / 13 | +6%, UPPERCASE | SCHOLARSHIP · FREE · VIRTUAL |

## 05 — Spacing

A 4px base grid. Pick from the scale; no one-off values.

| Token | px | Use for |
|---|---|---|
| `space-1` | 4 | Icon to label, tight inline gaps |
| `space-2` | 8 | Chip padding, gaps inside a control |
| `space-3` | 12 | Gap between related items in a list |
| `space-4` | 16 | Card padding (compact), form field gaps |
| `space-5` | 24 | Card padding (default), grid gutters |
| `space-6` | 32 | Between groups inside a section |
| `space-7` | 48 | Between sections on a page |
| `space-8` | 64 | Large section breaks |
| `space-9` | 96 | Page top / hero padding |

- **Layout:** content max width 1200px. Page side padding is 20px on mobile and 32px at 768px and up.
- **Proximity:** related items sit closer than unrelated ones. Inside a card, use `space-4` or less; between cards, `space-5` or more.
- **Touch targets:** interactive elements are at least 44×44px, even when they look smaller.

## 06 — Corner radius

Soft, never bubbly. Four values only.

| Token | px | Use for |
|---|---|---|
| `radius-xs` | 4 | Checkboxes, tooltips, small badges |
| `radius-sm` | 8 | Buttons, inputs, banners, menu items |
| `radius-md` | 16 | Cards, modals, image thumbnails |
| `radius-full` | 999 | Tags, pills, avatars, segmented controls |

Nested corners: inner radius = outer radius − padding. For example, a 16px-radius card with 8px padding holds 8px-radius items.

## 07 — Elevation & effects

Mostly flat. Shadows are only for things that float above the page.

| Token | Use for | Value |
|---|---|---|
| `elevation-0` · Flat | Almost everything: cards, inputs, list rows, sections | No shadow; `1px solid pine-100` border or a tint change |
| `elevation-1` · Overlay | Dropdowns, popovers, menus, toasts, active segment in a toggle | `0 1px 2px rgba(52,72,71,.06), 0 4px 16px rgba(52,72,71,.08)` |
| `elevation-2` · Modal | Dialogs and sheets | `0 16px 48px rgba(52,72,71,.16)` + Pine scrim at 40% |

- **Shadow color:** always tinted Pine `rgb(52,72,71)`, never pure black.
- **Sticky header:** Cream at 88% with a 10px backdrop blur; a `pine-100` bottom border appears once the page is scrolled.
- **Gradients and grain: backgrounds and moments only.** The grainy Dawn gradient (`--grad-dawn`, `--grad-orbit` plus `--grain`) is allowed on page backgrounds (the landing page) and on success moments (onboarding splash, RSVP glow, the next-step line). Never on cards, forms, lists, buttons or text.
- **No other effects:** no glows, inner shadows or glass on content. Hover is a tint change (`pine-50` / `mist-100`), not a lift.

## 08 — Motion

Motion confirms what the user did. It is never decoration on things people do many times a day.

| Token | Value | Use for |
|---|---|---|
| `--ease-out` | `cubic-bezier(.23,1,.32,1)` | Anything entering: modals, toasts, page entry |
| `--ease-in-out` | `cubic-bezier(.77,0,.175,1)` | Things moving or drawing on screen (hairlines, progress lines) |
| `--ease-spring` | `cubic-bezier(.34,1.45,.64,1)` | The face popping in. Rare moments only |
| `--dur-press` | 140ms | Button press: `scale(.97)` on `:active` |
| `--dur-ui` | 200ms | Modals, small state changes |
| `--dur-enter` | 320ms | Toast enter (exit is faster, 180ms) |
| `--dur-moment` | 900ms | Success moments (bloom, ring pulse) |

- **Rules:** animate `transform` and `opacity` (a little `blur` to mask crossfades). UI motion stays under 300ms. Enter with ease-out, never ease-in. No animation on keyboard-repeated actions. Hover effects only under `@media (hover:hover) and (pointer:fine)`.
- **Success moments** go through one function, `window.celebrate(kind, arg)` in `theme/motion.js`:
  - `"onboard"`: a full-screen "Get ready to begin" splash (Dawn gradient, hairlines drawing on, the simple face, your picks). About 2s; tap or any key skips.
  - `"rsvp"`: a quick (~1.4s) "You're going." splash in the same language as onboarding, then a thin ring pulse and a soft Citron/Mist glow behind the registration box. Call it after the re-render.
  - `"next"` (with the clicked link): the arrow blur-crossfades to a check and a thin Dawn line draws along the card.
- **Re-render safety:** `render()` replaces `#app` on every change, so celebrations live outside `#app` (or on elements the next render replaces). Page entry runs only on `hashchange`.
- **Presentation enhancer** (`theme/enhance.js`, no `app.js` changes): onboarding steps slide and fade in their direction and the progress segment grows; the pressed chip, option or follow button eases into its new state without changing size; cards below the fold fade up as you scroll; filtered results refresh softly; Discover gets a Dawn banner with hairline art. It keys off existing classes, so new screens built from those classes inherit it.
- **Reduced motion:** movement is removed; fades stay.

## 09 — Faces, icons and line art

- **Icons:** the Feather-style set in `ICONS`, drawn at a 1.5 stroke with round caps and joins (set in `theme/components.css`). Sizes 16 / 20 / 24.
- **Faces:** the logo's "o" faces, built by `window.CommonsFace({ color, expr, hat, mate, size })` in `theme/faces.js`. Colors citron, mist, pine; expressions glance, happy, o, wink, smirk; hats cap, beanie, beret, party, bucket; companions ring (dashed offset), tri, dot. Use them in success states, empty and loading states, and avatar placeholders (`avatar()` returns a face). Not on the landing page.
- **Line art and floating compositions (Dawn · Axis):** thin 1.25px round-capped lines; mostly outlines with at most one filled, grainy shape per composition; shapes sit on a line or where lines cross. Simple geometry only: circle, quarter, triangle, line, dot. **No semicircles, arches or half-moons in floating compositions or on the landing page.** No flowers, blobs or sparkles.
- **Event tags:** show one tag per category (Decision, Community, Interest) next to the topic, format and host; the rest sit behind a "+N more" button that opens a panel grouped by category.
- **Long choice lists:** show the first 8 plus every selected choice, with "Show all N". Long lists of organizations are a two-column board, and multi-step flows keep Back / Continue in a sticky bar.
- **Landing (signed-out `#/`):** an elliptical orbit of photos and simple circles, wider than tall and sized from the viewport so it never crosses the headline (on narrow or short screens it stacks above the copy). Every construction line runs from one component to another (tangent "belts", chords, short dashed links) and never ends in empty space or at the screen edge.

## 10 — Building UI that inherits the redesign

For feature work after the redesign merges:

1. Use the tokens in `theme/tokens.css` (brand names, not the legacy `--ink`/`--line` aliases).
2. Reuse existing classes (`.btn`, `.chip`, `.status-tag`, `.card`, `.page-head`, `.empty`); they pick up the unified look automatically.
3. For a new success state, call `window.celebrate?.("…")` instead of writing a one-off animation.
4. Avoid new inline `style=` attributes. When you touch a line that already has one, move it to a class ("clean on touch").
5. Don't edit `theme/*` in a feature PR unless the feature needs a new token or moment; say so in the PR if you do.

---

## CSS tokens

Reference copy. The live tokens (including motion, gradients, grain and faces) are in `theme/tokens.css`, which overrides these values.

```css
:root{
  /* core */
  --pine:#344847; --cream:#F5F4D8; --mist:#B2C2CF; --citron:#D1C406; --white:#FFFFFF;

  /* tints & neutrals */
  --pine-900:#344847; --pine-700:#506261; --pine-600:#647171; --pine-400:#A4ADAC;
  --pine-200:#D2D7D7; --pine-100:#E7E9E9; --pine-50:#F5F6F6;
  --mist-500:#B2C2CF; --mist-200:#E0E7EC; --mist-100:#F0F3F5;
  --cream-500:#F5F4D8; --cream-100:#FCFCF3;
  --citron-500:#D1C406; --citron-700:#756E03;

  /* status */
  --success-fg:#467350; --success-bg:#E4EEE3;
  --warning-fg:#866700; --warning-bg:#F7F0C9;
  --error-fg:#A9473A;   --error-bg:#F7E3DE;
  --info-fg:#3F607C;    --info-bg:#E0E7EC;

  /* semantic aliases */
  --bg:var(--cream-500); --surface:var(--white); --surface-alt:var(--cream-100);
  --text:var(--pine-900); --text-2:var(--pine-700); --text-muted:var(--pine-600); --text-disabled:var(--pine-400);
  --border:var(--pine-100); --border-strong:var(--pine-200);
  --accent:var(--citron-500); --accent-text:var(--citron-700);
  --focus:var(--pine-900);

  /* type */
  --font-sans:"Instrument Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --font-mono:"Space Mono",ui-monospace,SFMono-Regular,Menlo,monospace;

  /* spacing */
  --space-1:4px; --space-2:8px; --space-3:12px; --space-4:16px; --space-5:24px;
  --space-6:32px; --space-7:48px; --space-8:64px; --space-9:96px;

  /* radius */
  --radius-xs:4px; --radius-sm:8px; --radius-md:16px; --radius-full:999px;

  /* elevation */
  --elevation-0:none;
  --elevation-1:0 1px 2px rgba(52,72,71,.06),0 4px 16px rgba(52,72,71,.08);
  --elevation-2:0 16px 48px rgba(52,72,71,.16);
  --scrim:rgba(52,72,71,.40);
}
```

## Next up

States (hover, pressed, disabled, focus) · components (button, tag, verified badge, card, input) · voice & tone.

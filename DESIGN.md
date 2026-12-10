# Commons — Design Guidelines (v0.1)

The visual foundations for the Commons prototype. Use this as the source of truth when building or restyling screens.

- **Figma:** [Brand Guide → Design Guidelines page](https://www.figma.com/design/sNs61X1jt5uukq10GL61Es/Brand-Guide?node-id=48-3)
- **Logo source:** [Brand Guide, node 46:131](https://www.figma.com/design/sNs61X1jt5uukq10GL61Es/Brand-Guide?node-id=46-131)
- **Tokens:** copy the [CSS block](#css-tokens) at the bottom into `styles.css`.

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

The wordmark: a book and a graduation cap inside the name. It's Pine with Citron and Mist details.

- **Use on:** Cream (primary) or White.
- **Clear space:** keep empty space equal to the height of the "C" on all sides.
- **Minimum size:** 96px wide on screen.
- **Don't:** place it on Mist (the cap disappears), on Citron, or on busy photos. Don't recolor it outside the palette, stretch it, rotate it or add shadows.

## 03 — Color

### Core palette

| Token | Hex | Role | Use for |
|---|---|---|---|
| Pine | `#344847` | Primary · ink | Text, logo, primary buttons, icons |
| Cream | `#F5F4D8` | Base · background | Page backgrounds, large calm surfaces |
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
| `mist-200` | `#E0E7EC` | Info surface, secondary card |
| `mist-100` | `#F0F3F5` | Hover on surfaces |
| `cream-500` | `#F5F4D8` | Page background |
| `cream-100` | `#FCFCF3` | Alternate section background |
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
- **No other effects:** no gradients, glows, inner shadows or glass on content. Hover is a tint change (`pine-50` / `mist-100`), not a lift.

---

## CSS tokens

Paste into the top of `styles.css`.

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

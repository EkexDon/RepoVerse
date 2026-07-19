# Design System

## Foundations

GitForge is dark-first, spatial, and calm. Glass is reserved for controls over rich scenes; text and data remain solid, high-contrast layers. Light mode substitutes atmospheric depth with neutral surfaces rather than inverting every effect.

## Semantic tokens

| Token | Dark use | Light use |
| --- | --- | --- |
| `surface.canvas` | Near-black blue universe | Cool near-white canvas |
| `surface.panel` | Opaque navy panel | White panel |
| `surface.glass` | Translucent blue-black, backed by solid fallback | Translucent white, backed by solid fallback |
| `text.primary` | High-emphasis white | Ink |
| `text.secondary` | Muted blue-gray | Slate |
| `action.primary` | Electric violet | Deep indigo |
| `status.positive` | Mint | Deep green |
| `status.warning` | Amber | Brown-gold |
| `status.negative` | Coral | Deep red |

All foreground/background combinations used for text meet WCAG 2.2 AA (4.5:1 normal, 3:1 large). Color never carries status without icon/text support.

## Type and layout

- Display: geometric variable sans, 48–80px desktop / 36–52px mobile; reserve for short cinematic statements.
- Heading: 24–40px with compact tracking; body: 16px minimum with 1.5 line height.
- Numeric: tabular numerals for metrics and timelines.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Radius: 8 control, 12 panel, 20 modal/sheet, full pill.
- Content max-width: 1280px; touch targets: 44×44px minimum.

## Components

| Component | Required states |
| --- | --- |
| Button | default, hover, pressed, focus-visible, disabled, loading |
| Input / command palette | empty, populated, active, error, disabled, results-empty |
| Dialog / sheet | opening, open, closing, focus trapped, destructive confirmation |
| Panel | solid, glass, selected, loading, error, compact |
| Metric | pending, current, unavailable, trend-up, trend-down |
| Tooltip | mouse hover, keyboard focus, touch disclosure |
| Chart | loading, no data, filtered, comparison, accessible table alternative |
| Repository object | idle, hover, focus, selected, unavailable, frozen |
| Achievement | locked, earned, newly-earned, hidden |

## Data visualization

Language color tokens are stable per language, contrast-tested against surfaces, and paired with labels. Activity uses sequential luminance and shape/label alternatives. Positive/negative change uses both direction glyphs and text.

## Iconography and imagery

Use a single 2px rounded-stroke icon set. Icons are labelled when unfamiliar. Decorative stars/particles are hidden from assistive technology; scene controls live in semantic HTML.

## Light mode strategy

Maintain the same hierarchy with lower bloom, subtle shadows, opaque panel minimums, and no reliance on blur for legibility. Respect system preference initially, then persist explicit choice.

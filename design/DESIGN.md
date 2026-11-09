---
name: International Flagship Hospitality
colors:
  surface: '#f8f9fa'
  surface-dim: '#d9dadb'
  surface-bright: '#f8f9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f5'
  surface-container: '#edeeef'
  surface-container-high: '#e7e8e9'
  surface-container-highest: '#e1e3e4'
  on-surface: '#191c1d'
  on-surface-variant: '#45464c'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f2'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e73'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839a'
  inverse-primary: '#bfc6df'
  secondary: '#725b38'
  on-secondary: '#ffffff'
  secondary-container: '#fedeb2'
  on-secondary-container: '#78603e'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#111c2c'
  on-tertiary-container: '#798499'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe2fb'
  primary-fixed-dim: '#bfc6df'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465b'
  secondary-fixed: '#fedeb2'
  secondary-fixed-dim: '#e0c298'
  on-secondary-fixed: '#281800'
  on-secondary-fixed-variant: '#584323'
  tertiary-fixed: '#d8e3fa'
  tertiary-fixed-dim: '#bcc7dd'
  on-tertiary-fixed: '#111c2c'
  on-tertiary-fixed-variant: '#3c475a'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
typography:
  display-hero:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-hero-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.06em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 3rem
  margin-mobile: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style
The design system embodies the understated prestige, precision, and global assurance of world-class flagship hospitality. Designed for discerning travelers, loyalty members, and enterprise clientele, the interface delivers calm authority, architectural clarity, and frictionless utility.

The aesthetic fuses **Corporate Modernism** with **Architectural Minimalism**:
- Generous breathing room, structural alignment, and intentional negative space replace decorative clutter.
- High-contrast visual hierarchy provides immediate scannability across booking engines, suite selections, and itinerary dashboards.
- Crisp hairline borders and deep midnight tones create an executive, dependable atmosphere punctuated by warm metallic sand accents for moments of reward and confirmation.

## Colors
The palette balances institutional authority with tailored warmth:

- **Primary (`#0B1325`)**: Deep Navy Slate anchor. Used for primary interactive actions, high-emphasis text, architectural header bands, and confident focal points.
- **Secondary (`#C5A880`)**: Warm Champagne Sand. Applied with restraint for loyalty tiers, booking badges, active states, key conversion highlights, and luxury touchpoints.
- **Tertiary (`#4A5568`)**: Slate Neutral. Serves supporting metadata, secondary icons, and structural divider lines.
- **Neutral (`#F8F9FA`)**: Crisp Ivory Alabaster. The base canvas tone, offering pristine optical contrast without harsh starkness.
- **Surface Elevation Layers**:
  - `surface-base`: `#F8F9FA`
  - `surface-card`: `#FFFFFF`
  - `surface-elevated`: `#FFFFFF`
  - `border-hairline`: `rgba(11, 19, 37, 0.08)`
  - `border-accent`: `rgba(197, 168, 128, 0.35)`

## Typography
Typography balances crisp geometric authority with rigorous legibility.

- **Plus Jakarta Sans** leads headlines and editorial section markers. Its structured apertures deliver clean modernism suited for luxury hospitality branding.
- **Inter** executes functional UI, data-dense itinerary rows, booking rates, and body content with zero distraction and perfect vertical metrics.
- Small uppercase metadata tracking (`label-sm`, `label-md`) introduces tailored, architectural refinement for room tags, status indicators, and amenity badges.

## Layout & Spacing
The layout follows a disciplined 12-column responsive grid anchored by generous borders and consistent rhythm:

- **Desktop (1200px+)**: 12 columns, `margin: 3rem`, `gutter: 1.5rem`, maximum container constraint of `1360px` centered.
- **Tablet (768px - 1199px)**: 8 columns, `margin: 2rem`, `gutter: 1.25rem`.
- **Mobile (320px - 767px)**: 4 columns, `margin-mobile: 1.25rem`, `gutter-mobile: 1rem`. Fluid vertical stacking for multi-step booking modules and room cards.

Whitespace acts as a prestige indicator: components prioritize larger internal padding (`space-lg`, `space-xl`) over dense clutter, ensuring visual serenity during complex transaction flows.

## Elevation & Depth
Depth is constructed through subtle optical separation, precise borders, and diffused ambient light rather than aggressive drop shadows.

- **Level 0 (Flat)**: Pure white `#FFFFFF` or off-white canvas `#F8F9FA` with a `1px` stroke of `rgba(11, 19, 37, 0.08)`.
- **Level 1 (Cards, Selectors)**: `box-shadow: 0 1px 3px rgba(11, 19, 37, 0.04), 0 6px 16px rgba(11, 19, 37, 0.03)` with a hairline border `1px solid rgba(11, 19, 37, 0.06)`.
- **Level 2 (Dropdowns, Popovers, Floating Bars)**: `box-shadow: 0 4px 12px rgba(11, 19, 37, 0.06), 0 16px 32px rgba(11, 19, 37, 0.06)`.
- **Level 3 (Modal Overlays, Reservation Drawers)**: `box-shadow: 0 24px 48px -12px rgba(11, 19, 37, 0.18)` against a navy-tinted backdrop scrim (`rgba(11, 19, 37, 0.6)` with `4px` blur).

## Shapes
A disciplined **soft geometric language** (`roundedness: 1`) reflects structural architectural framing:

- Base interactive items (inputs, buttons, segmented controls): `4px` (`0.25rem`) radius.
- Standard structural surfaces (room cards, reservation tiles): `8px` (`0.5rem`) radius via `rounded-lg`.
- Modals, prominent booking bars, and bottom sheets: `12px` (`0.75rem`) radius via `rounded-xl`.
- Avoid playful pill silhouettes or overly circular forms; retain rectangular precision and deliberate corners.

## Components

### Buttons
- **Primary**: Solid Deep Navy (`#0B1325`) background, `#FFFFFF` text, `4px` corner radius. Interactive hover shifts to `#16223B`.
- **Secondary / Gold**: Sand Accent (`#C5A880`) background with `#0B1325` text for high-value membership actions. Hover shifts to `#B8996F`.
- **Outline**: `1px solid rgba(11, 19, 37, 0.2)` with `#0B1325` text; transparent surface transitioning to `rgba(11, 19, 37, 0.04)` on hover.

### Inputs & Date Selectors
- Background `#FFFFFF`, border `1px solid rgba(11, 19, 37, 0.15)`, radius `4px`.
- Active focus state: `1px solid #0B1325` accompanied by an understated `2px` focus ring of `rgba(11, 19, 37, 0.08)`.
- Floating labels in `label-sm` uppercase styling for clear field identity.

### Cards & Room Suites
- White surface, `1px` structural hairline border (`rgba(11, 19, 37, 0.08)`), `8px` corner radius (`rounded-lg`).
- Edge-to-edge photography with an subtle inner gradient overlay for image legibility.
- Structured tabular breakdown for amenities, cancellation rules, and currency toggles.

### Chips & Loyalty Badges
- Compact padding (`0.25rem 0.625rem`), uppercase `label-sm` tracking.
- Loyalty Tier Chips use pale gold surfaces (`rgba(197, 168, 128, 0.15)`) with a refined `#8B6D43` label and hairline gold stroke.

### Booking Bar (Flagship Pattern)
- Multi-segment horizontal ribbon spanning destination, dates, and guests.
- Segmented internal vertical hair dividers (`1px solid rgba(11, 19, 37, 0.08)`).
- Anchored with a solid Deep Navy primary search trigger.
---
name: "Evently Design System"
description: "Warm, editorial, and trustworthy light-mode design system for the Evently event discovery, ticket booking, and administration platform."
---

## Overview

Evently is a refined, human-centered event ticket booking platform designed to make discovering local experiences and managing events feel effortless and trustworthy. The aesthetic pairs editorial warmth—anchored by a warm ivory canvas, crisp white surfaces, and subtle parchment borders—with the grounded authority of deep forest green and restrained muted amber accents.

- **Customer Experience:** Welcoming, editorial, and unhurried, using generous whitespace, natural event photography, and restrained serif display headings.
- **Administrator Dashboard:** Structured, scannable, and efficient, sharing the exact same palette, typography, and component language without unnecessary charts or visual clutter.
- **Theme Polarity:** Consistent light mode only. No dark mode, no purple-blue gradients, no glassmorphism, no neon glows, and no heavy drop shadows.

## Colors

The color system is built on a warm ivory ground (`#F7F6F1`) and crisp white content surfaces (`#FFFFFF`), grounded by deep forest green (`#253C35`) for primary actions and active navigation. Muted amber (`#D9A66C`) is reserved sparingly for small highlights and selected details.

- **Primary & Secondary:** Forest green (`#253C35`) and secondary dark green (`#354D43`) anchor primary buttons, active navigation states, and key interactive controls.
- **Surfaces & Borders:** Warm ivory (`#F7F6F1`) serves as the page background, white (`#FFFFFF`) for cards, forms, and modals, muted surface (`#EFEEE7`) for subtle table headers and secondary containers, and `#E7E4DC` for hairline borders.
- **Text:** Charcoal (`#252923`) for headings and body copy; muted grey (`#77766E`) for metadata, descriptions, and secondary labels.
- **Semantic Status:** Forest-tinted green (`#47785C`), terracotta red (`#B6534B`), and warm ochre (`#C28B43`) are used strictly for meaningful feedback (Confirmed, Cancelled, Sold Out, Warnings, and Validation).

```yaml
colors:
  primary: "#253C35"
  on-primary: "#FFFFFF"
  primary-hover: "#354D43"
  secondary: "#354D43"
  on-secondary: "#FFFFFF"
  accent: "#D9A66C"
  on-accent: "#252923"
  background: "#F7F6F1"
  on-background: "#252923"
  surface: "#FFFFFF"
  on-surface: "#252923"
  surface-muted: "#EFEEE7"
  on-surface-muted: "#252923"
  text-secondary: "#77766E"
  border: "#E7E4DC"
  border-strong: "#C7C7C2"
  success: "#47785C"
  on-success: "#FFFFFF"
  success-container: "#EAF2ED"
  on-success-container: "#253C35"
  error: "#B6534B"
  on-error: "#FFFFFF"
  error-container: "#F9ECEB"
  on-error-container: "#7A2E28"
  warning: "#C28B43"
  on-warning: "#252923"
  warning-container: "#FAF2E6"
  on-warning-container: "#5C3D14"
```

## Typography

**DM Sans** is the primary typeface across all UI controls, navigation, forms, tables, and body copy. **Playfair Display** is reserved exclusively for selected large editorial headings (such as the homepage hero and key editorial titles) to add warmth and personality without sacrificing clarity.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 48px
    fontWeight: 600
    lineHeight: 54px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.015em
  headline-editorial:
    fontFamily: "Playfair Display"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.015em
  headline-editorial-mobile:
    fontFamily: "Playfair Display"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: "DM Sans"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: "DM Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.01em
  title-md:
    fontFamily: "DM Sans"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
  body-sm:
    fontFamily: "DM Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.02em
```

## Layout & Spacing

The layout uses a centered maximum-width container (`1200px` for customer discovery pages, `1280px` fluid workspace for the admin dashboard) built on an **8px spacing system** (with a 4px half-step for micro-adjustments).

- **Customer Grid:** 3-column maximum event grid on desktop (`1440px` / `1280px`), 2-column on tablet (`768px`), and 1-column on mobile (`375px`).
- **Admin Shell:** Narrow fixed left sidebar (`240px`) on desktop collapsing into a clean slide-over drawer on mobile, paired with a compact top header bar.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
```

## Elevation & Depth

Evently uses a **flat, border-led hierarchy** rather than heavy drop shadows. Cards, tables, and form containers sit on white (`#FFFFFF`) against the warm ivory (`#F7F6F1`) background, separated by subtle `1px solid #E7E4DC` borders. Modals and confirmation dialogs use a crisp `1px` border with a very soft, restrained ambient shadow only when floating over a dimmed backdrop.

## Shapes

Corner radii are small, restrained, and consistent across both interfaces. Avoid excessive pill-shaped containers except for small status badges.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Motion is subtle, fast, and purposeful. Interactive state transitions (button hovers, focus rings, border shifts) resolve quickly without layout-shifting animations.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, clear, and human. Avoid buzzwords ("Reimagine", "Seamlessly", "Elevate") or robotic system phrasing.
- **Capitalization:** Sentence case for headings, buttons, navigation items, and form labels.
- **Action Labels:** Use clear verb phrases ("Book tickets", "View details", "Add new event", "Save changes", "Cancel booking").
- **Numbers & Dates:** Format currency cleanly (`$48.00` or `$48`), dates in readable human format (`Sat, Oct 24 · 7:30 PM`), and use `tabular-nums` in tables, seat counts, and booking summaries.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`

---
name: "QTTs — ¿Qué tan tico sos?"
description: "Tactile, playful Costa Rican trivia game design system rooted in deep flag navy, crimson action buttons, and warm yigüirro gold."
---

## Overview

**QTTs** (*¿Qué tan tico sos?*) is a fast-paced Costa Rican culture and slang trivia game accompanied by its yigüirro bird mascot. The visual language pairs a **Tactile Arcade** feel—chunky, pressable 3D-bevel buttons and crisp card surfaces—with **Costa Rican Civic Pride**: deep flag navy as the canvas, crimson red for primary actions, crisp white typography, and warm golden-amber accents drawn from the mascot's beak and chest.

## Colors

The palette preserves the game's signature deep Costa Rican navy canvas while introducing tonal navy surface tiers so cards, inputs, and progress indicators separate cleanly without harsh borders. Crimson red is reserved strictly for primary calls to action and destructive/retry moments; warm gold highlights streaks, points, and hints.

```yaml
colors:
  primary: "#CE1126"
  on-primary: "#FFFFFF"
  primary-container: "#8F0A19"
  on-primary-container: "#FFE5E8"
  secondary: "#16439E"
  on-secondary: "#FFFFFF"
  secondary-container: "#0B307A"
  on-secondary-container: "#DCE6FF"
  accent: "#F5A623"
  on-accent: "#1A1100"
  surface: "#00215E"
  surface-container-low: "#072B73"
  surface-container: "#0E378A"
  surface-container-high: "#16439E"
  surface-container-highest: "#1F51B5"
  on-surface: "#FFFFFF"
  on-surface-variant: "#C7D6FA"
  outline: "#4973CC"
  outline-variant: "#264B99"
  input-surface: "#FFFFFF"
  on-input-surface: "#0F172A"
  success: "#15803D"
  on-success: "#FFFFFF"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
```

## Typography

**Boogaloo** brings friendly, energetic arcade personality to titles, scores, and question prompts. **Capriola** handles UI copy, answer inputs, and form labels with open, rounded counters that stay legible at small sizes. **Space Mono** is used for question IDs (`q1`), numeric counters, and tabular scores.

```yaml
typography:
  display-lg:
    fontFamily: "Boogaloo"
    fontSize: 48px
    fontWeight: 400
    lineHeight: 52px
    letterSpacing: 0px
  display-lg-mobile:
    fontFamily: "Boogaloo"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Boogaloo"
    fontSize: 34px
    fontWeight: 400
    lineHeight: 40px
    letterSpacing: 0px
  headline-lg-mobile:
    fontFamily: "Boogaloo"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Boogaloo"
    fontSize: 26px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Capriola"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Capriola"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Capriola"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Capriola"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Capriola"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Capriola"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.6px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first centered single-column layout (`max-w-md` on gameplay screens, `max-w-2xl` on the local question editor) built on a strict `4px`/`8px` spacing scale. Keep generous breathing room around the mascot and primary question card so the player's eye lands immediately on the prompt and action buttons.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 20px
```

## Elevation & Depth

Hierarchy relies on **tonal navy surface stepping** (`surface` → `surface-container` → `surface-container-high`) paired with subtle `1px` `outline-variant` borders. Interactive primary and secondary buttons use a tactile `4px` bottom lip (`border-b-4 border-primary-container`) that depresses on `:active` to give arcade-button feedback.

## Shapes

Generous, friendly pill and card radii reinforce the playful game tone. Cards use `lg` (`20px`) or `xl` (`28px`), inputs use `md` (`14px`), and primary buttons and status chips use `md` (`14px`) or `full` (`9999px`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 14px
  lg: 20px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel snappy and tactile. Button presses translate downward `2px` in `100ms`, while cards and hint banners enter with a smooth `220ms` deceleration curve. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  button-press:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  card-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, colloquial Costa Rican *voseo* (*"¿Qué tan tico sos?"*, *"Jugá"*, *"Completá la frase"*, *"Pedir pista"*). Friendly and encouraging without cheesy clichés.
- **Capitalisation:** Sentence case for headings, buttons, and form labels; uppercase only for compact category/mode eyebrows (`COMPLETÁ LA FRASE`).
- **Labels:** Action verbs on buttons (`Jugar como invitado`, `Pedir pista`, `Responder`, `Otra racha`, `Guardar cambios`).
- **Numbers:** Tabular numerals (`tabular-nums`) for scores, streak levels, and question IDs.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`

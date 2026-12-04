# CONTRACT — DESIGN TOKENS v1.3 (frozen)

**Changelog v1.3 (2026-12-04, eval round 2):** display type now uses the **UI family** (Plus Jakarta
Sans) at the same size/weight (E3 = E4) — Fraunces was removed from the bundle; the navigation rail
narrows from 232 px to **176 px** (E1); panel content is shrink-safe (`min-w-0`, wrapping code, no
horizontal clipping in the coach) (E2).

**Changelog v1.2 (2026-12-04, eval E1–E3):** UI face Inter → **Plus Jakarta Sans** (400–700, wider
x-height, sturdier at 13–15 px); display Instrument Serif → **Fraunces** (variable 400–700 + optical
size) so headlines carry weight instead of hairlines; body weight 420, display 600, labels 600.
Accent is now a **palette system** — teal (default), indigo, plum, forest, each with a dark-mode
variant; orange is no longer the default. All palettes pass WCAG AA (see `pnpm check:contrast`).

**Changelog v1.1 (2026-12-04):** measured WCAG contrast and corrected two text tokens plus added a
control-boundary token. `--muted` light `#7C6F62 → #736658` (4.83:1 on `--surface-2`),
`--warn` light `#9A6410 → #8F5C0D` (4.81:1 on `--warn-soft`), new `--control-line`
(light `#A08B70`, dark `#7C6A57`) at ≥3:1 for inputs and secondary buttons (WCAG 1.4.11).
Audit: `pnpm check:contrast`.

Direction: **Data workbench** (human-approved 2026-12-04, Q-04). Warm neutral paper, editorial
display type over dense sans UI, one rust accent, real dark mode. Tokens are CSS custom properties
on `:root`; Tailwind v4 maps them via `@theme` so utilities stay semantic.

## Color — light

| Token | Value | Use |
|---|---|---|
| `--paper` | `#FAF6EF` | app background |
| `--surface` | `#FFFFFF` | cards, panels, editor |
| `--surface-2` | `#F4EEE5` | insets, table header, hover |
| `--surface-3` | `#EDE4D8` | pressed, code background |
| `--ink` | `#1A1512` | primary text |
| `--ink-2` | `#4B4139` | secondary text |
| `--muted` | `#736658` | meta, captions |
| `--line` | `#E5D9C9` | hairlines |
| `--line-2` | `#D3C2AC` | strong decorative borders |
| `--control-line` | `#A08B70` | input / secondary-button boundary (≥3:1) |
| `--accent` | `#B4441C` | primary action, active nav, focus |
| `--accent-2` | `#8F3515` | hover/pressed |
| `--accent-ink` | `#FFF7F1` | text on accent |
| `--accent-soft` | `#F7E3D6` | selected row, hint chip |
| `--ok` / `--ok-soft` | `#2E6B4F` / `#E3F0E8` | pass, independent |
| `--warn` / `--warn-soft` | `#8F5C0D` / `#F8EBD2` | assisted pass, truncation |
| `--err` / `--err-soft` | `#A32A22` / `#F8E0DC` | SQL errors, fail |
| `--info` / `--info-soft` | `#23566E` / `#E1EEF3` | neutral notes |

## Color — dark (`[data-theme='dark']`)

| Token | Value |
|---|---|
| `--paper` | `#14110E` |
| `--surface` | `#1C1815` |
| `--surface-2` | `#241F1A` |
| `--surface-3` | `#2C2620` |
| `--ink` | `#F3EBE0` |
| `--ink-2` | `#CDBFB0` |
| `--muted` | `#9C8F80` |
| `--line` | `#332B24` |
| `--line-2` | `#4B3E33` |
| `--control-line` | `#7C6A57` |
| `--accent` | `#E8763F` |
| `--accent-2` | `#F08E5C` |
| `--accent-ink` | `#1B1109` |
| `--accent-soft` | `#3A2418` |
| `--ok` / `--ok-soft` | `#7FBE99` / `#1C2A22` |
| `--warn` / `--warn-soft` | `#DBA55C` / `#2E2415` |
| `--err` / `--err-soft` | `#E58B84` / `#301A18` |
| `--info` / `--info-soft` | `#8FB9CC` / `#17262C` |

## Type

| Token | Value |
|---|---|
| `--font-display` | `"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif` (same family as UI) |
| `--font-sans` | `"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif` |
| `--font-mono` | `"JetBrains Mono", ui-monospace, SFMono-Regular, monospace` |
| sizes | `12 / 13 / 15 / 16 / 18 / 22 / 28 / 38 / 50` px (`--text-xs … --text-4xl`) |
| line-heights | tight `1.05` (display), snug `1.25`, normal `1.55`, relaxed `1.7` |
| tracking | display `-0.02em`, caps labels `0.08em` |
| weights | body `420`, UI medium `500`, labels/display `600` (variable fonts) |

Rules: display type only for screen titles and the home hero; never inside tables or panels. UI text
never below 12 px; body copy 15–16 px. Numeric table cells use `--font-mono` with `tabular-nums`.

## Palette system (accent only)

| Palette | Light accent | Dark accent | Note |
|---|---|---|---|
| `teal` (default) | `#0F6B5F` | `#57B7A5` | calm, tool-like |
| `indigo` | `#33458C` | `#8FA2E8` | formal, high contrast |
| `plum` | `#7A2E4D` | `#D98BAF` | warm, editorial |
| `forest` | `#47601F` | `#A6C46A` | grounded, low glare |

Selected via `data-palette` on `<html>`; persisted in localStorage (`palette`). The picker lives in
the header. Neutral tokens (`--paper`, `--ink`, `--line`, status colours) never change per palette.

## Space, radius, elevation, motion

| Token | Value |
|---|---|
| space | `4 8 12 16 20 24 32 40 56 72` (px), `--space-1 … --space-10` |
| radius | `--radius-sm 4px`, `--radius-md 8px`, `--radius-lg 12px`, `--radius-full 999px` |
| shadow | `--shadow-1 0 1px 2px rgb(26 21 18 / .06)`, `--shadow-2 0 8px 24px -12px rgb(26 21 18 / .18)` |
| motion | `--ease cubic-bezier(.2,0,0,1)`, `--dur-1 120ms`, `--dur-2 200ms` |
| layout | header `56px`, rail `176px` (desktop ≥900), bottom tabs `<900` |

## Rules

1. Only these tokens; no raw hex in components (grep-able rule).
2. Colour is never the only signal — pair every status with icon + text (NFR-05).
3. Respect `prefers-reduced-motion`: all transitions become `0ms`.
4. Focus ring: `2px solid var(--accent)` with `2px` offset; never `outline: none` without replacement.
5. Dark mode is a first-class theme, not an inversion filter.
6. Text pairs must pass WCAG AA (4.5:1) and control boundaries 3:1 — enforced by
   `scripts/check-contrast.mjs`, not by eye.

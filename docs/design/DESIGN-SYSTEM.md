# DESIGN SYSTEM — “Data Workbench”

Approved direction (Q-04, 2026-12-04). Tokens: `docs/contracts/DESIGN-TOKENS.md` (frozen).

## Idea

A quiet analyst's desk, not a classroom and not a terminal. Warm paper, precise hairlines, one rust
accent that marks the single next action. The data is the loudest thing on screen; the interface
steps back. Editorial serif titles give the product a point of view; the dense sans UI keeps it fast.

## Layout

**Desktop (≥1180 px)** — slim left rail (232 px, icon + label), content column, 56 px header.
Mission Lab: left panel 320 px (brief + schema), centre flexible (editor + results),
right panel 344 px (coach). Both side panels are collapsible; the progress strip is 40 px at the bottom.

**Tablet (900–1180)** — rail collapses to 64 px icons; coach panel becomes an overlay drawer.

**Mobile (<900)** — bottom tab bar; Mission Lab becomes three tabs: *Data · SQL · Coach*.
Editor stays ≥220 px tall and horizontally scrollable; result table scrolls both axes with a sticky
header and sticky first column.

## Surfaces & density

- Panels: `--surface` on `--paper`, 1 px `--line` border, `--radius-lg`, no heavy shadow.
- Section headers inside panels: 11 px uppercase, `--muted`, `0.08em` tracking.
- Table rows: 34 px, alternating zebra via `--surface-2` at 50 % opacity; sticky header; numeric right-aligned.
- Editor: 14 px mono, 1.7 line-height, current-line highlight, `--surface` background.
- Result badges: row count, duration, “dipotong” (truncated) — mono, `--muted`.

## Component inventory (in-repo, shadcn-style)

| Component | States | Notes |
|---|---|---|
| `Button` | primary, secondary, ghost, destructive; sm/md; loading | primary = accent, focus ring |
| `Badge` | neutral, ok, warn, err, info | always text + optional icon |
| `Card` / `Panel` | default, inset, collapsible | header slot + actions slot |
| `Tabs` | default, active | Radix tabs, keyboard arrows |
| `Dialog` | default, destructive confirm | Radix dialog, focus trap, Esc |
| `Tooltip` | default | Radix tooltip, 400 ms delay |
| `DataTable` | loading, empty, error, truncated | virtualisation not needed under 500 rows |
| `SqlEditor` | idle, focused, error-line | CodeMirror 6, schema-aware completion |
| `HintLadder` | locked, available, opened | shows level only after opening |
| `StatusAnnouncer` | polite / assertive | visually hidden aria-live |
| `SkillBar` | none, attempted, assisted, independent | 4-step meter, not a percentage |
| `EmptyState` | with action | illustration-free, warm copy |
| `ProgressStrip` | default, passed | mission nav + skill chips |

## Copy tone (§4.5)

Use: *Temukan, Uji dugaanmu, Apa yang berubah?, Coba pecah hasilnya, Temuan, Skill, Misi, Lab.*
Avoid: *Salah total, Kamu gagal, Nilaimu buruk, Bab, Ujian.*
Errors always carry: what was detected → where → one check step. Never guess an unobserved cause.

## States to design per frame

`empty` · `loading` · `running` · `success` · `error` · `assisted` · `revealed` · `truncated` ·
`offline/storage-unavailable`. Every frame ships all states that apply, else it is not done.

## Accessibility baseline (NFR-05, AC-11)

- Landmarks + one `h1`; skip-link to the editor.
- Live region: polite for run progress, assertive for errors and check results.
- Full keyboard path: nav (tab/arrow), run `Ctrl/⌘+Enter`, check `Ctrl/⌘+Shift+Enter`.
- Contrast ≥ 4.5:1 for body, ≥ 3:1 for large text and UI borders; verified on both themes.
- Never encode status by colour alone; every badge carries text.
- `prefers-reduced-motion` honoured.

## Deliverable frames (DP-01…DP-06, approved with the autonomy grant)

1. Design system sheet (tokens, type scale, buttons, badges, table).
2. Home / Continue.
3. Mission Lab — idle, running, fail diagnosis, pass, revealed.
4. Explore Lab — empty, imported, truncated.
5. Skill Map — empty, partial.
6. My Work — saved queries + history.

Screenshots are captured with Playwright and attached to the final report.

# DESIGN SYSTEM — “Data Workbench”

Approved direction (Q-04, 2026-12-04). Tokens: `docs/contracts/DESIGN-TOKENS.md` (frozen).

_Revision 2 (2026-12-04): fonts, palette system, resizable panes and a captioned table surface
were changed after the first evaluation (E1–E3)._

## Idea

A quiet analyst's desk, not a classroom and not a terminal. Warm paper, precise hairlines, one rust
accent that marks the single next action. The data is the loudest thing on screen; the interface
steps back. Editorial serif titles give the product a point of view; the dense sans UI keeps it fast.

## Type

- **UI:** Plus Jakarta Sans 400–700. Body 15 px / 1.55 at weight 420; labels 11 px caps at 600.
- **Display:** the same Plus Jakarta Sans family as the UI, weight 600, tracking −0.02 em.
  (Revision 3: Fraunces was removed after E3/E4 feedback — one family, two roles.)
- **Code:** JetBrains Mono 400–600.
- The first version used Inter + Instrument Serif; at 13–15 px Inter read too thin and Instrument
  Serif had no weight axis. Both are replaced, not just recoloured.

## Colour

Warm paper and ink stay fixed; the accent is a choice of four palettes (teal, indigo, plum,
forest) with dark variants, switchable in the header and verified for WCAG AA. Orange was removed
as the default.

## Layout

**Desktop (≥900 px)** — slim left rail (176 px, icon + label), content column, 56 px header.
Mission Lab: left panel (brief + schema, default 300 px), centre (editor + results), right panel
(coach, default 332 px). All three boundaries are **draggable and keyboard-operable**: left/right
change panel width, the centre divider changes editor-vs-result height. Sizes persist per browser;
double-click restores defaults; each divider is a labelled `role="separator"` with arrow-key support.

**Tablet (900–1180)** — rail collapses to 64 px icons; coach panel becomes an overlay drawer.

**Mobile (<900)** — bottom tab bar; Mission Lab becomes three tabs: *Data · SQL · Coach*.
Editor stays ≥220 px tall and horizontally scrollable; result table scrolls both axes with a sticky
header and sticky first column.

## Surfaces & density

- Panels: `--surface` on `--paper`, 1 px `--line` border, `--radius-lg`, no heavy shadow.
- Section headers inside panels: 11 px uppercase, `--muted`, `0.08em` tracking.
- Result table lives in its own captioned card: raised header band, 2 px column rule, sticky header,
  zebra rows, numeric right-aligned. The caption states rows · columns · duration so the table area
  reads as a distinct surface rather than a flat grid.
- Schema tables are cards too: mono table name + row-count badge in the header band, type pills per
  column, key/relation icons.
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

# CONTRACT — DATA SCHEMA v1.1 (frozen, IndexedDB)

**Changelog v1.1:** added event names `project_exported` / `project_imported` for FR-26 and
`restoreProject()` semantics (replace snapshot + queries in one transaction). Additive.

DB name `ruang-sql`, version `1`. All writes go through `src/db/repositories.ts`.
Timestamps are epoch milliseconds (`number`). IDs are strings.

## Stores

| Store | Key | Record |
|---|---|---|
| `meta` | `string` | `{ key, value }` — `schemaVersion`, `seedPin`, `lastMissionId` |
| `drafts` | `string` | `{ id, sql, updatedAt }` — `id = 'mission:<missionId>' \| 'explore:<projectId>'` |
| `attempts` | `string` | `{ id, missionId, sql, status, hintsUsed, solutionOpened, durationMs, resultSummary, createdAt }` |
| `skillProgress` | `string` | `{ skillId, attempts, independentPasses, assistedPasses, lastPracticedAt, confidence }` |
| `savedQueries` | `string` | `{ id, projectId, title, sql, notes, createdAt, updatedAt }` |
| `queryRuns` | `string` | `{ id, projectId, sql, datasetId, status, rowsPreview, durationMs, executedAt }` |
| `projects` | `string` | `{ id, name, snapshot, importedTables, createdAt, updatedAt }` — `snapshot: Uint8Array` |
| `events` | `string` | `{ id, name, props, at }` — local-only analytics (§10.1) |

Indexes: `attempts.by-mission` (missionId), `attempts.by-created` (createdAt),
`queryRuns.by-project` (projectId), `queryRuns.by-executed` (executedAt),
`savedQueries.by-project` (projectId), `events.by-at` (at).

## Rules

1. **localStorage** holds only `theme` (`'light'|'dark'|'system'`), `ui.panels`, `ui.lastView`.
   Nothing else (DEC-05).
2. Draft autosave is debounced 400 ms and must never block typing.
3. `snapshot` is the raw SQLite export (`db.export()`), written on successful explore runs
   (debounced 800 ms) and on explicit save. Mission sessions are **not** persisted as snapshots;
   only their draft SQL persists (spec §8.2 L429–437).
4. Quota failures (`QuotaExceededError`) emit `STORAGE_FULL`, keep the in-memory state, and show a
   dismissible banner (NFR-08). No silent data loss.
5. `queryRuns` keeps the newest 50 per project; older rows are pruned on write.
6. `attempts` keeps every row for the current mission set; growth is bounded by usage, not by time.
7. Deletion of a project deletes its `savedQueries` and `queryRuns` in the same transaction.
8. Schema migration: `version(1).upgrade()` creates stores + indexes. Future versions must add
   `version(n).upgrade()` blocks; never mutate an existing block.
9. **Privacy:** `events.props` must never contain SQL text, result rows, or CSV cell values.
   Allowed props: `missionId`, `skillIds`, `hintLevel`, `layer`, `durationMs`, `rowCount`, `ok`.

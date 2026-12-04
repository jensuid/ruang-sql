# ASSUMPTIONS — Active Assumptions (D1.4)

Format: `A-xx · assumption · where used · default if unanswered`.

| ID | Assumption | Where used | Default |
|---|---|---|---|
| `A-01` | The "toko kecil" dataset is the single core dataset: `pelanggan` + `pesanan` with deliberate anomalies (customers without orders, multi-order customers, NULL city, tied totals, cross-month dates, repeated names/products) | Content, evaluator, fixtures | Build it; 24 `pelanggan`, 48 `pesanan` in visible fixture |
| `A-02` | `SQLStudio.html` / `ruangSQL.html` are analysis inputs only, not present and not to be reconstructed | Architecture | Do not port legacy code |
| `A-03` | Hidden fixtures must be schema-equivalent but content-different, and must not be shipped in the same module chunk the learner can trivially read | Evaluator, build | ≥2 hidden fixtures per graded mission |
| `A-04` | Mission timeout is 5 s (§9), applied per run, with the Worker terminated on expiry | Runtime | 5000 ms, dataset-adjustable |
| `A-05` | Result preview is capped at 500 rows rendered, 2 MB serialized per run | Runtime, UI | Caps enforced in the worker, not only the renderer |
| `A-06` | Browser storage may be cleared at any time; the app must warn and offer project export | Persistence | Warning banner in My Work |
| `A-07` | SQL.js version must be self-hosted (WASM copied into the build) rather than CDN-loaded | Build, runtime, offline | Local asset, version pinned in lockfile |
| `A-08` | `explain query plan` output shape is stable for the pinned SQLite build; index missions assert on the plan text, not on absolute timings | Evaluator | Assert plan contains `USING INDEX` |
| `A-09` | No backend exists or is planned for MVP; all analytics events stay in IndexedDB | Telemetry | Local-only |
| `A-10` | Content authoring (18 missions) is data work in TypeScript modules, reviewed like code, not CMS content | Content registry | TS data modules |

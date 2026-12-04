# DEVIATIONS — Memory vs Spec (D1.2)

Format: `topic · memory said · spec says (§) → follow spec`.

| Topic | Memory said | Spec says | Resolution |
|---|---|---|---|
| Legacy app structure | Rebuild `SQLStudio.html` three-mode shell as-is | One lab, two contexts; "do not show Belajar/Latihan/Workspace as three worlds" (§13.1 L623–624) | Follow spec: single lab surface |
| CSV import persistence | Temporary table lost on reload | Imported data must survive reload under new rules (§8.3, RG-06) | Follow spec: persist snapshot in IndexedDB |
| Initial module | Start at LEFT JOIN (source bug) | Start at the most basic task or a valid last-resume (§2.1 L90) | Follow spec; RG-01 regression test |

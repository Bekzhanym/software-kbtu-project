# Security checklist — code-based vs low-code (PW12)

Status: **OK** = verified with evidence · **RISK** = known weakness, accepted/mitigated · **TO CHECK** = not yet verified.
Low-code column must be confirmed by the student in Appsmith; a platform is **not** assumed secure just because it is low-code.

| # | Area | Code-based (HTML + JS) | Evidence | Low-code (Appsmith) | Evidence to collect |
|---|---|---|---|---|---|
| 1 | Input validation | **OK** — strict regex for duration (`^-?\d+$`, 1..120), round-trip date check, start > now | `tests/run-tests.js` U3–U12, U17–U18 all PASS | **TO CHECK** — same rules in `Checker.evaluate`; widget-level Required/Min/Max are off on purpose so the JS rules are tested | Screenshots of T4, T5, T6 + XSS input in Preview |
| 2 | SQL / query injection | **OK (N/A)** — no database, no queries | No `fetch`/DB code in `src/` | **OK (N/A)** — no datasource connected (Skip at setup) | Screenshot of empty Datasources panel |
| 3 | XSS / output handling | **OK** — `textContent` only, no `innerHTML` with user data; CSP `script-src 'self'` | `code-XSS-desktop.png`; headless run: 0 dialogs, 0 page errors (`manual-run-log.json`) | **TO CHECK** — Text widget renders the message; message never echoes input | Screenshot of XSS input `<img src=x onerror=console.log(1)>` + DevTools console empty |
| 4 | Data integrity | **OK** — bookings `Object.freeze`d, `checkAvailability` is pure | T8 + U19 PASS; table identical before/after (`manual-run-log.json`) | **TO CHECK** — `bookings` is a JS Object field; `check()` only reads it | T8 screenshot (table unchanged after T1–T7) |
| 5 | Secrets / API keys | **OK** — none in code | `grep -ri "key\|token\|secret" src/` → nothing | **TO CHECK** — no datasources, no env vars | Screenshot of app settings / datasources |
| 6 | Permissions & least privilege | **OK** — static page, no backend, no write paths | Repo contents | **RISK** — editor account (your Google/GitHub login) has full edit rights; viewers are read-only | Share dialog screenshot: "Make application public" = view only |
| 7 | Public sharing | **RISK (accepted)** — GitHub Pages + public repo are visible to anyone | Repo/Pages URL | **RISK (accepted)** — app is public (view) | Data is fictional only; no personal data |
| 8 | Connectors | **OK (N/A)** | — | **OK (N/A)** — no connectors used | Datasources panel empty |
| 9 | Dependencies (SCA view) | **OK** — zero runtime dependencies, zero npm packages | No `package.json` dependencies | **RISK** — whole Appsmith platform is a dependency you cannot audit or pin | Note platform version (Help → About) |
| 10 | Safe manual runtime checks (DAST view) | **OK** — manual XSS + boundary inputs in own page | Screenshots + log | **TO CHECK** — same manual inputs in Preview & deployed app | Screenshots |
| 11 | No unauthorised scanning of third-party services | **OK** — only own local page tested | — | **OK** — no scanners run against appsmith.com; only manual UI inputs | Statement in report |
| 12 | AI-agent least privilege | **OK** — AI generated files only; student reviews & pushes; AI had no GitHub/Appsmith credentials | Commit history by student | **OK** — AI produced JS Object text; student pasted it manually | — |
| 13 | Untrusted templates | **OK** — no templates/CDNs, written from scratch | `index.html` has no external `<script>` | **OK** — blank app, no template (TO CHECK: confirm in report) | Screenshot of new blank app |
| 14 | State persistence | **OK** — no storage used | No `localStorage` in `src/` | **RISK → fixed** — `storeValue` without `false` persists to localStorage → stale result after reload | Before/after reload screenshots (guide §6) |

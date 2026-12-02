# Smart Campus — Room Availability Checker

A small rule checker for **Room B-204 (fictional)**: enter a start time and a duration and see whether the room is **Available** or **Unavailable** (and why). Existing bookings are read-only and never change. All data is fictional.

Requirements and acceptance criteria (AC1–AC6): [`docs/CONTRACT.md`](docs/CONTRACT.md).

## Structure

```
index.html            UI (plain HTML + JS, no build step)
src/bookings.js       3 frozen fictional bookings
src/validation.js     AC1, AC2, AC6 — start time and duration (1..120 min)
src/availability.js   checkAvailability(input, bookings, now) — pure rules
src/ui.js             DOM only, textContent (no innerHTML)
tests/run-tests.js    Node test runner with a fixed clock (2026-11-25 12:00)
docs/                 contract, security checklist
```

## Run

```bash
npm test          # = node tests/run-tests.js, no dependencies
```

Open `index.html` in a browser (works from `file://`), or use the GitHub Pages demo.

## Workflow (Practice #13)

- Work happens in branches and Pull Requests; nothing is pushed to `main` directly.
- Each PR links its issue (`Closes #N`), shows test output, and needs a human approval before merge.

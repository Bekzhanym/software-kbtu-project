# Project memory

## Product intent & audience

- Student event registration web app; students register for events via a form.
- No backend; data persists in browser local storage with a reset-data option.
- Core logic centers on validation, capacity/deadline enforcement, and duplicate prevention.

## Brand personality & voice

- Utility-focused, correctness-oriented; clear, user-facing error messages for validation failures.

## Visual design & UX direction

- Vite + React + TypeScript project; global UI conventions live in `.bolt/prompt` (referenced, not restated here).
- Registration flow surfaces actionable validation errors (e.g., name length, invalid email, closed/full event, duplicate).
- No inferred design tokens or layout decisions yet; visual styling not explored in this turn.

## Decisions, constraints & rationale

- Local storage is the persistence layer; no server or external DB.
- Name validation: min 2 chars, max 50 chars; allowed characters limited to letters, spaces, hyphens only — this whitelist also blocks XSS payloads (e.g., `<script>`) before any logic runs.
- Email validation rejects incomplete addresses like `student@`.
- Duplicate email check is case-insensitive per event.
- Capacity check returns "Event is full"; closed-event check returns "Registration closed".
- Registration IDs generated in `REG-XXXX` format.
- Test fixture events: E1 (open), E2 (capacity 2), E3 (closed).
- Testing stack: Vitest; script `npm test`; tests in `src/registration.test.ts`.
- All 8 requested unit tests currently pass.

## Open questions & assumptions

- Assumed event shape/capacity/deadline fields are defined in local storage seed data; exact schema not yet documented.
- Assumed `REG-XXXX` ID generation is random or sequential; collision handling unknown.
- No inferred accessibility, responsive, or visual design decisions yet — to be captured when UI work begins.
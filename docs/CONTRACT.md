# CONTRACT — Smart Campus Room Availability Checker (PW12)

Shared requirements for **both** implementations (code-based and low-code).
Scope: ONE fictional room, a fixed list of 3 fictional bookings, no login, no real data.
Contract date: **2026-11-25** (all times are local time, Asia/Almaty, UTC+05:00).

## 1. User story

> As a **student**, I want to enter a start time and a duration for **Room B-204 (fictional)**
> so that I immediately see whether the room is **Available** or **Unavailable** (and why),
> without changing any existing bookings.

## 2. Acceptance criteria

| ID | Criterion |
|---|---|
| AC1 | The start time must be strictly **in the future** (`start > now`). `start == now` or earlier → error. |
| AC2 | Duration is a whole number of minutes with **0 < duration ≤ 120**. |
| AC3 | If the requested interval **overlaps** an existing booking → **Unavailable**. Intervals are half-open `[start, end)`: a request that starts exactly when a booking ends (or ends exactly when one starts) is **not** an overlap. |
| AC4 | If the room is **blocked** (room status switch ON) → **Unavailable**. |
| AC5 | Each check yields one clear decision (Available / Unavailable / input error). The bookings list is **never modified** by a check. |
| AC6 | Invalid input (empty, non-numeric, decimal, negative, impossible date, past date) → an understandable message; no decision is made. |

## 3. Rule order (first matching rule wins)

1. **Validation** — start (format → real date → future), then duration (number → whole → range). → `available: null`
2. **Blocked** — room blocked → `available: false`
3. **Overlap** — first overlapping booking → `available: false`
4. **Available** — otherwise → `available: true`

## 4. Inputs

| Name | Type | Notes |
|---|---|---|
| `start` | string `YYYY-MM-DDTHH:mm` (local time) | From the date-time picker. Seconds optional. |
| `durationMin` | string or number | Raw text from the input field; validated by AC2/AC6. |
| `blocked` | boolean | Room status switch. |
| `bookings` | array of `{ id, start, end, title }` | Fixed, read-only list below. |
| `now` | Date | Current time (fixed in automated tests). |

## 5. Outputs

| Field | Values |
|---|---|
| `available` | `true` (Available) / `false` (Unavailable) / `null` (input error, no decision) |
| `reasonCode` | one of the codes below |
| `message` | human-readable English sentence |

### Reason codes

| reasonCode | available | When | Message (example) |
|---|---|---|---|
| `INVALID_START` | null | start empty, wrong format, or impossible date (e.g. 2026-02-30) | "Please enter a valid start date and time." |
| `START_NOT_FUTURE` | null | start ≤ now | "Start time must be in the future." |
| `INVALID_DURATION` | null | duration empty, non-numeric, decimal or ≤ 0 | "Duration must be a whole number of minutes from 1 to 120." |
| `INVALID_DURATION` | null | duration is a whole number > 120 (Issue #1) | "A booking can last at most 120 minutes. You entered 121 minutes — please reduce the duration." |
| `ROOM_BLOCKED` | false | blocked = true | "Room B-204 is blocked and cannot be booked." |
| `OVERLAP` | false | interval overlaps a booking | "Overlaps booking BK-1 (2026-12-09 10:00–11:30)." |
| `AVAILABLE` | true | none of the above | "Room B-204 is available from … to …." |

## 6. Fictional bookings (Room B-204)

| id | start | end | title |
|---|---|---|---|
| BK-1 | 2026-12-09 10:00 | 2026-12-09 11:30 | Robotics Club (fictional) |
| BK-2 | 2026-12-10 14:00 | 2026-12-10 15:00 | Study Group A (fictional) |
| BK-3 | 2026-12-14 09:00 | 2026-12-14 10:00 | Guest Lecture (fictional) |

## 7. Shared test table (T1–T8)

Automated tests use a **fixed clock**: `now = 2026-11-25 12:00`. Manual runs use the real clock (still before all bookings until 2026-12-09).

| Test | start | durationMin | blocked | Expected `available` | Expected `reasonCode` |
|---|---|---|---|---|---|
| T1 free interval | 2026-12-09 12:00 | 60 | off | true — Available | AVAILABLE |
| T2 overlap | 2026-12-09 11:00 | 60 | off | false — Unavailable | OVERLAP (BK-1) |
| T3 blocked | 2026-12-09 12:00 | 60 | **on** | false — Unavailable | ROOM_BLOCKED |
| T4 duration 0 | 2026-12-09 12:00 | 0 | off | null — error | INVALID_DURATION |
| T5 duration 121 | 2026-12-09 12:00 | 121 | off | null — error | INVALID_DURATION |
| T6 past start | 2026-11-20 10:00 | 60 | off | null — error | START_NOT_FUTURE |
| T7 touching end | 2026-12-09 **11:30** (= BK-1 end) | 30 | off | true — Available | AVAILABLE |
| T8 integrity | after T1–T7 | — | — | bookings list identical to the original (3 rows, same values) | — |

Self-check: all booking dates are 14–19 days after 2026-11-25 ✔; T7 starts exactly at BK-1's end (11:30) ✔.

import type { Event, Registration } from './types';

const EVENTS_KEY = 'seo:events';
const REGISTRATIONS_KEY = 'seo:registrations';

export const SAMPLE_EVENTS: Event[] = [
  { id: 'E1', name: 'Hackathon Kickoff', capacity: 3, deadline: '2026-12-15' },
  { id: 'E2', name: 'AI Workshop', capacity: 2, deadline: '2026-12-20' },
  { id: 'E3', name: 'Career Fair', capacity: 5, deadline: '2026-11-01' },
];

function isString(v: unknown): v is string {
  return typeof v === 'string';
}

function isNonEmptyString(v: unknown): v is string {
  return isString(v) && v.length > 0;
}

function isPositiveInt(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v > 0;
}

function isDateString(v: unknown): v is string {
  if (!isString(v)) return false;
  // Accept YYYY-MM-DD only.
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00`));
}

function isEvent(v: unknown): v is Event {
  if (typeof v !== 'object' || v === null) return false;
  const e = v as Record<string, unknown>;
  return (
    isNonEmptyString(e.id) &&
    isNonEmptyString(e.name) &&
    isPositiveInt(e.capacity) &&
    isDateString(e.deadline)
  );
}

function isRegistration(v: unknown): v is Registration {
  if (typeof v !== 'object' || v === null) return false;
  const r = v as Record<string, unknown>;
  return (
    isNonEmptyString(r.id) &&
    isNonEmptyString(r.fullName) &&
    isNonEmptyString(r.email) &&
    isNonEmptyString(r.eventId)
  );
}

export function parseEvents(raw: string): Event[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return SAMPLE_EVENTS;
    const valid = parsed.filter(isEvent);
    if (valid.length !== parsed.length || valid.length === 0) return SAMPLE_EVENTS;
    return valid;
  } catch {
    return SAMPLE_EVENTS;
  }
}

export function parseRegistrations(raw: string): Registration[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isRegistration);
  } catch {
    return [];
  }
}

export function loadEvents(): Event[] {
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (!raw) return SAMPLE_EVENTS;
    return parseEvents(raw);
  } catch {
    return SAMPLE_EVENTS;
  }
}

export function saveEvents(events: Event[]): void {
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  } catch {
    // ignore quota / serialization errors
  }
}

export function loadRegistrations(): Registration[] {
  try {
    const raw = localStorage.getItem(REGISTRATIONS_KEY);
    if (!raw) return [];
    return parseRegistrations(raw);
  } catch {
    return [];
  }
}

export function saveRegistrations(registrations: Registration[]): void {
  try {
    localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify(registrations));
  } catch {
    // ignore
  }
}

export function resetData(): { events: Event[]; registrations: Registration[] } {
  saveEvents(SAMPLE_EVENTS);
  saveRegistrations([]);
  return { events: SAMPLE_EVENTS, registrations: [] };
}

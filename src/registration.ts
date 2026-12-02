import type { Event, Registration, RegistrationInput } from './types';
import { validateInput } from './validation';

export type RegistrationResult =
  | { ok: true; registration: Registration; remainingSeats: number }
  | { ok: false; reason: string };

function isDeadlinePassed(deadline: string, now: Date): boolean {
  // Deadline is inclusive up to the end of that calendar day (local time).
  // Any time on the following day or later is considered closed.
  const endOfDay = new Date(`${deadline}T23:59:59.999`);
  return now.getTime() > endOfDay.getTime();
}

export function generateId(existing: Registration[]): string {
  const used = new Set(existing.map((r) => r.id));
  let id = '';
  do {
    const n = Math.floor(1000 + Math.random() * 9000);
    id = `REG-${n}`;
  } while (used.has(id));
  return id;
}

export function countRegistrations(
  eventId: string,
  registrations: Registration[]
): number {
  return registrations.filter((r) => r.eventId === eventId).length;
}

export function isEmailRegisteredForEvent(
  email: string,
  eventId: string,
  registrations: Registration[]
): boolean {
  const target = email.trim().toLowerCase();
  return registrations.some(
    (r) => r.eventId === eventId && r.email.trim().toLowerCase() === target
  );
}

export function registerStudent(
  input: RegistrationInput,
  events: Event[],
  registrations: Registration[],
  now: Date = new Date()
): RegistrationResult {
  const validation = validateInput(input, events);
  if (!validation.ok) {
    return { ok: false, reason: validation.reason };
  }

  const event = events.find((e) => e.id === input.eventId);
  if (!event) {
    return { ok: false, reason: 'Selected event does not exist' };
  }

  if (isDeadlinePassed(event.deadline, now)) {
    return { ok: false, reason: 'Registration closed' };
  }

  const count = countRegistrations(event.id, registrations);
  if (count >= event.capacity) {
    return { ok: false, reason: 'Event is full' };
  }

  if (isEmailRegisteredForEvent(input.email, event.id, registrations)) {
    return { ok: false, reason: 'Email already registered for this event' };
  }

  const id = generateId(registrations);
  const registration: Registration = {
    id,
    fullName: input.fullName.trim(),
    email: input.email.trim(),
    eventId: event.id,
  };

  const remainingSeats = event.capacity - (count + 1);
  return { ok: true, registration, remainingSeats };
}

export function eventStatus(
  event: Event,
  registrations: Registration[],
  now: Date = new Date()
): { registered: number; remaining: number; closed: boolean; full: boolean } {
  const registered = countRegistrations(event.id, registrations);
  const remaining = Math.max(0, event.capacity - registered);
  const closed = isDeadlinePassed(event.deadline, now);
  const full = registered >= event.capacity;
  return { registered, remaining, closed, full };
}

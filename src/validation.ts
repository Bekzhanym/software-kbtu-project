import type { Event, RegistrationInput } from './types';

export type ValidationResult =
  | { ok: true }
  | { ok: false; reason: string };

const NAME_REGEX = /^[A-Za-z][A-Za-z\s-]{1,49}$/;

export function validateName(name: string): ValidationResult {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return { ok: false, reason: 'Full name is required' };
  }
  if (trimmed.length < 2 || trimmed.length > 50) {
    return { ok: false, reason: 'Full name must be 2-50 characters' };
  }
  if (!NAME_REGEX.test(trimmed)) {
    return { ok: false, reason: 'Full name may only contain letters, spaces and hyphens' };
  }
  return { ok: true };
}

// RFC-5322 simplified, sufficient for student app input validation.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): ValidationResult {
  const trimmed = email.trim();
  if (trimmed.length === 0) {
    return { ok: false, reason: 'Email is required' };
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return { ok: false, reason: 'Email is not a valid format' };
  }
  return { ok: true };
}

export function validateEventExists(eventId: string, events: Event[]): ValidationResult {
  if (eventId.length === 0) {
    return { ok: false, reason: 'Please select an event' };
  }
  if (!events.some((e) => e.id === eventId)) {
    return { ok: false, reason: 'Selected event does not exist' };
  }
  return { ok: true };
}

export function validateInput(
  input: RegistrationInput,
  events: Event[]
): ValidationResult {
  const nameResult = validateName(input.fullName);
  if (!nameResult.ok) return nameResult;
  const emailResult = validateEmail(input.email);
  if (!emailResult.ok) return emailResult;
  const eventResult = validateEventExists(input.eventId, events);
  if (!eventResult.ok) return eventResult;
  return { ok: true };
}

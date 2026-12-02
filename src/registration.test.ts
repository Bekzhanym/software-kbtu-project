import { describe, it, expect } from 'vitest';
import { registerStudent } from './registration';
import type { Event, Registration, RegistrationInput } from './types';

// "now" fixed after all open-event deadlines so deadline-based cases are deterministic.
const NOW = new Date('2026-11-29T10:00:00');

const EVENTS: Event[] = [
  { id: 'E1', name: 'Hackathon Kickoff', capacity: 3, deadline: '2026-12-15' },
  { id: 'E2', name: 'AI Workshop', capacity: 2, deadline: '2026-12-20' },
  { id: 'E3', name: 'Career Fair', capacity: 5, deadline: '2026-11-01' },
];

function reg(
  id: string,
  email: string,
  eventId: string,
  fullName = 'Test Student'
): Registration {
  return { id, fullName, email, eventId };
}

function input(fullName: string, email: string, eventId: string): RegistrationInput {
  return { fullName, email, eventId };
}

describe('registerStudent', () => {
  it('1. valid registration for E1 succeeds', () => {
    const result = registerStudent(
      input('Jane Doe', 'jane@uni.edu', 'E1'),
      EVENTS,
      [],
      NOW
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.registration.id).toMatch(/^REG-\d{4}$/);
      expect(result.registration.eventId).toBe('E1');
      expect(result.remainingSeats).toBe(2);
    }
  });

  it('2. name with 1 character is rejected', () => {
    const result = registerStudent(
      input('J', 'jane@uni.edu', 'E1'),
      EVENTS,
      [],
      NOW
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toMatch(/2-50 characters/i);
    }
  });

  it('3. name with exactly 50 characters succeeds (boundary)', () => {
    const fiftyCharName = 'A'.repeat(50);
    expect(fiftyCharName).toHaveLength(50);
    const result = registerStudent(
      input(fiftyCharName, 'fiftychars@uni.edu', 'E1'),
      EVENTS,
      [],
      NOW
    );
    expect(result.ok).toBe(true);
  });

  it('4. invalid email "student@" is rejected', () => {
    const result = registerStudent(
      input('Jane Doe', 'student@', 'E1'),
      EVENTS,
      [],
      NOW
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toMatch(/email/i);
    }
  });

  it('5. registration for closed event E3 is rejected with "Registration closed"', () => {
    const result = registerStudent(
      input('Jane Doe', 'jane@uni.edu', 'E3'),
      EVENTS,
      [],
      NOW
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe('Registration closed');
    }
  });

  it('6. filling E2 to capacity then a third registration is rejected as full', () => {
    const existing: Registration[] = [
      reg('REG-0001', 'a@uni.edu', 'E2'),
      reg('REG-0002', 'b@uni.edu', 'E2'),
    ];
    // Sanity: capacity reached.
    const third = registerStudent(
      input('Jane Doe', 'c@uni.edu', 'E2'),
      EVENTS,
      existing,
      NOW
    );
    expect(third.ok).toBe(false);
    if (!third.ok) {
      expect(third.reason).toBe('Event is full');
    }
  });

  it('7. same email registered twice for E1 (different case) is a duplicate', () => {
    const existing: Registration[] = [
      reg('REG-0001', 'Jane@Uni.Edu', 'E1'),
    ];
    const result = registerStudent(
      input('Jane Doe', 'jane@uni.edu', 'E1'),
      EVENTS,
      existing,
      NOW
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe('Email already registered for this event');
    }
  });

  it('R1: registration on the day after the deadline is rejected as closed', () => {
    // E3 deadline is 2026-11-01. A registration at the start of the next calendar
    // day must be rejected. Previously a one-day grace window let this through.
    const nextDay = new Date('2026-11-02T00:00:01');
    const result = registerStudent(
      input('Jane Doe', 'jane@uni.edu', 'E3'),
      EVENTS,
      [],
      nextDay
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe('Registration closed');
    }
  });

  it('8. name containing "<script>alert(1)</script>" is rejected as invalid (not executed)', () => {
    const payload = '<script>alert(1)</script>';
    const result = registerStudent(
      input(payload, 'hacker@uni.edu', 'E1'),
      EVENTS,
      [],
      NOW
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      // The angle brackets are not letters/spaces/hyphens -> validation error.
      expect(result.reason).toMatch(/letters|spaces|hyphens|characters/i);
      // No registration was created.
      expect(result).not.toHaveProperty('registration');
    }
  });
});

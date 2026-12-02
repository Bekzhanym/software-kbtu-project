import { describe, it, expect } from 'vitest';
import { parseEvents, parseRegistrations, SAMPLE_EVENTS } from './storage';

describe('parseEvents', () => {
  it('R3: tampered event with negative capacity falls back to sample data', () => {
    const tampered = JSON.stringify([
      { id: 'E1', name: 'Bad', capacity: -1, deadline: '2099-01-01' },
    ]);
    const result = parseEvents(tampered);
    expect(result).toEqual(SAMPLE_EVENTS);
  });

  it('R3: event missing a deadline string falls back to sample data', () => {
    const tampered = JSON.stringify([
      { id: 'E1', name: 'Bad', capacity: 3 },
    ]);
    const result = parseEvents(tampered);
    expect(result).toEqual(SAMPLE_EVENTS);
  });
});

describe('parseRegistrations', () => {
  it('R3: registration with non-string email is dropped (empty list)', () => {
    const tampered = JSON.stringify([
      { id: 'REG-0001', fullName: 'Jane', email: 123, eventId: 'E1' },
    ]);
    const result = parseRegistrations(tampered);
    expect(result).toEqual([]);
  });
});

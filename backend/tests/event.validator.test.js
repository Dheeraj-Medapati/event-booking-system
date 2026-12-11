
import { describe, it, expect } from 'vitest';
import { validateEvent } from '../src/validators/event.validator.js';

describe('Event validator', () => {
  const validEvent = {
    eventCode: 'EVT001',
    name: 'Tech Conference',
    venue: 'Hyderabad Convention Centre',
    category: 'Technology',
    dateTime: '2027-06-15T10:00:00.000Z',
    ticketPrice: 500,
    totalSeats: 100,
  };

  it('should accept valid event data', () => {
    expect(() => validateEvent(validEvent)).not.toThrow();
  });

  it('should reject missing required fields', () => {
    const event = { ...validEvent, name: '' };

    expect(() => validateEvent(event)).toThrow();
  });

  it('should reject past event dates', () => {
    const event = { ...validEvent, dateTime: '2020-01-01T10:00:00.000Z' };

    expect(() => validateEvent(event)).toThrow();
  });

  it('should reject invalid ticket prices', () => {
    const event = { ...validEvent, ticketPrice: -100 };

    expect(() => validateEvent(event)).toThrow();
  });

  it('should reject invalid seat counts', () => {
    const event = { ...validEvent, totalSeats: 0 };

    expect(() => validateEvent(event)).toThrow();
  });

  it('should reject non-integer seat counts', () => {
    const event = { ...validEvent, totalSeats: 10.5 };

    expect(() => validateEvent(event)).toThrow();
  });
});

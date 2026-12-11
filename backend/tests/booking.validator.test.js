import { describe, it, expect } from 'vitest';
import { validateBooking } from '../src/validators/booking.validator.js';

describe('Booking validator', () => {
  it('should accept valid booking data', () => {
    expect(() =>
      validateBooking({
        eventId: 'event-1',
        tickets: 2,
      })
    ).not.toThrow();
  });

  it('should reject missing event ID', () => {
    expect(() =>
      validateBooking({ tickets: 2 })
    ).toThrow('Valid event ID is required');
  });

  it('should reject missing ticket count', () => {
    expect(() =>
      validateBooking({ eventId: 'event-1' })
    ).toThrow('Ticket count must be a positive integer');
  });

  it('should reject zero tickets', () => {
    expect(() =>
      validateBooking({
        eventId: 'event-1',
        tickets: 0,
      })
    ).toThrow('Ticket count must be a positive integer');
  });

  it('should reject negative ticket counts', () => {
    expect(() =>
      validateBooking({
        eventId: 'event-1',
        tickets: -2,
      })
    ).toThrow('Ticket count must be a positive integer');
  });

  it('should reject decimal ticket counts', () => {
    expect(() =>
      validateBooking({
        eventId: 'event-1',
        tickets: 2.5,
      })
    ).toThrow('Ticket count must be a positive integer');
  });
});
import { AppError } from '../utils/AppError.js';

export function validateBooking({ eventId, tickets }) {
  if (!eventId || typeof eventId !== 'string') {
    throw new AppError('Valid event ID is required', 400);
  }

  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new AppError(
      'Ticket count must be a positive integer',
      400
    );
  }
}
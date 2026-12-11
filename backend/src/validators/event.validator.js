
import { AppError } from '../utils/AppError.js';

export function validateEvent({
  eventCode,
  name,
  venue,
  category,
  dateTime,
  ticketPrice,
  totalSeats,
}) {
  if (!eventCode || !eventCode.trim()) {
    throw new AppError('Event code is required', 400);
  }

  if (!name || !name.trim()) {
    throw new AppError('Event name is required', 400);
  }

  if (!venue || !venue.trim()) {
    throw new AppError('Venue is required', 400);
  }

  if (!category || !category.trim()) {
    throw new AppError('Category is required', 400);
  }

  if (!dateTime || Number.isNaN(Date.parse(dateTime))) {
    throw new AppError('Valid event date is required', 400);
  }

  if (new Date(dateTime) <= new Date()) {
    throw new AppError('Event date must be in the future', 400);
  }

  if (typeof ticketPrice !== 'number' || !Number.isFinite(ticketPrice) || ticketPrice <= 0) {
    throw new AppError('Ticket price must be a positive number', 400);
  }

  if (!Number.isInteger(totalSeats) || totalSeats <= 0) {
    throw new AppError('Total seats must be a positive integer', 400);
  }
}

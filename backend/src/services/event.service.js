
import { AppError } from '../utils/AppError.js';
import { validateEvent } from '../validators/event.validator.js';

export async function createEvent(eventData, { eventRepository }) {
  validateEvent(eventData);

  const existingEvent = await eventRepository.findByEventCode(
    eventData.eventCode
  );

  if (existingEvent) {
    throw new AppError('Event code already exists', 409);
  }

  const event = await eventRepository.create({
    ...eventData,
    availableSeats: eventData.totalSeats,
  });

  return event;
}

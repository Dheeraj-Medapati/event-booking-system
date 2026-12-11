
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

  return eventRepository.create({
    ...eventData,
    availableSeats: eventData.totalSeats,
  });
}

export function createEventService(eventRepository) {
  return {
    createEvent(eventData) {
      return createEvent(eventData, { eventRepository });
    },
    listUpcomingEvents() {
      return eventRepository.findUpcoming();
    }, 
    searchEvents(filters) {
      return eventRepository.search(filters);
    }, 
    updateEvent(eventId, eventData) {
      return eventRepository.update(eventId, eventData);
    },
  };
}

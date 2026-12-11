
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

    async updateEvent(eventId, eventData) {
        const existingEvent = await eventRepository.findById(eventId);

        if (!existingEvent) {
            throw new AppError('Event not found', 404);
        }

        const soldSeats =
            existingEvent.totalSeats - existingEvent.availableSeats;

        const newTotalSeats =
            eventData.totalSeats ?? existingEvent.totalSeats;

        if (newTotalSeats < soldSeats) {
            throw new AppError(
            'Total seats cannot be less than already booked seats',
            400
            );
        }

        const updatedData = {
            ...existingEvent,
            ...eventData,
            totalSeats: newTotalSeats,
            availableSeats: newTotalSeats - soldSeats,
            ticketPrice: eventData.ticketPrice !== undefined
            ? Number(eventData.ticketPrice)
            : Number(existingEvent.ticketPrice),
        };

        validateEvent(updatedData);

        if (
            eventData.eventCode &&
            eventData.eventCode !== existingEvent.eventCode
        ) {
            const duplicateEvent = await eventRepository.findByEventCode(
            eventData.eventCode
            );

            if (duplicateEvent) {
            throw new AppError('Event code already exists', 409);
            }
        }

        const dataToUpdate = { ...eventData };

        // Clients must not directly modify available seats.
        delete dataToUpdate.availableSeats;

        if (eventData.totalSeats !== undefined) {
            dataToUpdate.availableSeats = updatedData.availableSeats;
        }

        if (eventData.ticketPrice !== undefined) {
            dataToUpdate.ticketPrice = updatedData.ticketPrice;
        }

        return eventRepository.update(eventId, dataToUpdate);
    },
    async deleteEvent(eventId) {
    const existingEvent = await eventRepository.findById(eventId);

    if (!existingEvent) {
        throw new AppError('Event not found', 404);
    }

    const bookingCount = await eventRepository.countBookings(eventId);

    if (bookingCount > 0) {
        throw new AppError(
        'Cannot delete an event with existing bookings',
        409
        );
    }

    return eventRepository.delete(eventId);
    },
    async addSeats(eventId, seats) {
        if (!Number.isInteger(seats) || seats <= 0) {
            throw new AppError(
            'Additional seats must be a positive integer',
            400
            );
        }

        const existingEvent = await eventRepository.findById(eventId);

        if (!existingEvent) {
            throw new AppError('Event not found', 404);
        }

        return eventRepository.update(eventId, {
            totalSeats: existingEvent.totalSeats + seats,
            availableSeats: existingEvent.availableSeats + seats,
        });
    },
  };
}

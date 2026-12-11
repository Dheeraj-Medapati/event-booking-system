import { AppError } from '../utils/AppError.js';
import { validateBooking } from '../validators/booking.validator.js';

export function createBookingService(bookingRepository, eventRepository) {
  return {
    async createBooking(userId, bookingData) {
      validateBooking(bookingData);

      const event = await eventRepository.findById(
        bookingData.eventId
      );

      if (!event) {
        throw new AppError('Event not found', 404);
      }

      if (new Date(event.dateTime) <= new Date()) {
        throw new AppError('Cannot book a past event', 400);
      }

      if (bookingData.tickets > event.availableSeats) {
        throw new AppError('Not enough seats available', 400);
      }

      const totalPrice =
        Number(event.ticketPrice) * bookingData.tickets;

      const booking = await bookingRepository.createWithTransaction(
        event.id,
        bookingData.tickets,
        {
          userId,
          eventId: event.id,
          tickets: bookingData.tickets,
          totalPrice,
        }
      );

      if (!booking) {
        throw new AppError(
          'Not enough seats available or event has already started',
          409
        );
      }

      return booking;
    },
    async getMyBookings(userId) {
      return bookingRepository.findByUserId(userId);
    },
  };
}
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

    async cancelBooking(userId, bookingId) {
        const booking = await bookingRepository.findById(bookingId);

        if (!booking) {
            throw new AppError('Booking not found', 404);
        }

        if (booking.userId !== userId) {
            throw new AppError('You cannot cancel this booking', 403);
        }

        if (booking.status === 'CANCELLED') {
            throw new AppError('Booking is already cancelled', 400);
        }

        if (new Date(booking.event.dateTime) <= new Date()) {
            throw new AppError('Cannot cancel booking after event has started', 400);
        }

        const cancelledBooking = await bookingRepository.cancelWithTransaction(
            bookingId,
            userId,
            booking.tickets,
            booking.eventId
        );

        if (!cancelledBooking) {
            throw new AppError('Booking could not be cancelled', 409);
        }

        return cancelledBooking;
    },


  };
}
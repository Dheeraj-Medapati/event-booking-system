import { describe, it, expect, vi } from 'vitest';
import { createBookingService } from '../src/services/booking.service.js';

describe('Booking service - createBooking', () => {
  const validEvent = {
    id: 'event-1',
    name: 'Tech Conference',
    dateTime: '2027-06-15T10:00:00.000Z',
    ticketPrice: 500,
    totalSeats: 100,
    availableSeats: 70,
  };

  it('should create a booking and calculate total price', async () => {
    const booking = {
      id: 'booking-1',
      userId: 'user-1',
      eventId: 'event-1',
      tickets: 2,
      totalPrice: 1000,
    };

    const bookingRepository = {
      createWithTransaction: vi.fn().mockResolvedValue(booking),
    };

    const eventRepository = {
      findById: vi.fn().mockResolvedValue(validEvent),
    };

    const service = createBookingService(
      bookingRepository,
      eventRepository
    );

    const result = await service.createBooking('user-1', {
      eventId: 'event-1',
      tickets: 2,
    });

    expect(eventRepository.findById).toHaveBeenCalledWith('event-1');

    expect(bookingRepository.createWithTransaction).toHaveBeenCalledWith(
      'event-1',
      2,
      {
        userId: 'user-1',
        eventId: 'event-1',
        tickets: 2,
        totalPrice: 1000,
      }
    );

    expect(result).toEqual(booking);
  });

  it('should reject booking for a non-existent event', async () => {
    const bookingRepository = {
      createWithTransaction: vi.fn(),
    };

    const eventRepository = {
      findById: vi.fn().mockResolvedValue(null),
    };

    const service = createBookingService(
      bookingRepository,
      eventRepository
    );

    await expect(
      service.createBooking('user-1', {
        eventId: 'invalid-event',
        tickets: 2,
      })
    ).rejects.toMatchObject({
      message: 'Event not found',
      statusCode: 404,
    });

    expect(bookingRepository.createWithTransaction).not.toHaveBeenCalled();
  });

  it('should reject booking for a past event', async () => {
    const pastEvent = {
      ...validEvent,
      dateTime: '2020-01-01T10:00:00.000Z',
    };

    const bookingRepository = {
      createWithTransaction: vi.fn(),
    };

    const eventRepository = {
      findById: vi.fn().mockResolvedValue(pastEvent),
    };

    const service = createBookingService(
      bookingRepository,
      eventRepository
    );

    await expect(
      service.createBooking('user-1', {
        eventId: 'event-1',
        tickets: 2,
      })
    ).rejects.toMatchObject({
      message: 'Cannot book a past event',
      statusCode: 400,
    });

    expect(bookingRepository.createWithTransaction).not.toHaveBeenCalled();
  });

  it('should reject booking when requested tickets exceed available seats', async () => {
    const bookingRepository = {
      createWithTransaction: vi.fn(),
    };

    const eventRepository = {
      findById: vi.fn().mockResolvedValue({
        ...validEvent,
        availableSeats: 1,
      }),
    };

    const service = createBookingService(
      bookingRepository,
      eventRepository
    );

    await expect(
      service.createBooking('user-1', {
        eventId: 'event-1',
        tickets: 2,
      })
    ).rejects.toMatchObject({
      message: 'Not enough seats available',
      statusCode: 400,
    });

    expect(bookingRepository.createWithTransaction).not.toHaveBeenCalled();
  });

  it('should reject booking when seats become unavailable during the transaction', async () => {
    const bookingRepository = {
      createWithTransaction: vi.fn().mockResolvedValue(null),
    };

    const eventRepository = {
      findById: vi.fn().mockResolvedValue(validEvent),
    };

    const service = createBookingService(
      bookingRepository,
      eventRepository
    );

    await expect(
      service.createBooking('user-1', {
        eventId: 'event-1',
        tickets: 2,
      })
    ).rejects.toMatchObject({
      message: 'Not enough seats available or event has already started',
      statusCode: 409,
    });
  });

  describe('getMyBookings', () => {
  it('should return bookings belonging to the user', async () => {
    const bookings = [
      { id: 'booking-1', userId: 'user-1' },
      { id: 'booking-2', userId: 'user-1' },
    ];

    const bookingRepository = {
      findByUserId: vi.fn().mockResolvedValue(bookings),
    };

    const eventRepository = {};

    const bookingService = createBookingService(
      bookingRepository,
      eventRepository
    );

    const result = await bookingService.getMyBookings('user-1');

    expect(result).toEqual(bookings);
    expect(bookingRepository.findByUserId).toHaveBeenCalledWith('user-1');
  });

  it('should return an empty array when the user has no bookings', async () => {
    const bookingRepository = {
      findByUserId: vi.fn().mockResolvedValue([]),
    };

    const bookingService = createBookingService(
      bookingRepository,
      {}
    );

    const result = await bookingService.getMyBookings('user-1');

    expect(result).toEqual([]);
  });
});


});
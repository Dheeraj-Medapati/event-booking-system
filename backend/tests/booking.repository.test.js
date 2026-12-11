import { describe, it, expect, vi } from 'vitest';
import { createBookingRepository } from '../src/repositories/booking.repository.js';

describe('Booking repository', () => {
  it('should create a booking', async () => {
    const bookingData = {
      userId: 'user-1',
      eventId: 'event-1',
      tickets: 2,
      totalPrice: 1000,
    };

    const prisma = {
      booking: {
        create: vi.fn().mockResolvedValue({
          id: 'booking-1',
          ...bookingData,
        }),
      },
    };

    const repository = createBookingRepository(prisma);

    const result = await repository.create(bookingData);

    expect(prisma.booking.create).toHaveBeenCalledWith({
      data: bookingData,
    });
    expect(result.id).toBe('booking-1');
  });

  it('should find a booking by ID with event details', async () => {
    const booking = {
      id: 'booking-1',
      userId: 'user-1',
      eventId: 'event-1',
      event: { name: 'Tech Conference' },
    };

    const prisma = {
      booking: {
        findUnique: vi.fn().mockResolvedValue(booking),
      },
    };

    const repository = createBookingRepository(prisma);

    const result = await repository.findById('booking-1');

    expect(prisma.booking.findUnique).toHaveBeenCalledWith({
      where: { id: 'booking-1' },
      include: { event: true },
    });
    expect(result).toEqual(booking);
  });

  it('should find bookings belonging to a user', async () => {
    const bookings = [
      { id: 'booking-1', userId: 'user-1' },
      { id: 'booking-2', userId: 'user-1' },
    ];

    const prisma = {
      booking: {
        findMany: vi.fn().mockResolvedValue(bookings),
      },
    };

    const repository = createBookingRepository(prisma);

    const result = await repository.findByUserId('user-1');

    expect(prisma.booking.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
    expect(result).toEqual(bookings);
  });

  it('should cancel a booking and restore seats in a transaction', async () => {
  const cancelledBooking = {
    id: 'booking-1',
    userId: 'user-1',
    eventId: 'event-1',
    tickets: 2,
    status: 'CANCELLED',
  };

  const transaction = {
    booking: {
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      findUnique: vi.fn().mockResolvedValue(cancelledBooking),
    },
    event: {
      update: vi.fn().mockResolvedValue({}),
    },
  };

  const prisma = {
    $transaction: vi.fn(async (callback) => callback(transaction)),
  };

  const repository = createBookingRepository(prisma);

  const result = await repository.cancelWithTransaction(
    'booking-1',
    'user-1',
    2,
    'event-1'
  );

  expect(transaction.booking.updateMany).toHaveBeenCalledWith({
    where: {
      id: 'booking-1',
      userId: 'user-1',
      status: 'CONFIRMED',
    },
    data: {
      status: 'CANCELLED',
    },
  });

  expect(transaction.event.update).toHaveBeenCalledWith({
    where: { id: 'event-1' },
    data: {
      availableSeats: { increment: 2 },
    },
  });

  expect(result).toEqual(cancelledBooking);
});

it('should not restore seats if the booking cannot be cancelled', async () => {
  const transaction = {
    booking: {
      updateMany: vi.fn().mockResolvedValue({ count: 0 }),
      findUnique: vi.fn(),
    },
    event: {
      update: vi.fn(),
    },
  };

  const prisma = {
    $transaction: vi.fn(async (callback) => callback(transaction)),
  };

  const repository = createBookingRepository(prisma);

  const result = await repository.cancelWithTransaction(
    'booking-1',
    'user-1',
    2,
    'event-1'
  );

  expect(result).toBeNull();
  expect(transaction.event.update).not.toHaveBeenCalled();
  expect(transaction.booking.findUnique).not.toHaveBeenCalled();
});


});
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
});
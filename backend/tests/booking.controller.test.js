import { describe, it, expect, vi } from 'vitest';
import { createBookingController } from '../src/controllers/booking.controller.js';

describe('Booking controller', () => {
  it('should create a booking and return status 201', async () => {
    const booking = {
      id: 'booking-1',
      userId: 'user-1',
      eventId: 'event-1',
      tickets: 2,
      totalPrice: 1000,
    };

    const bookingService = {
      createBooking: vi.fn().mockResolvedValue(booking),
    };

    const controller = createBookingController(bookingService);

    const req = {
      user: { userId: 'user-1' },
      body: { eventId: 'event-1', tickets: 2 },
    };

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    const next = vi.fn();

    await controller.createBooking(req, res, next);

    expect(bookingService.createBooking).toHaveBeenCalledWith(
      'user-1',
      req.body
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(booking);
    expect(next).not.toHaveBeenCalled();
  });

  it('should forward booking errors to error middleware', async () => {
    const error = new Error('Not enough seats available');

    const bookingService = {
      createBooking: vi.fn().mockRejectedValue(error),
    };

    const controller = createBookingController(bookingService);

    const req = {
      user: { userId: 'user-1' },
      body: { eventId: 'event-1', tickets: 2 },
    };

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    const next = vi.fn();

    await controller.createBooking(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  it('should cancel a booking successfully', async () => {
  const booking = {
    id: 'booking-1',
    status: 'CANCELLED',
  };

  const bookingService = {
    cancelBooking: vi.fn().mockResolvedValue(booking),
  };

  const controller = createBookingController(bookingService);

  const req = {
    user: { userId: 'user-1' },
    params: { id: 'booking-1' },
  };

  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };

  const next = vi.fn();

  await controller.cancelBooking(req, res, next);

  expect(bookingService.cancelBooking).toHaveBeenCalledWith(
    'user-1',
    'booking-1'
  );
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith(booking);
});

it('should forward cancellation errors to next', async () => {
  const error = new Error('Booking not found');

  const bookingService = {
    cancelBooking: vi.fn().mockRejectedValue(error),
  };

  const controller = createBookingController(bookingService);

  const req = {
    user: { userId: 'user-1' },
    params: { id: 'booking-1' },
  };

  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };

  const next = vi.fn();

  await controller.cancelBooking(req, res, next);

  expect(next).toHaveBeenCalledWith(error);
});



});
import express from 'express';
import request from 'supertest';
import { describe, it, expect, vi } from 'vitest';

import { createBookingRoutes } from '../src/routes/booking.routes.js';

describe('Booking routes', () => {
  it('should allow an authenticated user to create a booking', async () => {
    const booking = {
      id: 'booking-1',
      eventId: 'event-1',
      tickets: 2,
      totalPrice: 200,
    };

    const bookingService = {
      createBooking: vi.fn().mockResolvedValue(booking),
    };

    const authenticate = (req, res, next) => {
      req.user = { userId: 'user-1', role: 'USER' };
      next();
    };

    const app = express();
    app.use(express.json());

    app.use(
      '/api/bookings',
      createBookingRoutes({ bookingService, authenticate })
    );

    const response = await request(app)
      .post('/api/bookings')
      .send({ eventId: 'event-1', tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(booking);
    expect(bookingService.createBooking).toHaveBeenCalledWith(
      'user-1',
      { eventId: 'event-1', tickets: 2 }
    );
  });

  it('should reject unauthenticated booking requests', async () => {
    const bookingService = {
      createBooking: vi.fn(),
    };

    const authenticate = (req, res) => {
      res.status(401).json({ message: 'Authentication required' });
    };

    const app = express();
    app.use(express.json());

    app.use(
      '/api/bookings',
      createBookingRoutes({ bookingService, authenticate })
    );

    const response = await request(app)
      .post('/api/bookings')
      .send({ eventId: 'event-1', tickets: 2 });

    expect(response.status).toBe(401);
    expect(bookingService.createBooking).not.toHaveBeenCalled();
  });
});
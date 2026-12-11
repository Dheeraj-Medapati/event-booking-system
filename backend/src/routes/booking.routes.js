import { Router } from 'express';
import { createBookingController } from '../controllers/booking.controller.js';

export function createBookingRoutes({ bookingService, authenticate }) {
  const router = Router();

  const bookingController = createBookingController(bookingService);

  router.post('/', authenticate, bookingController.createBooking);

  return router;
}
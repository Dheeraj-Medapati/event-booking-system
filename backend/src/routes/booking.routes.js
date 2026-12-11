import { Router } from 'express';
import { createBookingController } from '../controllers/booking.controller.js';

export function createBookingRoutes({ bookingService, authenticate }) {
  const router = Router();

  const bookingController = createBookingController(bookingService);

  router.get('/', authenticate, bookingController.getMyBookings);

  router.post('/', authenticate, bookingController.createBooking);


  router.delete('/:id', authenticate, bookingController.cancelBooking);

  
  return router;
}
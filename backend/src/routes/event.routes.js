
import { Router } from 'express';
import { createEventController } from '../controllers/event.controller.js';

export function createEventRoutes({
  eventService,
  authenticate,
  authorizeAdmin,
}) {
  const router = Router();

  const eventController = createEventController(eventService);

  router.get('/', (req, res, next) => {
    if (Object.keys(req.query).length > 0) {
        return eventController.searchEvents(req, res, next);
    }

    return eventController.listUpcomingEvents(req, res, next);
  });

  router.post(
    '/',
    authenticate,
    authorizeAdmin,
    eventController.createEvent
  );

  router.put(
    '/:id',
    authenticate,
    authorizeAdmin,
    eventController.updateEvent
  );

  router.delete(
    '/:id',
    authenticate,
    authorizeAdmin,
    eventController.deleteEvent
  );

  router.patch(
    '/:id/seats',
    authenticate,
    authorizeAdmin,
    eventController.addSeats
  );
  return router;
}

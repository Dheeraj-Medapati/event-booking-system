
import { Router } from 'express';
import { createEventController } from '../controllers/event.controller.js';

export function createEventRoutes({
  eventService,
  authenticate,
  authorizeAdmin,
}) {
  const router = Router();

  const eventController = createEventController(eventService);

  router.get('/', eventController.listUpcomingEvents);
  
  router.post(
    '/',
    authenticate,
    authorizeAdmin,
    eventController.createEvent
  );

  return router;
}

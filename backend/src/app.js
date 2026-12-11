
import express from 'express';
import cors from 'cors';

import prisma from './config/database.js';
import { createEventRepository } from './repositories/event.repository.js';
import { createEventService } from './services/event.service.js';
import { createEventRoutes } from './routes/event.routes.js';
import { authenticate } from './middleware/auth.middleware.js';
import { authorizeRoles } from './middleware/authorize.middleware.js';

const app = express();

app.use(cors());
app.use(express.json());

const eventRepository = createEventRepository(prisma);
const eventService = createEventService(eventRepository);

app.use(
  '/api/events',
  createEventRoutes({
    eventService,
    authenticate,
    authorizeAdmin: authorizeRoles('ADMIN'),
  })
);

app.get('/health', (req, res) => {
  res.status(200).json({ message: 'Event Booking API is running' });
});

export default app;

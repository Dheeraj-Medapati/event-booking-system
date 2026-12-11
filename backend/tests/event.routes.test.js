
import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import { vi } from 'vitest';
import { createEventRoutes } from '../src/routes/event.routes.js';

describe('POST /api/events', () => {
  it('should create an event for an ADMIN user', async () => {
    const mockEvent = {
      id: 'event-123',
      eventCode: 'EVT001',
      name: 'Tech Conference',
    };

    const eventService = {
      createEvent: vi.fn().mockResolvedValue(mockEvent),
    };

    const authenticate = (req, res, next) => {
      req.user = { userId: 'admin-123', role: 'ADMIN' };
      next();
    };

    const authorizeAdmin = (req, res, next) => next();

    const app = express();
    app.use(express.json());

    app.use(
      '/api/events',
      createEventRoutes({
        eventService,
        authenticate,
        authorizeAdmin,
      })
    );

    const response = await request(app)
      .post('/api/events')
      .send({ eventCode: 'EVT001' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(mockEvent);
    expect(eventService.createEvent).toHaveBeenCalled();
  });

  it('should not create an event when authentication fails', async () => {
    const eventService = {
      createEvent: vi.fn(),
    };

    const authenticate = (req, res, next) =>
      res.status(401).json({ message: 'Authentication required' });

    const authorizeAdmin = (req, res, next) => next();

    const app = express();
    app.use(express.json());

    app.use(
      '/api/events',
      createEventRoutes({
        eventService,
        authenticate,
        authorizeAdmin,
      })
    );

    const response = await request(app)
      .post('/api/events')
      .send({ eventCode: 'EVT001' });

    expect(response.status).toBe(401);
    expect(eventService.createEvent).not.toHaveBeenCalled();
  });
  it('should return upcoming events without authentication', async () => {
  const mockEvents = [
    { id: 'event-1', name: 'Tech Conference' },
    { id: 'event-2', name: 'Music Festival' },
  ];

  const eventService = {
    createEvent: vi.fn(),
    listUpcomingEvents: vi.fn().mockResolvedValue(mockEvents),
  };

  const app = express();

  app.use(
    '/api/events',
    createEventRoutes({
      eventService,
      authenticate: (req, res, next) => next(),
      authorizeAdmin: (req, res, next) => next(),
    })
  );

  const response = await request(app).get('/api/events');

  expect(response.status).toBe(200);
  expect(response.body).toEqual(mockEvents);
  expect(eventService.listUpcomingEvents).toHaveBeenCalled();
});

it('should search events using query parameters', async () => {
  const mockEvents = [
    { id: 'event-1', name: 'Tech Conference' },
  ];

  const eventService = {
    createEvent: vi.fn(),
    listUpcomingEvents: vi.fn(),
    searchEvents: vi.fn().mockResolvedValue(mockEvents),
  };

  const app = express();

  app.use(
    '/api/events',
    createEventRoutes({
      eventService,
      authenticate: (req, res, next) => next(),
      authorizeAdmin: (req, res, next) => next(),
    })
  );

  const response = await request(app)
    .get('/api/events')
    .query({
      name: 'Tech',
      category: 'Technology',
    });

  expect(response.status).toBe(200);
  expect(eventService.searchEvents).toHaveBeenCalledWith({
    name: 'Tech',
    category: 'Technology',
  });
  expect(response.body).toEqual(mockEvents);
});
 
});

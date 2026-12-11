
import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import { createEventRoutes } from '../src/routes/event.routes.js';
import { authorizeRoles } from '../src/middleware/authorize.middleware.js';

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
 
it('should allow an admin to update an event', async () => {
  const updatedEvent = {
    id: 'event-1',
    name: 'Updated Tech Conference',
  };

  const eventService = {
    updateEvent: vi.fn().mockResolvedValue(updatedEvent),
  };

  const authenticate = (req, res, next) => {
    req.user = { userId: 'admin-1', role: 'ADMIN' };
    next();
  };

  const authorizeAdmin = authorizeRoles('ADMIN');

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
    .put('/api/events/event-1')
    .send({ name: 'Updated Tech Conference' });

  expect(response.status).toBe(200);
  expect(response.body).toEqual(updatedEvent);
  expect(eventService.updateEvent).toHaveBeenCalledWith(
    'event-1',
    { name: 'Updated Tech Conference' }
  );
});

it('should reject a regular user from updating an event', async () => {
  const eventService = {
    updateEvent: vi.fn(),
  };

  const authenticate = (req, res, next) => {
    req.user = { userId: 'user-1', role: 'USER' };
    next();
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/api/events',
    createEventRoutes({
      eventService,
      authenticate,
      authorizeAdmin: authorizeRoles('ADMIN'),
    })
  );

  const response = await request(app)
    .put('/api/events/event-1')
    .send({ name: 'Updated Event' });

  expect(response.status).toBe(403);
  expect(eventService.updateEvent).not.toHaveBeenCalled();
});

it('should reject an unauthenticated update request', async () => {
  const eventService = {
    updateEvent: vi.fn(),
  };

  const authenticate = (req, res, next) => {
    res.status(401).json({ message: 'Authentication required' });
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/api/events',
    createEventRoutes({
      eventService,
      authenticate,
      authorizeAdmin: authorizeRoles('ADMIN'),
    })
  );

  const response = await request(app)
    .put('/api/events/event-1')
    .send({ name: 'Updated Event' });

  expect(response.status).toBe(401);
  expect(eventService.updateEvent).not.toHaveBeenCalled();
});

it('should allow an admin to delete an event', async () => {
  const deletedEvent = {
    id: 'event-1',
    name: 'Tech Conference',
  };

  const eventService = {
    deleteEvent: vi.fn().mockResolvedValue(deletedEvent),
  };

  const authenticate = (req, res, next) => {
    req.user = { userId: 'admin-1', role: 'ADMIN' };
    next();
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/api/events',
    createEventRoutes({
      eventService,
      authenticate,
      authorizeAdmin: authorizeRoles('ADMIN'),
    })
  );

  const response = await request(app).delete('/api/events/event-1');

  expect(response.status).toBe(200);
  expect(response.body.event).toEqual(deletedEvent);
  expect(eventService.deleteEvent).toHaveBeenCalledWith('event-1');
});

it('should reject a regular user from deleting an event', async () => {
  const eventService = {
    deleteEvent: vi.fn(),
  };

  const authenticate = (req, res, next) => {
    req.user = { userId: 'user-1', role: 'USER' };
    next();
  };

  const app = express();
  app.use(
    '/api/events',
    createEventRoutes({
      eventService,
      authenticate,
      authorizeAdmin: authorizeRoles('ADMIN'),
    })
  );

  const response = await request(app).delete('/api/events/event-1');

  expect(response.status).toBe(403);
  expect(eventService.deleteEvent).not.toHaveBeenCalled();
});

it('should reject an unauthenticated delete request', async () => {
  const eventService = {
    deleteEvent: vi.fn(),
  };

  const authenticate = (req, res, next) => {
    res.status(401).json({ message: 'Authentication required' });
  };

  const app = express();
  app.use(
    '/api/events',
    createEventRoutes({
      eventService,
      authenticate,
      authorizeAdmin: authorizeRoles('ADMIN'),
    })
  );

  const response = await request(app).delete('/api/events/event-1');

  expect(response.status).toBe(401);
  expect(eventService.deleteEvent).not.toHaveBeenCalled();
});

it('should allow an admin to add seats', async () => {
  const updatedEvent = {
    id: 'event-1',
    totalSeats: 120,
    availableSeats: 90,
  };

  const eventService = {
    addSeats: vi.fn().mockResolvedValue(updatedEvent),
  };

  const authenticate = (req, res, next) => {
    req.user = { userId: 'admin-1', role: 'ADMIN' };
    next();
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/api/events',
    createEventRoutes({
      eventService,
      authenticate,
      authorizeAdmin: authorizeRoles('ADMIN'),
    })
  );

  const response = await request(app)
    .patch('/api/events/event-1/seats')
    .send({ seats: 20 });

  expect(response.status).toBe(200);
  expect(response.body).toEqual(updatedEvent);
  expect(eventService.addSeats).toHaveBeenCalledWith('event-1', 20);
});

it('should reject a regular user from adding seats', async () => {
  const eventService = {
    addSeats: vi.fn(),
  };

  const authenticate = (req, res, next) => {
    req.user = { userId: 'user-1', role: 'USER' };
    next();
  };

  const app = express();
  app.use(
    '/api/events',
    createEventRoutes({
      eventService,
      authenticate,
      authorizeAdmin: authorizeRoles('ADMIN'),
    })
  );

  const response = await request(app)
    .patch('/api/events/event-1/seats')
    .send({ seats: 20 });

  expect(response.status).toBe(403);
  expect(eventService.addSeats).not.toHaveBeenCalled();
});


it('should reject an unauthenticated seat addition request', async () => {
  const eventService = {
    addSeats: vi.fn(),
  };

  const authenticate = (req, res, next) => {
    res.status(401).json({ message: 'Authentication required' });
  };

  const app = express();
  app.use(
    '/api/events',
    createEventRoutes({
      eventService,
      authenticate,
      authorizeAdmin: authorizeRoles('ADMIN'),
    })
  );

  const response = await request(app)
    .patch('/api/events/event-1/seats')
    .send({ seats: 20 });

  expect(response.status).toBe(401);
  expect(eventService.addSeats).not.toHaveBeenCalled();
});



});

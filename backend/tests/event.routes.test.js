
import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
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
});

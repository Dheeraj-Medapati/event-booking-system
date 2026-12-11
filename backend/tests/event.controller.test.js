
import { describe, it, expect, vi } from 'vitest';
import { createEventController } from '../src/controllers/event.controller.js';

describe('Event controller - createEvent', () => {
  it('should create an event and return status 201', async () => {
    const mockEvent = {
      id: 'event-123',
      eventCode: 'EVT001',
      name: 'Tech Conference',
    };

    const eventService = {
      createEvent: vi.fn().mockResolvedValue(mockEvent),
    };

    const controller = createEventController(eventService);

    const req = {
      body: { eventCode: 'EVT001' },
    };

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    const next = vi.fn();

    await controller.createEvent(req, res, next);

    expect(eventService.createEvent).toHaveBeenCalledWith(req.body);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(mockEvent);
    expect(next).not.toHaveBeenCalled();
  });

  it('should forward errors to error middleware', async () => {
    const error = new Error('Event creation failed');

    const eventService = {
      createEvent: vi.fn().mockRejectedValue(error),
    };

    const controller = createEventController(eventService);

    const req = { body: {} };

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    const next = vi.fn();

    await controller.createEvent(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  it('should return upcoming events with status 200', async () => {
  const mockEvents = [
    { id: 'event-1', name: 'Tech Conference' },
    { id: 'event-2', name: 'Music Festival' },
  ];

  const eventService = {
    listUpcomingEvents: vi.fn().mockResolvedValue(mockEvents),
  };

  const controller = createEventController(eventService);

  const req = {};
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };
  const next = vi.fn();

  await controller.listUpcomingEvents(req, res, next);

  expect(eventService.listUpcomingEvents).toHaveBeenCalled();
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith(mockEvents);
  expect(next).not.toHaveBeenCalled();
});
it('should search events using query parameters and return status 200', async () => {
  const mockEvents = [
    { id: 'event-1', name: 'Tech Conference' },
  ];

  const filters = {
    name: 'Tech',
    category: 'Technology',
  };

  const eventService = {
    searchEvents: vi.fn().mockResolvedValue(mockEvents),
  };

  const controller = createEventController(eventService);

  const req = {
    query: filters,
  };

  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };

  const next = vi.fn();

  await controller.searchEvents(req, res, next);

  expect(eventService.searchEvents).toHaveBeenCalledWith(filters);
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith(mockEvents);
  expect(next).not.toHaveBeenCalled();
});
it('should update an event and return status 200', async () => {
  const updatedEvent = {
    id: 'event-1',
    name: 'Updated Tech Conference',
  };

  const eventService = {
    updateEvent: vi.fn().mockResolvedValue(updatedEvent),
  };

  const controller = createEventController(eventService);

  const req = {
    params: { id: 'event-1' },
    body: { name: 'Updated Tech Conference' },
  };

  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };

  const next = vi.fn();

  await controller.updateEvent(req, res, next);

  expect(eventService.updateEvent).toHaveBeenCalledWith(
    'event-1',
    req.body
  );
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith(updatedEvent);
  expect(next).not.toHaveBeenCalled();
});

it('should forward update errors to error middleware', async () => {
  const error = new Error('Event not found');

  const eventService = {
    updateEvent: vi.fn().mockRejectedValue(error),
  };

  const controller = createEventController(eventService);

  const req = {
    params: { id: 'invalid-id' },
    body: { name: 'Updated Event' },
  };

  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };

  const next = vi.fn();

  await controller.updateEvent(req, res, next);

  expect(next).toHaveBeenCalledWith(error);
});

it('should delete an event and return success response', async () => {
  const deletedEvent = {
    id: 'event-1',
    name: 'Tech Conference',
  };

  const eventService = {
    deleteEvent: vi.fn().mockResolvedValue(deletedEvent),
  };

  const controller = createEventController(eventService);

  const req = {
    params: { id: 'event-1' },
  };

  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };

  const next = vi.fn();

  await controller.deleteEvent(req, res, next);

  expect(eventService.deleteEvent).toHaveBeenCalledWith('event-1');
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith({
    message: 'Event deleted successfully',
    event: deletedEvent,
  });
  expect(next).not.toHaveBeenCalled();
});

it('should add seats and return updated event', async () => {
  const updatedEvent = {
    id: 'event-1',
    totalSeats: 120,
    availableSeats: 90,
  };

  const eventService = {
    addSeats: vi.fn().mockResolvedValue(updatedEvent),
  };

  const controller = createEventController(eventService);

  const req = {
    params: { id: 'event-1' },
    body: { seats: 20 },
  };

  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };

  const next = vi.fn();

  await controller.addSeats(req, res, next);

  expect(eventService.addSeats).toHaveBeenCalledWith('event-1', 20);
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith(updatedEvent);
  expect(next).not.toHaveBeenCalled();
});


});


import { describe, it, expect, vi } from 'vitest';
import {
  createEvent,
  createEventService,
} from '../src/services/event.service.js';

describe('Event service - createEvent', () => {
  const validEvent = {
    eventCode: 'EVT001',
    name: 'Tech Conference',
    venue: 'Hyderabad Convention Centre',
    category: 'Technology',
    dateTime: '2027-06-15T10:00:00.000Z',
    ticketPrice: 500,
    totalSeats: 100,
  };

  it('should create an event with available seats equal to total seats', async () => {
    const eventRepository = {
      findByEventCode: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockImplementation((data) =>
        Promise.resolve(data)
      ),
    };

    const result = await createEvent(validEvent, { eventRepository });

    expect(eventRepository.findByEventCode).toHaveBeenCalledWith('EVT001');
    expect(eventRepository.create).toHaveBeenCalledWith({
      ...validEvent,
      availableSeats: 100,
    });
    expect(result.availableSeats).toBe(100);
  });

  it('should reject duplicate event codes', async () => {
    const eventRepository = {
      findByEventCode: vi.fn().mockResolvedValue({ id: 'event-123' }),
      create: vi.fn(),
    };

    await expect(
      createEvent(validEvent, { eventRepository })
    ).rejects.toMatchObject({
      message: 'Event code already exists',
      statusCode: 409,
    });

    expect(eventRepository.create).not.toHaveBeenCalled();
  });

  it('should reject invalid event data', async () => {
    const eventRepository = {
      findByEventCode: vi.fn(),
      create: vi.fn(),
    };

    await expect(
      createEvent({ ...validEvent, totalSeats: 0 }, { eventRepository })
    ).rejects.toMatchObject({
      statusCode: 400,
    });

    expect(eventRepository.findByEventCode).not.toHaveBeenCalled();
    expect(eventRepository.create).not.toHaveBeenCalled();
  });

  it('should return upcoming events from the repository', async () => {
    const mockEvents = [
      { id: 'event-1', name: 'Tech Conference' },
      { id: 'event-2', name: 'Music Festival' },
    ];

    const eventRepository = {
      findUpcoming: vi.fn().mockResolvedValue(mockEvents),
    };

    const service = createEventService(eventRepository);
    const result = await service.listUpcomingEvents();

    expect(eventRepository.findUpcoming).toHaveBeenCalled();
    expect(result).toEqual(mockEvents);
  });

  it('should search events using the supplied filters', async () => {
    const filters = {
      name: 'Tech',
      category: 'Technology',
      minPrice: 100,
    };

    const mockEvents = [
      { id: 'event-1', name: 'Tech Conference' },
    ];

    const eventRepository = {
      search: vi.fn().mockResolvedValue(mockEvents),
    };

    const service = createEventService(eventRepository);
    const result = await service.searchEvents(filters);

    expect(eventRepository.search).toHaveBeenCalledWith(filters);
    expect(result).toEqual(mockEvents);
  });

  it('should update an existing event', async () => {
    const existingEvent = {
      id: 'event-1',
      eventCode: 'EVT001',
      name: 'Tech Conference',
      venue: 'Hyderabad Convention Centre',
      category: 'Technology',
      dateTime: '2027-06-15T10:00:00.000Z',
      ticketPrice: 500,
      totalSeats: 100,
      availableSeats: 100,
    };

    const eventData = {
      name: 'Updated Tech Conference',
      venue: 'Hyderabad',
    };

    const updatedEvent = {
      ...existingEvent,
      ...eventData,
    };

    const eventRepository = {
      findById: vi.fn().mockResolvedValue(existingEvent),
      update: vi.fn().mockResolvedValue(updatedEvent),
    };

    const service = createEventService(eventRepository);
    const result = await service.updateEvent('event-1', eventData);

    expect(eventRepository.findById).toHaveBeenCalledWith('event-1');
    expect(eventRepository.update).toHaveBeenCalledWith('event-1', eventData);
    expect(result).toEqual(updatedEvent);
  });

  it('should reject updating an event that does not exist', async () => {
    const eventRepository = {
      findById: vi.fn().mockResolvedValue(null),
      update: vi.fn(),
    };

    const service = createEventService(eventRepository);

    await expect(
      service.updateEvent('invalid-id', {
        name: 'Updated Tech Conference',
      })
    ).rejects.toMatchObject({
      message: 'Event not found',
      statusCode: 404,
    });

    expect(eventRepository.update).not.toHaveBeenCalled();
  });

  it('should recalculate available seats when total seats increase', async () => {
  const existingEvent = {
    id: 'event-1',
    eventCode: 'EVT001',
    name: 'Tech Conference',
    venue: 'Hyderabad Convention Centre',
    category: 'Technology',
    dateTime: '2027-06-15T10:00:00.000Z',
    ticketPrice: 500,
    totalSeats: 100,
    availableSeats: 70,
  };

  const eventRepository = {
    findById: vi.fn().mockResolvedValue(existingEvent),
    update: vi.fn().mockImplementation((id, data) =>
      Promise.resolve({ ...existingEvent, ...data })
    ),
  };

  const service = createEventService(eventRepository);

  await service.updateEvent('event-1', { totalSeats: 120 });

  expect(eventRepository.update).toHaveBeenCalledWith('event-1', {
    totalSeats: 120,
    availableSeats: 90,
  });
});

it('should reject reducing total seats below already booked seats', async () => {
  const existingEvent = {
    id: 'event-1',
    eventCode: 'EVT001',
    name: 'Tech Conference',
    venue: 'Hyderabad Convention Centre',
    category: 'Technology',
    dateTime: '2027-06-15T10:00:00.000Z',
    ticketPrice: 500,
    totalSeats: 100,
    availableSeats: 70,
  };

  const eventRepository = {
    findById: vi.fn().mockResolvedValue(existingEvent),
    update: vi.fn(),
  };

  const service = createEventService(eventRepository);

  await expect(
    service.updateEvent('event-1', { totalSeats: 20 })
  ).rejects.toMatchObject({
    message: 'Total seats cannot be less than already booked seats',
    statusCode: 400,
  });

  expect(eventRepository.update).not.toHaveBeenCalled();
});

it('should delete an event without bookings', async () => {
  const existingEvent = { id: 'event-1', name: 'Tech Conference' };

  const eventRepository = {
    findById: vi.fn().mockResolvedValue(existingEvent),
    countBookings: vi.fn().mockResolvedValue(0),
    delete: vi.fn().mockResolvedValue(existingEvent),
  };

  const service = createEventService(eventRepository);

  const result = await service.deleteEvent('event-1');

  expect(eventRepository.findById).toHaveBeenCalledWith('event-1');
  expect(eventRepository.countBookings).toHaveBeenCalledWith('event-1');
  expect(eventRepository.delete).toHaveBeenCalledWith('event-1');
  expect(result).toEqual(existingEvent);
});

it('should reject deleting an event that does not exist', async () => {
  const eventRepository = {
    findById: vi.fn().mockResolvedValue(null),
    countBookings: vi.fn(),
    delete: vi.fn(),
  };

  const service = createEventService(eventRepository);

  await expect(
    service.deleteEvent('invalid-id')
  ).rejects.toMatchObject({
    message: 'Event not found',
    statusCode: 404,
  });

  expect(eventRepository.countBookings).not.toHaveBeenCalled();
  expect(eventRepository.delete).not.toHaveBeenCalled();
});

it('should reject deleting an event with existing bookings', async () => {
  const existingEvent = { id: 'event-1', name: 'Tech Conference' };

  const eventRepository = {
    findById: vi.fn().mockResolvedValue(existingEvent),
    countBookings: vi.fn().mockResolvedValue(3),
    delete: vi.fn(),
  };

  const service = createEventService(eventRepository);

  await expect(
    service.deleteEvent('event-1')
  ).rejects.toMatchObject({
    message: 'Cannot delete an event with existing bookings',
    statusCode: 409,
  });

  expect(eventRepository.delete).not.toHaveBeenCalled();
});

it('should increase total and available seats', async () => {
  const existingEvent = {
    id: 'event-1',
    totalSeats: 100,
    availableSeats: 70,
  };

  const eventRepository = {
    findById: vi.fn().mockResolvedValue(existingEvent),
    update: vi.fn().mockResolvedValue({
      ...existingEvent,
      totalSeats: 120,
      availableSeats: 90,
    }),
  };

  const service = createEventService(eventRepository);

  const result = await service.addSeats('event-1', 20);

  expect(eventRepository.update).toHaveBeenCalledWith('event-1', {
    totalSeats: 120,
    availableSeats: 90,
  });

  expect(result.totalSeats).toBe(120);
  expect(result.availableSeats).toBe(90);
});

it('should reject invalid additional seat counts', async () => {
  const eventRepository = {
    findById: vi.fn(),
    update: vi.fn(),
  };

  const service = createEventService(eventRepository);

  await expect(
    service.addSeats('event-1', 0)
  ).rejects.toMatchObject({
    message: 'Additional seats must be a positive integer',
    statusCode: 400,
  });

  expect(eventRepository.findById).not.toHaveBeenCalled();
});

it('should reject adding seats to a non-existent event', async () => {
  const eventRepository = {
    findById: vi.fn().mockResolvedValue(null),
    update: vi.fn(),
  };

  const service = createEventService(eventRepository);

  await expect(
    service.addSeats('invalid-id', 20)
  ).rejects.toMatchObject({
    message: 'Event not found',
    statusCode: 404,
  });

  expect(eventRepository.update).not.toHaveBeenCalled();
});


});



import { describe, it, expect, vi } from 'vitest';
import { createEventRepository } from '../src/repositories/event.repository.js';

describe('Event repository', () => {
    
  it('should find an event by event code', async () => {
    const mockEvent = {
      id: 'event-123',
      eventCode: 'EVT001',
      name: 'Tech Conference',
    };

    const prisma = {
      event: {
        findUnique: vi.fn().mockResolvedValue(mockEvent),
      },
    };

    const repository = createEventRepository(prisma);

    const result = await repository.findByEventCode('EVT001');

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { eventCode: 'EVT001' },
    });
    expect(result).toEqual(mockEvent);
  });

  it('should create an event', async () => {
    const eventData = {
      eventCode: 'EVT001',
      name: 'Tech Conference',
      venue: 'Hyderabad Convention Centre',
      category: 'Technology',
      dateTime: new Date('2027-06-15T10:00:00.000Z'),
      ticketPrice: 500,
      totalSeats: 100,
      availableSeats: 100,
    };

    const mockEvent = { id: 'event-123', ...eventData };

    const prisma = {
      event: {
        create: vi.fn().mockResolvedValue(mockEvent),
      },
    };

    const repository = createEventRepository(prisma);

    const result = await repository.create(eventData);

    expect(prisma.event.create).toHaveBeenCalledWith({
      data: eventData,
    });
    expect(result).toEqual(mockEvent);
  });


it('should find upcoming events ordered by date', async () => {
  const mockEvents = [
    { id: 'event-1', name: 'Tech Conference' },
    { id: 'event-2', name: 'Music Festival' },
  ];

  const prisma = {
    event: {
      findMany: vi.fn().mockResolvedValue(mockEvents),
    },
  };

  const repository = createEventRepository(prisma);

  const result = await repository.findUpcoming();

  expect(prisma.event.findMany).toHaveBeenCalledWith({
    where: {
      dateTime: {
        gt: expect.any(Date),
      },
    },
    orderBy: {
      dateTime: 'asc',
    },
  });

  expect(result).toEqual(mockEvents);
});

it('should search events using the supplied filters', async () => {
  const mockEvents = [
    { id: 'event-1', name: 'Tech Conference' },
  ];

  const prisma = {
    event: {
      findMany: vi.fn().mockResolvedValue(mockEvents),
    },
  };

  const repository = createEventRepository(prisma);

  const filters = {
    name: 'Tech',
    venue: 'Hyderabad',
    category: 'Technology',
    startDate: '2027-01-01',
    endDate: '2027-12-31',
    minPrice: 100,
    maxPrice: 1000,
  };

  const result = await repository.search(filters);

  expect(prisma.event.findMany).toHaveBeenCalledWith({
    where: {
      dateTime: {
        gt: expect.any(Date),
        gte: new Date('2027-01-01'),
        lte: new Date('2027-12-31'),
      },
      ticketPrice: {
        gte: 100,
        lte: 1000,
      },
      name: {
        contains: 'Tech',
        mode: 'insensitive',
      },
      venue: {
        contains: 'Hyderabad',
        mode: 'insensitive',
      },
      category: 'Technology',
    },
    orderBy: {
      dateTime: 'asc',
    },
  });

  expect(result).toEqual(mockEvents);
});

it('should update an event by its id', async () => {
  const updatedEvent = {
    id: 'event-1',
    name: 'Updated Tech Conference',
    venue: 'Hyderabad',
  };

  const prisma = {
    event: {
      update: vi.fn().mockResolvedValue(updatedEvent),
    },
  };

  const repository = createEventRepository(prisma);

  const result = await repository.update('event-1', {
    name: 'Updated Tech Conference',
    venue: 'Hyderabad',
  });

  expect(prisma.event.update).toHaveBeenCalledWith({
    where: { id: 'event-1' },
    data: {
      name: 'Updated Tech Conference',
      venue: 'Hyderabad',
    },
  });

  expect(result).toEqual(updatedEvent);
});

it('should count bookings for an event', async () => {
  const prisma = {
    booking: {
      count: vi.fn().mockResolvedValue(5),
    },
  };

  const repository = createEventRepository(prisma);

  const result = await repository.countBookings('event-1');

  expect(prisma.booking.count).toHaveBeenCalledWith({
    where: { eventId: 'event-1' },
  });
  expect(result).toBe(5);
});

it('should delete an event by ID', async () => {
  const deletedEvent = {
    id: 'event-1',
    name: 'Tech Conference',
  };

  const prisma = {
    event: {
      delete: vi.fn().mockResolvedValue(deletedEvent),
    },
  };

  const repository = createEventRepository(prisma);

  const result = await repository.delete('event-1');

  expect(prisma.event.delete).toHaveBeenCalledWith({
    where: { id: 'event-1' },
  });
  expect(result).toEqual(deletedEvent);
});


});

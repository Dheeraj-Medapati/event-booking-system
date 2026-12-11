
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


});

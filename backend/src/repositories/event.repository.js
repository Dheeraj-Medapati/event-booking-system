
export function createEventRepository(prisma) {
  return {
    findByEventCode(eventCode) {
      return prisma.event.findUnique({
        where: { eventCode },
      });
    },

    create(eventData) {
      return prisma.event.create({
        data: eventData,
      });
    },

    findUpcoming() {
      return prisma.event.findMany({
        where: {
          dateTime: {
            gt: new Date(),
          },
        },
        orderBy: {
          dateTime: 'asc',
        },
      });
    },

    search(filters) {
      const {
        name,
        venue,
        category,
        startDate,
        endDate,
        minPrice,
        maxPrice,
      } = filters;

      const where = {
        dateTime: {
        gt: new Date(),
        
        },
      };

      if (startDate) {
        where.dateTime.gte = new Date(startDate);
      }

      if (endDate) {
        where.dateTime.lte = new Date(endDate);
      }

      if (minPrice !== undefined || maxPrice !== undefined) {
        where.ticketPrice = {};

        if (minPrice !== undefined) {
          where.ticketPrice.gte = minPrice;
        }

        if (maxPrice !== undefined) {
          where.ticketPrice.lte = maxPrice;
        }
      }

      if (name) {
        where.name = {
          contains: name,
          mode: 'insensitive',
        };
      }

      if (venue) {
        where.venue = {
          contains: venue,
          mode: 'insensitive',
        };
      }

      if (category) {
        where.category = category;
      }

      return prisma.event.findMany({
        where,
        orderBy: {
          dateTime: 'asc',
        },
      });
    },
    update(eventId, eventData) {
        return prisma.event.update({
            where: { id: eventId },
            data: eventData,
        });
    },
    findById(eventId) {
        return prisma.event.findUnique({
            where: { id: eventId },
        });
    },
    countBookings(eventId) {
        return prisma.booking.count({
            where: { eventId },
        });
    },

    delete(eventId) {
        return prisma.event.delete({
            where: { id: eventId },
        });
    },
  };
}

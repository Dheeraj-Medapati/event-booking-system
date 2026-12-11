export function createBookingRepository(prisma) {
  return {
    create(bookingData) {
      return prisma.booking.create({
        data: bookingData,
      });
    },

    findById(bookingId) {
      return prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          event: true,
        },
      });
    },

    findByUserId(userId) {
      return prisma.booking.findMany({
        where: { userId },
        include: {
          event: true,
        },
        orderBy: {
          bookedAt: 'desc',
        },
      });
    },
    createWithTransaction(eventId, tickets, bookingData) {
        return prisma.$transaction(async (transaction) => {
            const result = await transaction.event.updateMany({
            where: {
                id: eventId,
                dateTime: { gt: new Date() },
                availableSeats: { gte: tickets },
            },
            data: {
                availableSeats: {
                decrement: tickets,
                },
            },
            });

            if (result.count === 0) {
            return null;
            }

            return transaction.booking.create({
            data: bookingData,
            include: {
                event: true,
            },
            });
        });
    },

    cancelWithTransaction(bookingId, userId, tickets, eventId) {
        return prisma.$transaction(async (transaction) => {
            const result = await transaction.booking.updateMany({
            where: {
                id: bookingId,
                userId,
                status: 'CONFIRMED',
            },
            data: {
                status: 'CANCELLED',
            },
            });

            if (result.count === 0) {
            return null;
            }

            await transaction.event.update({
            where: {
                id: eventId,
            },
            data: {
                availableSeats: {
                increment: tickets,
                },
            },
            });

            return transaction.booking.findUnique({
            where: {
                id: bookingId,
            },
            include: {
                event: true,
            },
            });
        });
    },


  };
}
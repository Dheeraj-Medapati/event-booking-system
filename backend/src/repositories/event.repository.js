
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
  };
}

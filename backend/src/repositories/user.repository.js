
export function createUserRepository(prisma) {
  return {
    findByEmail(email) {
      return prisma.user.findUnique({
        where: { email },
      });
    },

    create(userData) {
      return prisma.user.create({
        data: userData,
      });
    },
  };
}

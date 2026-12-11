
import { describe, it, expect, vi } from 'vitest';
import { createUserRepository } from '../src/repositories/user.repository.js';

describe('User repository', () => {
  it('should find a user by email', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'admin@test.com',
    };

    const prisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue(mockUser),
      },
    };

    const repository = createUserRepository(prisma);

    const result = await repository.findByEmail('admin@test.com');

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'admin@test.com' },
    });
    expect(result).toEqual(mockUser);
  });

  it('should create a user', async () => {
    const userData = {
      name: 'Admin Test',
      email: 'admin@test.com',
      passwordHash: 'hashed-password',
    };

    const mockUser = {
      id: 'user-123',
      ...userData,
      role: 'USER',
    };

    const prisma = {
      user: {
        create: vi.fn().mockResolvedValue(mockUser),
      },
    };

    const repository = createUserRepository(prisma);

    const result = await repository.create(userData);

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: userData,
    });
    expect(result).toEqual(mockUser);
  });
});

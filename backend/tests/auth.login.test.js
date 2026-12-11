
import { describe, it, expect, vi } from 'vitest';
import { loginUser } from '../src/services/auth.service.js';


describe('loginUser', () => {
  it('should login successfully with valid credentials', async () => {
    const user = {
      id: 'user-123',
      name: 'Dheeraj',
      email: 'dheeraj@example.com',
      passwordHash: 'hashed-password',
      role: 'USER',
    };

    const userRepository = {
      findByEmail: vi.fn().mockResolvedValue(user),
    };

    const passwordHasher = {
      compare: vi.fn().mockResolvedValue(true),
    };

    const tokenGenerator = {
      generate: vi.fn().mockReturnValue('mock-jwt-token'),
    };

    const result = await loginUser(
      { email: 'dheeraj@example.com', password: 'password123' },
      { userRepository, passwordHasher, tokenGenerator }
    );

    expect(userRepository.findByEmail).toHaveBeenCalledWith(
      'dheeraj@example.com'
    );

    expect(passwordHasher.compare).toHaveBeenCalledWith(
      'password123',
      'hashed-password'
    );

    expect(tokenGenerator.generate).toHaveBeenCalledWith({
      userId: 'user-123',
      role: 'USER',
    });

    expect(result.token).toBe('mock-jwt-token');
    expect(result.user).toEqual({
      id: 'user-123',
      name: 'Dheeraj',
      email: 'dheeraj@example.com',
      role: 'USER',
    });
  });


it('should reject login when user does not exist', async () => {
  const userRepository = {
    findByEmail: vi.fn().mockResolvedValue(null),
  };

  const passwordHasher = {
    compare: vi.fn(),
  };

  const tokenGenerator = {
    generate: vi.fn(),
  };

  await expect(
    loginUser(
      { email: 'unknown@example.com', password: 'password123' },
      { userRepository, passwordHasher, tokenGenerator }
    )
  ).rejects.toMatchObject({
    message: 'Invalid email or password',
    statusCode: 401,
  });

  expect(passwordHasher.compare).not.toHaveBeenCalled();
  expect(tokenGenerator.generate).not.toHaveBeenCalled();
});

it('should reject login when password is incorrect', async () => {
  const userRepository = {
    findByEmail: vi.fn().mockResolvedValue({
      id: 'user-123',
      email: 'dheeraj@example.com',
      passwordHash: 'hashed-password',
    }),
  };

  const passwordHasher = {
    compare: vi.fn().mockResolvedValue(false),
  };

  const tokenGenerator = {
    generate: vi.fn(),
  };

  await expect(
    loginUser(
      { email: 'dheeraj@example.com', password: 'wrong-password' },
      { userRepository, passwordHasher, tokenGenerator }
    )
  ).rejects.toMatchObject({
    message: 'Invalid email or password',
    statusCode: 401,
  });

  expect(tokenGenerator.generate).not.toHaveBeenCalled();
});

it('should reject login when email is missing', async () => {
  await expect(
    loginUser(
      { password: 'password123' },
      {
        userRepository: {},
        passwordHasher: {},
        tokenGenerator: {},
      }
    )
  ).rejects.toMatchObject({
    message: 'Email and password are required',
    statusCode: 400,
  });
});

it('should reject login when password is missing', async () => {
  await expect(
    loginUser(
      { email: 'dheeraj@example.com' },
      {
        userRepository: {},
        passwordHasher: {},
        tokenGenerator: {},
      }
    )
  ).rejects.toMatchObject({
    message: 'Email and password are required',
    statusCode: 400,
  });
});

});


import { describe, it, expect, vi } from 'vitest';
import { registerUser } from '../src/services/auth.service.js';

describe('User Registration', () => {
  it('should register a user successfully', async () => {
    const userRepository = {
      findByEmail: vi.fn().mockResolvedValue(null),

      create: vi.fn().mockImplementation(async (user) => ({
        id: 'user-1',
        name: user.name,
        email: user.email,
        role: 'USER'
      }))
    };

    const passwordHasher = {
      hash: vi.fn().mockResolvedValue('hashed_password')
    };

    const user = await registerUser(
      {
        name: 'Dheeraj',
        email: 'dheeraj@example.com',
        password: 'Password123'
      },
      { userRepository, passwordHasher }
    );

    expect(user.email).toBe('dheeraj@example.com');
    expect(user.name).toBe('Dheeraj');
    expect(userRepository.create).toHaveBeenCalled();
    expect(passwordHasher.hash).toHaveBeenCalledWith('Password123');
  });

it('should reject registration if email already exists', async () => {
  const userRepository = {
    findByEmail: vi.fn().mockResolvedValue({
      id: 'user-1',
      email: 'dheeraj@example.com'
    }),
    create: vi.fn()
  };

  const passwordHasher = {
    hash: vi.fn()
  };

  await expect(
    registerUser(
      {
        name: 'Another User',
        email: 'dheeraj@example.com',
        password: 'Password123'
      },
      { userRepository, passwordHasher }
    )
  ).rejects.toMatchObject({
    message: 'Email already registered',
    statusCode: 409
  });

  expect(passwordHasher.hash).not.toHaveBeenCalled();
  expect(userRepository.create).not.toHaveBeenCalled();
});


it('should reject registration with invalid input', async () => {
  const userRepository = {
    findByEmail: vi.fn(),
    create: vi.fn()
  };

  const passwordHasher = {
    hash: vi.fn()
  };

  await expect(
    registerUser(
      {
        name: '',
        email: 'invalid-email',
        password: ''
      },
      { userRepository, passwordHasher }
    )
  ).rejects.toMatchObject({
    message: 'Name is required'
  });

  expect(userRepository.findByEmail).not.toHaveBeenCalled();
  expect(passwordHasher.hash).not.toHaveBeenCalled();
  expect(userRepository.create).not.toHaveBeenCalled();
});

it('should return 400 status for invalid input', async () => {
  const userRepository = {
    findByEmail: vi.fn(),
    create: vi.fn()
  };

  const passwordHasher = {
    hash: vi.fn()
  };

  await expect(
    registerUser(
      {
        name: '',
        email: 'dheeraj@example.com',
        password: 'Password123'
      },
      { userRepository, passwordHasher }
    )
  ).rejects.toMatchObject({
    message: 'Name is required',
    statusCode: 400
  });
});


});



import { describe, it, expect, vi } from 'vitest';
import { createAuthController } from '../src/controllers/auth.controller.js';

describe('Auth controller', () => {
  it('should register a user and return 201', async () => {
    const user = {
      id: 'user-123',
      name: 'Test User',
      email: 'test@example.com',
    };

    const authService = {
      registerUser: vi.fn().mockResolvedValue(user),
    };

    const controller = createAuthController(authService);

    const req = {
      body: {
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password@123',
      },
    };

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    const next = vi.fn();

    await controller.register(req, res, next);

    expect(authService.registerUser).toHaveBeenCalledWith(req.body);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(user);
    expect(next).not.toHaveBeenCalled();
  });

  it('should forward registration errors', async () => {
    const error = new Error('Email already registered');

    const authService = {
      registerUser: vi.fn().mockRejectedValue(error),
    };

    const controller = createAuthController(authService);

    const req = { body: {} };
    const res = {};
    const next = vi.fn();

    await controller.register(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });


it('should login a user and return 200', async () => {
  const result = {
    user: {
      id: 'user-123',
      email: 'test@example.com',
      role: 'USER',
    },
    token: 'mock-jwt-token',
  };

  const authService = {
    loginUser: vi.fn().mockResolvedValue(result),
  };

  const controller = createAuthController(authService);

  const req = {
    body: {
      email: 'test@example.com',
      password: 'Password@123',
    },
  };

  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };

  const next = vi.fn();

  await controller.login(req, res, next);

  expect(authService.loginUser).toHaveBeenCalledWith(req.body);
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith(result);
  expect(next).not.toHaveBeenCalled();
});

it('should forward login errors', async () => {
  const error = new Error('Invalid email or password');

  const authService = {
    loginUser: vi.fn().mockRejectedValue(error),
  };

  const controller = createAuthController(authService);

  const req = { body: {} };
  const res = {};
  const next = vi.fn();

  await controller.login(req, res, next);

  expect(next).toHaveBeenCalledWith(error);
});


});

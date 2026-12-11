
import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createAuthRoutes } from '../src/routes/auth.routes.js';

describe('Auth routes', () => {
  const app = express();
  app.use(express.json());

  const authService = {
    registerUser: vi.fn().mockResolvedValue({
      id: 'user-123',
      name: 'Test User',
      email: 'test@example.com',
    }),

    loginUser: vi.fn().mockResolvedValue({
      user: {
        id: 'user-123',
        email: 'test@example.com',
        role: 'USER',
      },
      token: 'mock-jwt-token',
    }),
  };

  app.use('/api/auth', createAuthRoutes({ authService }));

  it('should register a user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password@123',
      });

    expect(response.status).toBe(201);
    expect(response.body.email).toBe('test@example.com');
    expect(authService.registerUser).toHaveBeenCalled();
  });

  it('should login a user', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'Password@123',
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toBe('mock-jwt-token');
    expect(authService.loginUser).toHaveBeenCalled();
  });
});

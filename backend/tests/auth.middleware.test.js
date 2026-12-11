
import 'dotenv/config';
import express from 'express';
import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { generateToken } from '../src/utils/tokenGenerator.js';
import { authenticate } from '../src/middleware/auth.middleware.js';

describe('Authentication middleware', () => {
  const app = express();

  app.get('/protected', authenticate, (req, res) => {
    res.status(200).json({ user: req.user });
  });

  it('should reject requests without an authorization token', async () => {
    const response = await request(app).get('/protected');

    expect(response.status).toBe(401);
  });

  it('should reject requests with an invalid token', async () => {
    const response = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer invalid-token');

    expect(response.status).toBe(401);
  });

  it('should allow requests with a valid token', async () => {
    const token = generateToken({
      userId: 'user-123',
      role: 'USER',
    });

    const response = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user.userId).toBe('user-123');
    expect(response.body.user.role).toBe('USER');
  });
});


import express from 'express';
import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { authorizeRoles } from '../src/middleware/authorize.middleware.js';

describe('Role-based authorization middleware', () => {
  const app = express();

  app.get('/admin', (req, res, next) => {
    req.user = { userId: 'user-123', role: 'ADMIN' };
    next();
  }, authorizeRoles('ADMIN'), (req, res) => {
    res.status(200).json({ message: 'Admin access granted' });
  });

  app.get('/user', (req, res, next) => {
    req.user = { userId: 'user-456', role: 'USER' };
    next();
  }, authorizeRoles('ADMIN'), (req, res) => {
    res.status(200).json({ message: 'Access granted' });
  });

  it('should allow users with the required role', async () => {
    const response = await request(app).get('/admin');

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Admin access granted');
  });

  it('should reject users without the required role', async () => {
    const response = await request(app).get('/user');

    expect(response.status).toBe(403);
    expect(response.body.message).toBe('Access forbidden');
  });
});

import 'dotenv/config';
import { describe, it, expect } from 'vitest';
import jwt from 'jsonwebtoken';
import {
  generateToken,
  verifyToken,
} from '../src/utils/tokenGenerator.js';


import {
  generateToken,
  verifyToken,
} from '../src/utils/tokenGenerator.js';

describe('tokenGenerator', () => {
  it('should generate a valid JWT containing user details', () => {
    const token = generateToken({
      userId: 'user-123',
      role: 'USER',
    });

    const decoded = jwt.decode(token);

    expect(decoded.userId).toBe('user-123');
    expect(decoded.role).toBe('USER');
  });

  it('should verify a valid JWT and return its payload', () => {
    const token = generateToken({
      userId: 'user-123',
      role: 'USER',
    });

    const decoded = verifyToken(token);

    expect(decoded.userId).toBe('user-123');
    expect(decoded.role).toBe('USER');
  });

  it('should reject an invalid JWT', () => {
    expect(() => verifyToken('invalid-token')).toThrow();
  });
});

import { AppError } from '../utils/AppError.js';

export function validateRegistration({ name, email, password }) {
  if (!name || !name.trim()) {
    throw new AppError('Name is required', 400);
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError('Invalid email', 400);
  }

  if (!password || !password.trim()) {
    throw new AppError('Password is required', 400);
  }
}
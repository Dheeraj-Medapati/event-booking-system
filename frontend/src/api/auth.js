
import api from './axios';

export function registerUser(userData) {
  return api.post('/auth/register', userData);
}

export function loginUser(credentials) {
  return api.post('/auth/login', credentials);
}

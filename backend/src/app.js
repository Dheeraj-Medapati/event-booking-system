
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';

import prisma from './config/database.js';

import { createUserRepository } from './repositories/user.repository.js';
import { createEventRepository } from './repositories/event.repository.js';

import { registerUser, loginUser } from './services/auth.service.js';
import { createEventService } from './services/event.service.js';

import { createAuthRoutes } from './routes/auth.routes.js';
import { createEventRoutes } from './routes/event.routes.js';

import { authenticate } from './middleware/auth.middleware.js';
import { authorizeRoles } from './middleware/authorize.middleware.js';

import { generateToken } from './utils/tokenGenerator.js';

const app = express();

app.use(cors());
app.use(express.json());

// Password hashing
const passwordHasher = {
  hash: (password) => bcrypt.hash(password, 10),
  compare: (password, hash) => bcrypt.compare(password, hash),
};

// Repositories
const userRepository = createUserRepository(prisma);
const eventRepository = createEventRepository(prisma);

// Authentication service dependencies
const tokenGenerator = {
  generate: generateToken,
};

const authService = {
  registerUser: (data) =>
    registerUser(data, { userRepository, passwordHasher }),

  loginUser: (data) =>
    loginUser(data, {
      userRepository,
      passwordHasher,
      tokenGenerator,
    }),
};

// Event service
const eventService = createEventService(eventRepository);

// Routes
app.use('/api/auth', createAuthRoutes({ authService }));

app.use(
  '/api/events',
  createEventRoutes({
    eventService,
    authenticate,
    authorizeAdmin: authorizeRoles('ADMIN'),
  })
);

app.get('/health', (req, res) => {
  res.status(200).json({
    message: 'Event Booking API is running',
  });
});

// Central error handler
app.use((error, req, res, next) => {
  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    message: error.statusCode
      ? error.message
      : 'Internal server error',
  });
});

export default app;

# Event Ticket Booking System

A full-stack Event Ticket Booking System built with **React, Node.js, Express, PostgreSQL, and Prisma**. The application allows users to browse and search events, book tickets, manage their bookings, and cancel reservations. Administrators can create, update, delete, and manage events and their available seats.

**Live Demo:** [Event Ticket Booking System](https://frontend-rust-sigma-1f6lvivh5f.vercel.app/)

The project follows a layered backend architecture, role-based access control, transactional booking operations, and test-driven development practices.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Prerequisites](#prerequisites)
- [Local Setup](#local-setup)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Backend Setup](#2-backend-setup)
  - [3. Database Setup](#3-database-setup)
  - [4. Frontend Setup](#4-frontend-setup)
- [Running the Application](#running-the-application)
- [Running Tests](#running-tests)
- [Booking Business Rules](#booking-business-rules)
- [API Overview](#api-overview)
- [Security](#security)
- [My AI Usage](#my-ai-usage)
- [Future Improvements](#future-improvements)

## Project Overview

The Event Ticket Booking System provides separate experiences for regular users and administrators.

**For users:**
- Register and log in securely.
- Browse upcoming events.
- Search and filter events by name, venue, category, date, and price.
- Book one or more tickets.
- View booking history and booking status.
- Cancel eligible bookings.

**For administrators:**
- Create new events.
- View and manage existing events.
- Update event information.
- Delete events.
- Add seats to existing events.

The backend handles authentication, authorization, validation, and booking operations. PostgreSQL provides persistent storage, while Prisma ORM manages database access.

## Features

### Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes.
- Role-based access for USER and ADMIN.

### Event Management
- Create, update, and delete events.
- View upcoming events.
- Search and filter events.
- Manage ticket prices and seat availability.
- Add additional seats to events.
- Enforce unique event codes.

### Ticket Booking
- Book multiple tickets in one request.
- Automatically calculate total booking price.
- Prevent bookings when seats are insufficient.
- Prevent booking past events.
- Store booking details and booking-time price.
- View personal booking history.
- Cancel eligible bookings.
- Restore available seats after cancellation.

### Reliability
- Database transactions for booking and cancellation operations.
- Input validation.
- Centralized error handling.
- Separation of controllers, services, and repositories.
- Automated backend and frontend tests.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Backend Testing | Vitest, Supertest |
| Frontend Testing | Vitest, React Testing Library |
| Version Control | Git, GitHub |

## Project Structure

```text
event-booking-system/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── tests/
│   │   ├── auth.controller.test.js
│   │   ├── auth.login.test.js
│   │   ├── auth.middleware.test.js
│   │   ├── auth.routes.test.js
│   │   ├── auth.service.test.js
│   │   ├── authorize.middleware.test.js
│   │   ├── booking.controller.test.js
│   │   ├── booking.repository.test.js
│   │   ├── booking.routes.test.js
│   │   ├── booking.service.test.js
│   │   ├── booking.validator.test.js
│   │   ├── event.controller.test.js
│   │   ├── event.repository.test.js
│   │   ├── event.routes.test.js
│   │   ├── event.service.test.js
│   │   ├── event.validator.test.js
│   │   ├── tokenGenerator.test.js
│   │   └── user.repository.test.js
│   │
│   ├── .env                  # Local environment variables (not committed)
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── auth.js
│   │   │   ├── axios.js
│   │   │   ├── bookings.js
│   │   │   └── events.js
│   │   │
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   │
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   └── AdminDashboard.jsx
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── Login.test.jsx
│   │   │   │   └── Register.jsx
│   │   │   ├── bookings/
│   │   │   │   └── MyBookings.jsx
│   │   │   └── events/
│   │   │       └── Dashboard.jsx
│   │   │
│   │   ├── routes/
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── test/
│   │   │   └── setup.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── .env                  # Local environment variables (not committed)
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── screenshot/
│   ├── admindashboard.png
│   ├── admineditevent.png
│   ├── admineventmanage.png
│   ├── eventbooking.png
│   ├── eventsearchfilter.png
│   ├── login.png
│   ├── register.png
│   ├── userbookingpage.png
│   └── userdashboard.png
│
├── prompts/
│   └── [AI conversation history files]
│
├── .gitignore
└── README.md
```

## Screenshots

The following screenshots demonstrate the application's main workflows.

### Authentication

**Login Page**

![Login Page](screenshots/login.png)

**Registration Page**

![Registration Page](screenshots/register.png)

### User Dashboard

**User Dashboard**

![User Dashboard](screenshots/userdashboard.png)

![User Dashboard](screenshots/userdashboard1.png)

**Event Search and Filters**

![Event Search and Filters](screenshots/eventsearchfilter.png)

**Event Booking**

![Event Booking](screenshots/eventbooking.png)

**My Bookings**

![User Booking Page](screenshots/userbookingpage.png)

### Admin Dashboard

**Admin Dashboard**

![Admin Dashboard](screenshots/admindashboard.png)

**Admin Event Management**

![Admin Event Management](screenshots/admineventmanage.png)

**Edit Event**

![Admin Edit Event](screenshots/admineditevent.png)

## Prerequisites

Install the following before running the project:

- [Node.js](https://nodejs.org/) (LTS recommended)
- npm (included with Node.js)
- [PostgreSQL](https://www.postgresql.org/)
- [Git](https://git-scm.com/)

## Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Dheeraj-Medapati/event-booking-system.git

cd event-booking-system
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `backend` directory:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/event_booking?schema=public"
PORT=5000
JWT_SECRET=replace_with_a_secure_random_secret
```

Replace `YOUR_PASSWORD` with your local PostgreSQL password and use a strong, private JWT secret.

Do not commit your `.env` file or expose credentials.

### 3. Database Setup

Start PostgreSQL and create a database named:

```sql
CREATE DATABASE event_booking;
```

Generate the Prisma client:

```bash
npx prisma generate
```

Apply the database migrations:

```bash
npx prisma migrate dev
```

If the project has no existing migrations yet, this command will prompt you to create the initial migration.

Verify the database connection and inspect the schema if needed:

```bash
npx prisma studio
```

Prisma Studio opens a browser-based interface for viewing and managing database records.

**Admin account setup**

Newly registered accounts have the regular USER role. To access the admin dashboard, an account must have the ADMIN role.

For local development, register an account first and update its role in Prisma Studio:

1. Open Prisma Studio.
2. Select the `User` model.
3. Find your registered account.
4. Change its `role` field to `ADMIN`.
5. Save the changes.
6. Log in again with that account.

Do not expose administrative role modification as a public user operation.

### 4. Frontend Setup

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

The frontend communicates with the backend API at:

```text
http://localhost:5000/api
```

Check `src/api/axios.js` and ensure the API base URL points to the backend address above for local development.

## Running the Application

Run the backend from the `backend` directory:

```bash
npm run dev
```

The backend server runs at:

```text
http://localhost:5000
```

Run the frontend from the `frontend` directory in a separate terminal:

```bash
npm run dev
```

Vite will display the local frontend URL, typically:

```text
http://localhost:5173
```

Open the frontend URL in your browser.

You can now register a user, log in, browse events, book tickets, and manage bookings. Use an account with the ADMIN role to access administrative features.

## Running Tests

The project uses Vitest for automated testing.

### Backend Tests

Navigate to the backend directory:

```bash
cd backend
```

Run all backend tests:

```bash
npm run test:run
```

Run tests in watch mode:

```bash
npm test
```

The backend test suite covers authentication, authorization, validation, event management, booking operations, repository behavior, and business rules.

### Frontend Tests

Navigate to the frontend directory:

```bash
cd frontend
```

Run all frontend tests:

```bash
npm run test:run
```

Run tests in watch mode:

```bash
npm test
```

Frontend tests use React Testing Library to verify component rendering and user interactions.

## Booking Business Rules

The system enforces the following rules:

1. Each event must have a unique event code.
2. Ticket quantity must be an integer greater than or equal to one.
3. A booking cannot exceed the available seat count.
4. Past events cannot be booked.
5. Available seats are decremented when a booking succeeds.
6. Total price is calculated using the event's ticket price at booking time.
7. Users can only view and cancel their own bookings.
8. A booking can only be cancelled before its event.
9. A booking cannot be cancelled more than once.
10. Seats are restored when a cancellation succeeds.
11. Booking and cancellation operations use database transactions to maintain data consistency.

## API Overview

The backend exposes REST API endpoints for authentication, events, and bookings.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/events` | List and search events |
| POST | `/api/events` | Create an event (Admin) |
| PUT | `/api/events/:id` | Update an event (Admin) |
| DELETE | `/api/events/:id` | Delete an event (Admin) |
| PATCH | `/api/events/:id/seats` | Add seats (Admin) |
| POST | `/api/bookings` | Create a booking |
| GET | `/api/bookings` | View personal bookings |
| PATCH | `/api/bookings/:id/cancel` | Cancel a booking |

Protected endpoints require a valid JWT access token in the Authorization header:

```text
Authorization: Bearer <JWT_TOKEN>
```

## Security

- Passwords are hashed before being stored.
- JWT authentication protects private API routes.
- Role-based authorization restricts administrative operations.
- Users cannot cancel another user's booking.
- Environment variables are used for database credentials and JWT secrets.
- Booking operations use database transactions to prevent inconsistent seat availability.

## My AI Usage

AI tools were used as development assistants during the implementation of this project. The purpose was to improve understanding, receive implementation guidance, identify issues, and support the development and testing process. The overall design decisions, integration, verification, and responsibility for the final project remained with me.

### Tools Used

**ChatGPT**

ChatGPT was used for:
- Understanding the assessment requirements and breaking them into manageable development tasks.
- Discussing backend architecture and separation of responsibilities between routes, controllers, services, and repositories.
- Getting guidance on Express.js, Prisma, PostgreSQL, JWT authentication, and authorization.
- Understanding database transactions and implementing safe booking and cancellation workflows.
- Reviewing code, troubleshooting errors, and understanding test failures.
- Developing and reviewing automated tests using Vitest and Supertest.
- Building React components and handling API integration.
- Understanding React Testing Library and frontend test cases.
- Improving documentation and organizing the README.

### How I Used AI During Development

I followed an iterative development approach:

1. I worked on one feature at a time rather than generating the entire application at once.
2. I used AI to understand the requirements and discuss possible implementation approaches.
3. I implemented the feature and integrated it into the existing application.
4. I ran the application and tests locally to verify the behavior.
5. When errors occurred, I shared the relevant error output and used AI guidance to understand and fix the issue.
6. I reviewed the resulting implementation and committed completed changes to Git.

AI assistance was particularly useful when understanding database transactions, designing repository and service layers, writing test cases, and troubleshooting integration issues.

### Test-Driven Development

Testing was an important part of the development process. I used a Red-Green-Refactor approach when developing test-backed features:

- **Red:** Identify the expected behavior through a test that exposes a missing or incorrect implementation.
- **Green:** Implement the minimum required functionality to satisfy the test.
- **Refactor:** Improve the implementation while keeping the tests passing.

I also used automated tests and manual browser/API verification to check the application's behavior.

### My Learning and Reflection

Using AI as a development assistant helped me understand unfamiliar concepts more efficiently, especially Prisma transactions, JWT authentication, layered architecture, and automated testing.

I learned that AI-generated suggestions are not automatically correct. Some suggestions required adjustments to match the actual project structure, and I had to verify behavior through tests and manual execution.

The most valuable part of this process was using AI to understand the reasoning behind implementation decisions rather than blindly copying generated code. I remain responsible for understanding, maintaining, and explaining the final implementation.

### AI Conversation History

The `prompts/` directory contains the AI conversation history associated with the development of this project, as required by the assessment.

The conversation history should be retained in its original exported form. It should not be replaced with summaries or rewritten notes. Any credentials, personal information, or sensitive local paths should be redacted before committing.

## Future Improvements

Potential improvements include:

- Event pagination and advanced filtering.
- Email notifications for booking confirmations and cancellations.
- Payment gateway integration.
- Event image uploads.
- Booking confirmation tickets with QR codes.
- Deployment with production database hosting.
- More frontend integration and end-to-end tests.

---

## Author

**Dheeraj Medapati**

- GitHub: [Dheeraj-Medapati](https://github.com/Dheeraj-Medapati)
- Project Repository: [Event Ticket Booking System](https://github.com/Dheeraj-Medapati/event-booking-system)


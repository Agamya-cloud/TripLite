# TripLite 2.0
A MERN travel planning and collaboration platform. This branch is a clean rebuild; the original main branch remains preserved.

## Stack
- React + Vite + Tailwind CSS
- Node.js + Express
- MongoDB Atlas + Mongoose
- JWT in HTTP-only cookies + bcrypt
- Axios + React Router

## Requirements
Node.js 18+, npm, and MongoDB Atlas or local MongoDB.

## Setup
1. Switch to branch triplite-2.0.
2. Copy .env.example to .env at the repository root.
3. Set MONGODB_URI and a random JWT_SECRET of at least 32 characters.
4. Install dependencies:
```bash
npm install
npm --prefix server install
npm --prefix client install
```
5. Start both applications:
```bash
npm run dev
```
React runs at http://localhost:5173 and the API at http://localhost:5000.

## Phase 1 API
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/health | Public | API health |
| POST | /api/auth/register | Public | Create account |
| POST | /api/auth/login | Public | Sign in |
| POST | /api/auth/logout | Public | Clear session |
| GET | /api/auth/me | Protected | Current user |

## Status
Phase 1 includes the project foundation, MongoDB connection, Express middleware, User model, JWT authentication, register/login/logout/current-user endpoints, React app shell, landing page and auth screens. Trips, destinations, itineraries, expenses, collaboration and AI are subsequent phases.

Never commit .env or credentials. Production deployment must use HTTPS and secure cookie configuration.

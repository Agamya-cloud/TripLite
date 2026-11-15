# ✈️ TripLite — Smart Travel Planning & Trip Management

**Plan your trips. Organize every detail. Stay on budget.**

TripLite is a full-stack travel-planning web application that helps users organize trips, build day-wise itineraries, manage travel checklists, and track expenses in one place. It combines a React and TypeScript frontend with an Express API and MongoDB persistence.

## ✨ Features

### Trip Management
- Create, view, update, and delete trips
- Store destination, travel dates, number of travellers, travel style, budget, currency, and notes
- Keep each user's trips private to their account

### Itinerary Planning
- Create and save day-wise itineraries
- Organize activities into morning, afternoon, and evening slots
- Record activity descriptions, durations, estimated costs, styles, and interests
- Associate an itinerary with a saved trip or keep it separate

### Budget & Expense Tracking
- Set a trip budget and category allocations
- Record expenses with amount, category, date, and payment method
- Filter expenses by trip, category, and date range

### Travel Checklist
- Create packing and preparation checklists for each trip
- Organize items by category
- Mark items as completed, edit them, or reset checklist progress
- Prevent duplicate checklist entries for the same trip

### Accounts & Data
- Register and log in with email and password
- Password hashing with bcrypt
- JWT-based sessions stored in HTTP-only cookies
- MongoDB persistence through Mongoose

## 🧰 Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling & UI | Tailwind CSS, Radix UI, Lucide React |
| Routing | React Router |
| Data fetching | TanStack Query |
| Forms & validation | React Hook Form, Zod |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs, HTTP-only cookies |
| Deployment adapter | Netlify Functions |
| Package manager | pnpm |

## 🏛️ Architecture

TripLite serves the React application and exposes REST API endpoints through an Express backend. The backend validates incoming data, authenticates protected requests, and stores user-specific trip information in MongoDB.

```mermaid
flowchart TD
    A[React + TypeScript Frontend] -->|HTTP API requests| B[Express API]
    B --> C[Authentication Middleware]
    C --> D[JWT Session Cookie]
    B --> E[Route Handlers]
    E --> F[Trip Management]
    E --> G[Itinerary Management]
    E --> H[Expense Tracking]
    E --> I[Checklist Management]
    E --> J[Authentication Routes]
    F --> K[Mongoose Models]
    G --> K
    H --> K
    I --> K
    J --> K
    K --> L[(MongoDB)]
```

## 📁 Project Structure

```text
TripLite/
├── backend/
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── trips.ts
│   │   ├── itineraries.ts
│   │   ├── expenses.ts
│   │   └── checklists.ts
│   ├── auth.ts
│   ├── db.ts
│   ├── models.ts
│   ├── index.ts
│   └── node-build.ts
├── frontend/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   ├── App.tsx
│   └── global.css
├── netlify/
│   └── functions/
│       └── api.ts
├── public/
├── .env.example
├── package.json
├── pnpm-lock.yaml
├── vite.config.ts
├── vite.config.server.ts
├── tailwind.config.ts
└── netlify.toml
```

## ⚙️ Getting Started

### Prerequisites

- Node.js 22 or a compatible Node.js 22+ installation
- pnpm 10
- MongoDB (local instance or hosted cluster)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Agamya-cloud/TripLite.git
cd TripLite
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as the template:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/triplite
JWT_SECRET=replace-with-a-random-secret-of-at-least-32-characters
CORS_ORIGINS=http://localhost:8080
```

- `MONGODB_URI`: MongoDB connection string.
- `JWT_SECRET`: A long, random secret used to sign session tokens.
- `CORS_ORIGINS`: Comma-separated list of permitted browser origins.

Keep your real `.env` file private. Never commit database credentials or signing secrets.

### 4. Start the development server

```bash
pnpm dev
```

The Vite development server runs at:

[`http://localhost:8080`](http://localhost:8080)

The development configuration mounts the Express API in the Vite server.

### 5. Build the application

Build both the frontend and backend:

```bash
pnpm build
```

Start the built Node.js server:

```bash
pnpm start
```

### Other useful scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Start the Vite development server |
| `pnpm build` | Build frontend and backend |
| `pnpm build:client` | Build the frontend |
| `pnpm build:server` | Build the backend |
| `pnpm start` | Run the built Node.js server |
| `pnpm test` | Run Vitest tests |
| `pnpm typecheck` | Run TypeScript type checking |
| `pnpm format.fix` | Format files with Prettier |

## 🔌 API Overview

The backend exposes the following API groups:

| Base path | Purpose |
|---|---|
| `/api/ping` | Basic API health response |
| `/api/auth` | Registration, login, current user, profile update, and logout |
| `/api/trips` | Create, list, retrieve, update, and delete trips |
| `/api/itineraries` | Create, list, update, and delete itineraries |
| `/api/expenses` | Create, list, filter, update, and delete expenses |
| `/api/checklists` | Create, list, update, delete, and reset checklist items |

Except for the ping endpoint and public authentication actions, the data-management routes require a valid signed-in session.

## 🔐 Security & Data Validation

- Passwords are hashed with bcryptjs before storage.
- Session tokens are signed using a server-side JWT secret.
- Session cookies are HTTP-only and configured with secure production settings.
- Protected routes require authentication.
- Request payloads are validated using Zod schemas.
- Database queries scope user-owned records to the authenticated user.
- CORS origins are configured through environment variables.

## 🚀 Deployment

The repository includes a Netlify configuration and a serverless API adapter under `netlify/functions`. It also includes separate Vite build configurations for the browser client and Node.js backend.

To deploy, configure the required environment variables in the hosting provider and ensure the MongoDB database is reachable from the deployed function/runtime. Deployment configuration is present in the repository; verify the live environment and production behavior separately.

## 🛣️ Possible Next Steps

- Add automated integration tests for API routes and authentication flows
- Add richer destination discovery and travel recommendations
- Expand itinerary collaboration and sharing
- Add reporting and visual budget summaries
- Improve deployment observability and error monitoring

## 👩‍💻 Author

**Agamya Kaushal**  
GitHub: [@Agamya-cloud](https://github.com/Agamya-cloud)

---

*TripLite — keep your travel plans, itineraries, checklists, and expenses together.*

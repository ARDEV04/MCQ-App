<<<<<<< HEAD
# MCQ-App
=======
# MCQ Test Website (Single Host Deployment)

This is a full-stack MCQ Test website where:
- **Admins/Teachers** can register, sign in, create exams, add questions & options, and publish exams.
- **Students** can register, sign in, choose any published exam, take it, submit answers, and view results.
- **Single Host**: The backend (Express) serves the production build of the frontend (React + Vite).

## Features
- JWT authentication (login/register) with role-based authorization (`admin` or `student`).
- Create exams, questions, options (with correct answer flags).
- Students attempt an exam once, submit answers, get auto-graded result.
- SQLite by default (single file DB). You can swap to another DB later.
- Clean API (`/api/...`) and client-side routing for dashboards.
- CSRF-safe (API is stateless JWT), CORS disabled in production (same host).

## Quick Start

### 1) Prerequisites
- Node.js 18+
- npm 9+

### 2) Setup environment
```bash
cp server/.env.example server/.env
# Optionally edit values in server/.env
```

### 3) Install dependencies
```bash
# from project root
npm run install:all
```

### 4) Dev mode (runs server + client concurrently with proxies)
```bash
npm run dev
```

### 5) Production build (single host)
```bash
# Build frontend
npm run build
# Start server (serves built frontend)
npm run start
```

Then open: http://localhost:8080

Admin can register with role = admin (manually choose in registration form).

## Database Notes
- Default DB: SQLite file `./server/data/app.db` (auto-created).
- You can switch to another DB type by editing `server/src/db.js` where indicated (env: `DATABASE_URL` placeholder).

## Folder Structure
```
mcq-test-site/
├─ client/
│ ├─ src/
│ │ ├─ components/
│ │ ├─ pages/
│ │ ├─ api.js
│ │ ├─ App.jsx
│ │ └─ main.jsx
│ ├─ index.html
│ ├─ package.json
│ ├─ package-lock.json
│ └─ vite.config.js
│
├─ server/
│ ├─ data/
│ │ └─ app.db # ← SQLite database file (auto-created)
│ ├─ src/
│ │ ├─ routes/
│ │ │ ├─ attempts.js # student attempts APIs
│ │ │ ├─ auth.js # auth (register/login) APIs
│ │ │ └─ exams.js # admin exam mgmt APIs
│ │ ├─ auth.js # auth middleware (JWT + role checks)
│ │ ├─ db.js # SQLite connection + schema
│ │ ├─ index.js # Express app entry point
│ │ └─ roles.js # role constants
│ ├─ .env # ← create this (JWT_SECRET etc.)
│ └─ .env.example
│
├─ .gitignore
├─ package.json # root scripts (dev/build/start)
├─ package-lock.json
└─ README.md
```

## Default Ports
- Server: 8080
- Vite Dev: 5173

## Security & Production
- Set a strong `JWT_SECRET` in `server/.env` before deploying.
- Serve over HTTPS in production if possible.
- Consider rate-limiting and input validation for high-traffic deployments.

>>>>>>> d841a22 (Initial commit of MCQ Test Site)

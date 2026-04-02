# Online Course Platform

Full-stack demo: **Express + MongoDB (Mongoose)** API and **React (Vite)** client with JWT auth, instructor/student roles, enrollments, lesson comments, ratings, and progress tracking.

## Prerequisites

- Node.js 18+
- MongoDB running locally (or set `MONGODB_URI` to Atlas)

## Backend

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

API defaults to `http://localhost:5000`. Set `JWT_SECRET` in `.env` for production.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` to the backend on port 5000.

Optional: set `VITE_API_URL=http://localhost:5000` in `frontend/.env` if you run the client without the proxy.

## Roles

- Register as **Instructor** to create courses and lessons (Instructor Dashboard).
- Register as **Student** to enroll, comment on lessons, rate courses, and track lesson completion (My Learning).

## API overview

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register`, `/api/auth/login` | Auth |
| GET | `/api/auth/me` | Current user (Bearer token) |
| GET | `/api/courses` | List courses (`?search=&category=`) |
| GET | `/api/courses/categories` | Distinct categories |
| GET | `/api/courses/instructor/mine` | Instructor’s courses |
| GET | `/api/courses/:id` | Course + lessons |
| POST | `/api/courses/:courseId/enroll` | Student enroll |
| GET | `/api/enrollments/me` | Student enrollments + progress |
| PATCH | `/api/enrollments/:id/progress` | `{ lessonId, completed }` |
| POST | `/api/courses/:courseId/rate` | `{ value: 1-5 }` |

See route files under `backend/src/routes/` for the full set.

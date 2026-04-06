# UserFlow — Mini SaaS User Management Dashboard

Full-stack MERN app with **Vite + React** frontend. JWT auth, RBAC, user CRUD, activity tracking, filtering, pagination, and rate limiting.

---

## Tech Stack

| Layer    | Technology                           |
|----------|--------------------------------------|
| Database | MongoDB + Mongoose                   |
| Backend  | Node.js + Express.js                 |
| Frontend | **Vite** + React 18 + React Router 6 |
| Auth     | JWT + bcrypt                         |

---

## Quick Start

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env        # set MONGO_URI + JWT_SECRET
node seed.js                # optional: seed sample data
npm run dev                 # → http://localhost:5000
```

### 2. Frontend (Vite)
```bash
cd frontend
npm install
npm run dev                 # → http://localhost:3000
```

> Vite proxies `/api/*` → `localhost:5000` automatically. No CORS config needed.

### Production Build
```bash
cd frontend && npm run build   # outputs to dist/
```

---

## Default Credentials (after seeding)

| Role  | Email             | Password |
|-------|-------------------|----------|
| Admin | admin@example.com | admin123 |
| User  | alice@example.com | user123  |

---

## API Reference

### Auth `/api/auth`
| POST `/register` | POST `/login` | GET `/me` |

### Users `/api/users` — Admin only
| GET `/` | POST `/` | GET `/:id` | PUT `/:id` | DELETE `/:id` | GET `/stats/summary` |

#### GET `/api/users` query params
`page` · `limit` · `search` · `filter` (all/active24h/active7d/inactive) · `sortBy` · `order`

### Activity `/api/activity`
| GET `/` Admin — all logs | GET `/my` — own logs |



## Features
- JWT login/register with bcrypt (12 rounds)
- Role-based routes: admin → Dashboard/Users/Activity, user → MyActivity
- Full user CRUD with create/edit modal + delete confirm dialog
- Auto-tracked `lastLogin` + `lastActivity` on every API call
- Filter tabs: All · Active 24h · Active 7d · Inactive
- Debounced search by name or email
- Paginated tables with ellipsis paginator
- Global rate limit (200/15min) + auth limit (20/15min)
- Dark UI with IBM Plex Sans/Mono

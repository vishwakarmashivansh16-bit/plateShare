# PlateShare Backend (Node + Express + MySQL + JWT)

This is a complete backend for **PlateShare** supporting **Users**, **Restaurants**, and **NGOs**.

## Folder structure
- `src/config` env loading
- `src/db` MySQL pool + schema
- `src/models` DB access layer
- `src/controllers` request logic
- `src/routes` API routes
- `src/middleware` auth + error handling
- `src/jobs` background cron jobs (expired listings → donations)

## Setup
1. Create a MySQL database (example `plateshare`)
2. Copy `.env.example` → `.env`
3. Fill DB + JWT values

## Run
```bash
npm install
npm run dev
```

On startup, the server runs `src/db/schema.sql` (dev convenience).

## API (core)
- `POST /signup`
- `POST /login`

- `POST /food/add` (restaurant)
- `GET /food/nearby?lat=&lng=&radiusKm=&limit=`
- `GET /food/:id`
- `DELETE /food/:id` (restaurant)

- `POST /reserve` (user)
- `GET /reservations` (user)
- `POST /confirm-pickup` (user/restaurant; expects QR token)

- `GET /donations?lat=&lng=&radiusKm=&limit=` (NGO)
- `POST /donations/accept` (NGO)
- `POST /donations/complete` (NGO)

- `GET /impact`

## Frontend integration notes
- CORS is enabled for `CORS_ORIGINS` (defaults to `http://localhost:5173` for Vite React apps)
- Auth uses `Authorization: Bearer <token>`
- Reservation responses include `qrToken` that your frontend can render into a QR code.


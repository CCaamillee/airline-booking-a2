# 159.352 Assignment 2 - Airline Booking System

A Next.js + MongoDB Atlas online booking system for a fictitious airline operating from Dairy Flat Airport.

## Run locally

```bash
npm install
cp .env.example .env.local
# edit .env.local and add your MongoDB Atlas connection string
npm run seed
npm run dev
```

Open http://localhost:3000

## Important API routes

- `GET /api/schedules?orig=NZNE&dest=YSSY&date1=2026-06-10&date2=2026-06-30`
- `POST /api/bookings`
- `GET /api/bookings?email=name@example.com`
- `GET /api/bookings?ref=DF-ABC123`
- `GET /api/bookings/:id`
- `DELETE /api/bookings/:id`

## Deployment

Deploy to Vercel and add the `MONGODB_URI` environment variable in Vercel project settings.

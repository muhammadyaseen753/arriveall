# ArriveAll — Frontend

React + Vite frontend for ArriveAll, a hotel-inquiry relay platform. Guests
browse hotels ArriveAll doesn't own, send a booking inquiry, and the hotel
gets emailed automatically. Admins log the hotel's response and forward it
to the guest by email or WhatsApp.

Pairs with the `arriveall-backend` Express + MongoDB API.

## Setup

```bash
npm install
cp .env.example .env
# edit .env if your backend runs somewhere other than localhost:5000
npm run dev
```

Open http://localhost:3000. Make sure the backend is running on the URL set
in `VITE_API_URL` (defaults to `http://localhost:5000/api`) and has been
seeded (`node seed.js` in the backend folder) so there's hotel data and an
admin account to log in with.

## Routes

| Path | Page | Auth |
|---|---|---|
| `/` | Home — hero, featured hotels, how it works | Public |
| `/hotels` | Browse + filter all hotels | Public |
| `/hotels/:id` | Hotel detail — rooms, amenities, inquire | Public |
| `/book/:hotelId` | Booking inquiry form → confirmation w/ reference ID | Public |
| `/track` | Look up a booking by reference ID, see hotel's reply | Public |
| `/admin/login` | Staff/admin login | Public |
| `/admin` | Dashboard — all bookings, record hotel reply, forward to guest | Admin |
| `/admin/hotels` | Add / edit / remove hotel listings | Admin |

## How the message relay works

1. Guest submits the booking form on `/book/:hotelId` → `POST /api/bookings`.
   The backend emails the hotel immediately and returns a reference ID.
2. Hotel replies by phone/email/WhatsApp directly to staff (outside the app).
3. Admin opens the booking in `/admin`, types the hotel's response into
   **"Record hotel's response"**, and sets a status (confirmed / declined / etc).
   This calls `PATCH /api/bookings/:id/status`.
4. Admin forwards that update to the guest with one click — **"Send via
   Email"** or **"Send via WhatsApp"** — which calls
   `POST /api/messages/:bookingId/notify-guest/email` or `/whatsapp`.
5. The guest can also self-serve at `/track` any time with their reference ID.

## Build for production

```bash
npm run build
```

Outputs static files to `dist/` — serve with any static host, or behind the
same reverse proxy as the API.

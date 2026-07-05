# The Aurelia — Hotel Booking & Management System

A complete, front-end-only luxury hotel website: public marketing pages, a full room search/booking flow, and an admin dashboard — built with plain **HTML5, CSS3, and vanilla JavaScript** (no frameworks, no build step).

> Demo hotel: **The Aurelia**, a boutique cliffside hotel in Santorini, Greece.

---

## ✨ Features

**Guest-facing**
- Home, About, Rooms, Room Details, Booking, Gallery, and Contact pages
- Hotel/room search widget on the homepage → filters the Rooms page
- Room filtering by type, price, capacity, and availability
- Room availability badges (Available / Currently Booked)
- Booking form with full client-side validation and a live price breakdown (nights × rate + 12% taxes)
- Booking confirmation modal with a generated confirmation code
- Booking history saved to `localStorage`, viewable and clearable on the Booking page
- Frontend login & signup (accounts stored in `localStorage` via the mock API)
- Dark / light mode toggle (persisted)
- Hero image slider, room photo gallery slider, and a lightbox gallery page
- FAQ accordion, testimonials carousel, Google Maps embed
- Live weather widget for the hotel's location (real API call, no key required)
- Toast notifications and a global loading spinner for every async action
- Mobile-first, fully responsive layout (mobile / tablet / desktop)
- Scroll-reveal animations, smooth scrolling, "back to top" button

**Admin Dashboard** (`admin.html`)
- Demo login gate (see credentials below)
- Overview: stat cards (rooms, bookings, revenue, occupancy), a bookings-by-month bar chart, and an occupancy donut chart
- Rooms: add / edit / delete rooms (full CRUD) via a modal form
- Bookings: view all bookings, update status (confirmed / pending / cancelled), delete records
- Customers: auto-derived customer list with booking counts and total spend

---

## 🔑 Demo Admin Credentials

```
Username: admin
Password: aurelia2026
```

---

## 🗂 Folder Structure

```
hotel-booking/
│
├── index.html            Home
├── about.html             About
├── rooms.html             Rooms listing + filters
├── room-details.html      Single room details
├── booking.html           Booking form + history
├── gallery.html           Photo gallery + lightbox
├── contact.html           Contact form + map
├── admin.html             Admin dashboard
├── login.html             Guest login (frontend auth)
├── signup.html            Guest signup (frontend auth)
│
├── css/
│   ├── style.css          Design tokens + all shared components
│   ├── responsive.css     Tablet/desktop breakpoint overrides
│   ├── admin.css          Admin dashboard styles
│   └── animations.css     Keyframes + scroll-reveal utility classes
│
├── js/
│   ├── app.js             Nav, theme toggle, toasts, spinner, reveal, FAQ, testimonials
│   ├── api.js              Mock REST API (localStorage-backed "database")
│   ├── booking.js          Room rendering, filters, booking flow, local history
│   ├── validation.js       Reusable form validation engine
│   ├── weather.js          Live weather widget (Open-Meteo API)
│   ├── slider.js           Hero slider + room image gallery slider
│   └── admin.js            Admin auth gate, CRUD, stats, charts
│
├── images/                Local image folders (rooms, gallery, hero, about)
├── icons/                 Favicon
├── assets/                Reserved for any downloadable/static assets
├── README.md
└── .gitignore
```

---

## 🔌 API Integration

This project ships as a **static, front-end-only** app, so it uses two kinds of "API":

1. **Mock Hotel Data API** (`js/api.js`) — every read/write (rooms, bookings, users) goes through `HotelAPI.*` functions that return real `Promise`s, simulate network latency, and can randomly simulate failures, exactly like a real `fetch()` call would. Data persists in the browser's `localStorage`, so it survives page reloads. Swap this file for real `fetch()` calls to your own backend without touching any UI code — every page already calls `HotelAPI.getRooms()`, `HotelAPI.addBooking()`, etc.
2. **Live Weather API** (`js/weather.js`) — a genuine `fetch()` call to the free, key-less [Open-Meteo](https://open-meteo.com) API, showing current conditions for the hotel's location on the homepage.

All API calls include `try/catch` (or `.catch()`) error handling and show a toast notification if something goes wrong.

---

## 🚀 Getting Started

No build tools, package managers, or servers are required — it's plain HTML/CSS/JS.

### Option 1 — Just open it
Double-click `index.html` (or right-click → Open With → your browser).

### Option 2 — Run a local server (recommended, avoids some browser file:// restrictions)

```bash
# Python 3
cd hotel-booking
python3 -m http.server 8080
# then open http://localhost:8080

# or with Node.js
npx serve .
```

### Deploying
Because it's fully static, you can deploy this folder as-is to GitHub Pages, Netlify, Vercel, or any static file host — no environment variables or build step needed.

---

## 🧭 Browser Support

Latest versions of Chrome, Firefox, Safari, and Edge. Uses `IntersectionObserver`, CSS custom properties, `fetch`, and `localStorage` — all standard in modern browsers.

---

## 📝 Notes on Data

- Room, booking, and user data is seeded on first load and stored in your browser's `localStorage` — clearing site data resets it back to the seed set.
- The admin dashboard and guest accounts are **demo/frontend-only** and are not a substitute for real authentication — do not use these patterns in production without a real backend and password hashing.

---

## 📄 License

Built as a demonstration project. Room photography courtesy of Unsplash contributors; replace with your own property photography before using commercially.

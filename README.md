# EduTicket — Internal Department Event Booking System

A production-quality MERN stack web application for booking tickets to internal department events. Features atomic ticket booking (race-condition safe), real-time form validation, and a polished UI built with React + Tailwind CSS.

---

## 🛠️ Tech Stack

| Layer     | Technology                                    |
|-----------|-----------------------------------------------|
| Frontend  | React 18, Vite, Tailwind CSS, Axios           |
| Backend   | Node.js, Express.js, Mongoose                 |
| Database  | MongoDB                                       |
| Tools     | dotenv, cors, express-validator, nodemon       |

---

## 📁 Project Structure

```
ticket-booking/
├── server/
│   ├── config/db.js              # Mongoose connection with retry
│   ├── models/Event.js           # Event schema
│   ├── models/Booking.js         # Booking schema
│   ├── controllers/              # Route handlers
│   ├── routes/                   # API route definitions
│   ├── middleware/errorHandler.js # Global error middleware
│   ├── seed.js                   # Database seeder
│   ├── server.js                 # Express entry point
│   └── .env.example              # Environment template
└── client/
    ├── src/
    │   ├── components/           # React UI components
    │   ├── hooks/useBooking.js   # Custom booking logic hook
    │   ├── api/axiosClient.js    # Axios instance + API helpers
    │   ├── utils/validators.js   # Validation helpers
    │   ├── App.jsx               # Main application
    │   └── main.jsx              # React entry point
    ├── tailwind.config.js
    ├── vite.config.js
    └── index.html
```

---

## 🚀 Setup & Run

### Prerequisites
- **Node.js** v18+ installed
- **MongoDB** running locally on `mongodb://localhost:27017` (or update `.env`)

### 1. Clone & Install

```bash
# Navigate to project root
cd ticket-booking

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

```bash
# In the server/ directory, create .env from the template
cd server
cp .env.example .env
```

Default `.env` values:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/eduticket
NODE_ENV=development
```

### 3. Seed the Database

```bash
# From the server/ directory
npm run seed
```

This will insert 3 sample events:
- **TechFest 2025** — Computer Science, 50 tickets, ₹199
- **AI & ML Seminar** — Data Science, 8 tickets (low stock), ₹99
- **Cultural Night 2025** — Student Affairs, 120 tickets, ₹149

### 4. Run the Application

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```
Server starts at `http://localhost:5000`

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```
Client starts at `http://localhost:5173`

> The Vite dev server proxies `/api` requests to the backend automatically.

---

## 📡 API Endpoints

| Method | Endpoint    | Description              |
|--------|-------------|--------------------------|
| GET    | /api/event  | Get all events           |
| POST   | /api/book   | Create a new booking     |
| GET    | /api/health | Health check             |

### POST /api/book — Request Body
```json
{
  "eventId": "MongoDB ObjectId",
  "name": "John Doe",
  "email": "john@example.com",
  "department": "Computer Science",
  "ticketsBooked": 2
}
```

---

## ✨ Key Features

- **Atomic Ticket Booking** — Uses MongoDB's `findOneAndUpdate` with `$gte` guard to prevent race conditions
- **Real-time Validation** — Field-level validation on blur with inline error messages
- **Responsive Design** — Two-column layout on desktop, single column on mobile
- **Toast Notifications** — Success, error, and warning toasts with auto-dismiss
- **Loading States** — Full-page spinner and button spinner during API calls
- **Error Handling** — Comprehensive error handling for network, validation, and conflict errors
- **Copy Booking ID** — Click-to-copy booking ID in the confirmation summary

---

## 📄 License

MIT
# ticket-booking

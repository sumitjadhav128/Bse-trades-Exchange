# BSE Trades Dashboard – Technical Assessment

## Overview

This project is a real-time trades dashboard built for the Software Engineer technical assessment.

The application simulates pulling trade data from a BSE Exchange API. A trade pull can take a long time, while the network does not allow an HTTP connection to remain open for more than 30 seconds.

The solution starts the trade pull asynchronously in the backend. The frontend receives an immediate response and remains usable while the pull continues in the background. Once the pull completes, the dashboard is updated automatically using Socket.IO.

## Features

* Mock BSE API with seeded trade data
* Configurable API delay
* Asynchronous long-running trade pull
* MongoDB trade storage
* Dashboard remains usable while a pull is running
* Real-time updates using Socket.IO
* No page refresh required
* No polling loop
* No cron job or scheduler
* Persistent mock trade ID counter
* Duplicate-safe trade storage
* Backend pagination for improved performance
* Pull status and error handling

## Tech Stack

### Frontend

* React
* Vite
* Socket.IO Client

### Backend

* Node.js
* Express.js
* Socket.IO
* MongoDB
* Mongoose

## Project Structure

```text
bse-trades-dashboard/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── README.md
└── ARCHITECTURE.md
```

# How It Works

1. The user opens the Trades Dashboard.
2. Existing trades are loaded from MongoDB.
3. The user clicks **Start Pulling**.
4. The frontend sends a request to the backend.
5. The backend immediately responds with `202 Accepted`.
6. The backend starts the long-running BSE trade pull asynchronously.
7. The frontend remains usable while the pull continues.
8. The Mock BSE API returns new trade data after the configured delay.
9. The backend saves the new trades in MongoDB.
10. The backend emits a `pullCompleted` Socket.IO event.
11. Connected dashboards receive the event automatically.
12. The dashboard reloads the latest trades without a page refresh or polling.

## Setup Instructions

### Prerequisites

Make sure the following are installed:

* Node.js
* MongoDB

## 1. Clone the Repository

```bash
git clone https://github.com/sumitjadhav128/Bse-trades-Exchange.git
cd Bse-trades-Exchange
```

## 2. Backend Setup

Open a terminal:

```bash
cd backend
npm install
```

Create a `.env` file based on `.env.example`.

Example:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bse-trades
MOCK_BSE_DELAY=15000
```

Start the backend:

```bash
npm run dev
```

The backend should run on:

```text
http://localhost:5000
```

## 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown by Vite in your browser.

## Using the Application

1. Open the Trades Dashboard.
2. Existing trades will load from MongoDB.
3. Click **Start Pulling**.
4. The dashboard will show that a trade pull is in progress.
5. The backend continues the pull independently.
6. When the pull completes, new trades appear automatically.

## Important Design Decision

The frontend does not wait for the complete BSE pull.

Instead:

```text
Frontend
    ↓
POST /start-pull
    ↓
Backend immediately returns 202 Accepted
    ↓
Background trade pull starts
```

This prevents the browser from holding an HTTP connection open for the entire duration of the trade pull.

When the pull finishes:

```text
MongoDB updated
    ↓
Socket.IO event
    ↓
Dashboard notified
    ↓
Latest trades displayed automatically
```

## API Endpoints

### Start Trade Pull

```text
POST /start-pull
```

Starts a trade pull asynchronously.

### Get Pull Status

```text
GET /pull-status
```

Returns whether a trade pull is currently running.

### Get Trades

```text
GET /trades?page=1&limit=50
```

Returns paginated trade data.

### Get New Trades

```text
GET /trades?since=<timestamp>
```

Returns trades created after the provided timestamp.

### Mock BSE API

```text
GET /getTrades
```

Returns generated trade data after a configurable delay.

## Real-Time Updates

Socket.IO is used to notify the frontend when a pull completes.

The frontend does not use:

* Polling
* `setInterval`
* Cron jobs
* Page refresh

Instead:

```text
Backend
    ↓
pullCompleted event
    ↓
Socket.IO
    ↓
Connected Dashboard
```

## Performance

The dashboard uses backend pagination.

Instead of sending thousands of trades to the browser:

```text
MongoDB
    ↓
50 trades
    ↓
Frontend
```

This improves the initial dashboard load time and reduces unnecessary network usage.

## Possible Future Improvements

* Authentication
* Redis or BullMQ for durable background jobs
* Pull history
* Retry mechanism
* Better monitoring and logging
* Deployment using Docker
* Cursor-based pagination
* Unit and integration tests

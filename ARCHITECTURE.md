# Architecture Note

## Problem

The BSE trade data pull can take up to 15 minutes.

However, the network does not allow an HTTP connection to remain open for more than 30 seconds.

Therefore, the frontend cannot make one HTTP request and wait for the complete trade pull.

## Architecture

```text
                    ┌─────────────────────┐
                    │      React UI       │
                    │  Trades Dashboard   │
                    └──────────┬──────────┘
                               │
                     POST /start-pull
                               │
                               ▼
                    ┌─────────────────────┐
                    │   Node.js / Express │
                    │                     │
                    │ Starts background   │
                    │ trade pull          │
                    └──────────┬──────────┘
                               │
                               │ GET /getTrades
                               ▼
                    ┌─────────────────────┐
                    │    Mock BSE API     │
                    │                     │
                    │ Long configurable   │
                    │ delay               │
                    └──────────┬──────────┘
                               │
                               │ Trade data
                               ▼
                    ┌─────────────────────┐
                    │      MongoDB        │
                    │                     │
                    │ Stores all trades   │
                    └──────────┬──────────┘
                               │
                               │ Pull completed
                               ▼
                    ┌─────────────────────┐
                    │      Socket.IO      │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   React Dashboard   │
                    │                     │
                    │ Automatically shows │
                    │ latest trades       │
                    └─────────────────────┘
```

# Flow

## 1. Dashboard Opens

The frontend requests existing trades from the backend.

```text
React Dashboard
        ↓
GET /trades
        ↓
MongoDB
        ↓
Existing trades displayed
```

The dashboard can display previously pulled data immediately.

## 2. User Starts a Pull

The user clicks **Start Pulling**.

```text
React
   ↓
POST /start-pull
   ↓
Express Backend
```

The backend immediately returns:

```text
202 Accepted
```

The HTTP request does not remain open for the complete 15-minute pull.

## 3. Backend Pulls BSE Data

The backend starts the trade pull asynchronously.

```text
Backend
   ↓
Mock BSE API
   ↓
Long-running request
   ↓
Trade data returned
```

The frontend is not blocked during this process.

## 4. Trades Are Stored

After the Mock BSE API returns:

```text
Backend
   ↓
MongoDB
   ↓
New trades saved
```

MongoDB acts as the persistent source of trade data.

## 5. Dashboard Updates Automatically

After saving the trades:

```text
Backend
   ↓
Socket.IO
   ↓
pullCompleted
   ↓
React Dashboard
```

The frontend receives the event and automatically loads the latest page of trades.

No page refresh or polling loop is required.

# Why This Design?

## Asynchronous Pull

The long-running BSE request is handled independently of the user's HTTP request.

This avoids keeping the frontend HTTP connection open for up to 15 minutes.

The API responds immediately with:

```text
202 Accepted
```

while the backend continues processing.

## MongoDB Persistence

MongoDB stores previously pulled trades.

This means that when the dashboard opens, it can immediately display data from earlier pulls instead of waiting for a new BSE pull to complete.

## Socket.IO for Real-Time Updates

Socket.IO is used to notify connected dashboards when a trade pull completes.

This avoids:

* Polling loops
* Repeated API requests
* Page refreshes
* Cron jobs

The server pushes the completion event to the frontend only when new data is available.

## Backend Pagination

Trade data is paginated in the backend.

Instead of sending all stored trades to the frontend:

```text
MongoDB
   ↓
Only requested page
   ↓
Frontend
```

This improves performance when the database contains thousands of trade records.

# Trade Pull State

The backend tracks whether a pull is currently running.

This prevents multiple pulls from being started accidentally at the same time.

```text
Pull running
    ↓
New start request
    ↓
Prevent duplicate pull
```

# Failure Handling

If the BSE pull fails:

```text
Backend
   ↓
pullFailed
   ↓
Socket.IO
   ↓
Dashboard shows error
```

The pull state is reset so another pull can be started.

# Summary

The architecture separates:

1. The user's short HTTP request
2. The long-running BSE trade pull
3. Persistent trade storage
4. Real-time frontend notification

This allows the dashboard to remain responsive even while a long-running trade pull is in progress.

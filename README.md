# ChaTify — Real-time Chat Application

A full-stack real-time chat application built with **React**, **Node.js**, **Express**, **Socket.io**, and **MongoDB**.

![ChaTify](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-4.x-010101?logo=socketdotio&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?logo=mongodb&logoColor=white)

## Features

### Core Requirements
- **Real-time messaging** via Socket.io — messages appear instantly without page refresh
- **REST APIs** for sending messages and fetching chat history
- **Persistent storage** — messages survive page refreshes (MongoDB)
- **Message timestamps** on every message
- **Clean, responsive chat UI**

### Bonus Features
- **Username-based login** (dummy authentication — no password required)
- **Typing indicator** — see when others are typing
- **Online/offline user status** — live sidebar showing connected users
- **Message delivered status** — checkmarks on sent messages

---

## Project Structure

```
ChaTify/
├── backend/
│   └── src/
│       ├── config/         # Database connection
│       ├── controllers/    # Request handlers
│       ├── models/         # Mongoose schemas
│       ├── routes/         # Express routes
│       ├── services/       # Business logic
│       ├── socket/         # Socket.io event handlers
│       ├── app.js          # Express app setup
│       └── server.js       # Entry point
├── frontend/
│   └── src/
│       ├── components/     # React UI components
│       ├── context/        # Chat state (React Context)
│       ├── services/       # API & Socket clients
│       ├── styles/         # Global CSS
│       └── utils/          # Helper functions
└── README.md
```

---

## Prerequisites

- **Node.js** v18 or higher
- **MongoDB** running locally, or a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string
- **npm** or **yarn**

---

## Environment Variables

### Backend (`backend/.env`)

| Variable       | Description                          | Default                          |
|----------------|--------------------------------------|----------------------------------|
| `PORT`         | Server port                          | `5000`                           |
| `MONGODB_URI`  | MongoDB connection string            | `mongodb://localhost:27017/chatify` |
| `CLIENT_URL`   | Frontend URL (for CORS & Socket.io)  | `http://localhost:5173`          |
| `NODE_ENV`     | Environment                          | `development`                    |

### Frontend (`frontend/.env`)

| Variable           | Description              | Default                  |
|--------------------|--------------------------|--------------------------|
| `VITE_API_URL`     | Backend REST API URL     | `http://localhost:5000`  |
| `VITE_SOCKET_URL`  | Backend Socket.io URL    | `http://localhost:5000`  |

Copy the example files to get started:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

---

## Setup & Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd ChaTify
```

### 2. Start MongoDB

Make sure MongoDB is running locally:

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Or run manually
mongod
```

Alternatively, use a MongoDB Atlas connection string in `backend/.env`.

### 3. Install and run the backend

```bash
cd backend
npm install
cp .env.example .env   # Edit if needed
npm run dev
```

The backend starts at **http://localhost:5000**.

Verify it's running:

```bash
curl http://localhost:5000/health
```

### 4. Install and run the frontend

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env   # Edit if needed
npm run dev
```

The frontend starts at **http://localhost:5173**.

---

## API Reference

### REST Endpoints

#### `GET /health`
Health check.

**Response:**
```json
{ "success": true, "message": "ChaTify API is running" }
```

#### `GET /api/messages`
Fetch chat history.

**Query params:**
| Param   | Type   | Default | Description              |
|---------|--------|---------|--------------------------|
| `limit` | number | 100     | Max messages to return   |
| `before`| ISO date | —     | Fetch messages before date |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "username": "Alice",
      "content": "Hello!",
      "status": "delivered",
      "createdAt": "2026-07-02T10:30:00.000Z"
    }
  ],
  "count": 1
}
```

#### `POST /api/messages`
Send a message via REST (alternative to Socket.io).

**Body:**
```json
{
  "username": "Alice",
  "content": "Hello!"
}
```

**Response:** `201 Created` with the saved message object.

---

### Socket.io Events

#### Client → Server

| Event           | Payload                    | Description              |
|-----------------|----------------------------|--------------------------|
| `user:join`     | `{ username }`             | Join the chat room       |
| `message:send`  | `{ content }`              | Send a message           |
| `typing:start`  | —                          | Start typing indicator   |
| `typing:stop`   | —                          | Stop typing indicator    |

#### Server → Client

| Event           | Payload                              | Description                |
|-----------------|--------------------------------------|----------------------------|
| `message:new`   | `{ _id, username, content, status, createdAt }` | New message broadcast |
| `users:online`  | `{ users: [], count }`               | Updated online user list   |
| `user:joined`   | `{ username }`                       | User joined notification   |
| `user:left`     | `{ username }`                       | User left notification     |
| `typing:start`  | `{ username }`                       | Someone started typing     |
| `typing:stop`   | `{ username }`                       | Someone stopped typing     |
| `error`         | `{ message }`                        | Error notification         |

---

## Design Decisions

1. **React (web) over React Native** — Chosen for faster setup, easier browser-based testing, and straightforward deployment. The component architecture translates directly to React Native if needed later.

2. **MongoDB for persistence** — Document-based storage fits the message schema naturally. Messages are indexed by `createdAt` for efficient history queries.

3. **Dual message path (Socket.io + REST)** — Real-time delivery uses Socket.io; REST endpoints provide an alternative send path and power chat history on page load/refresh.

4. **React Context for state** — Keeps the frontend simple without adding Redux. All chat state (messages, online users, typing) lives in a single `ChatProvider`.

5. **In-memory online user tracking** — Connected users are tracked in a server-side `Map` keyed by socket ID. On disconnect, the list is broadcast to all clients.

6. **Single global chat room** — All users join one room (`chat-room`). This keeps the implementation focused; multi-room support can be added by parameterizing room IDs.

7. **Username stored in localStorage** — Provides session persistence across refreshes without requiring a full auth system.

---

## Assumptions

- **Single shared chat room** — All users see the same conversation (no private or group rooms).
- **Dummy authentication** — Any username is accepted; no password, JWT, or session validation.
- **One username per browser tab** — Opening multiple tabs with different usernames creates separate socket connections.
- **Message limit** — Messages are capped at 2000 characters; history fetches default to the last 100 messages.
- **No message editing or deletion** — Messages are immutable once sent.
- **MongoDB is available** — The backend requires a running MongoDB instance; it will not start without a valid connection.

---

## Deployment (Optional)

### Backend (Render / Railway)

1. Push the repo to GitHub.
2. Create a new Web Service pointing to the `backend/` directory.
3. Set environment variables: `MONGODB_URI`, `CLIENT_URL`, `PORT`.
4. Use a MongoDB Atlas cluster for the database.
5. Set the build command to `npm install` and start command to `npm start`.

### Frontend (Vercel / Netlify)

1. Set the root directory to `frontend/`.
2. Set build command to `npm run build` and output directory to `dist`.
3. Set `VITE_API_URL` and `VITE_SOCKET_URL` to your deployed backend URL.

---

## Scripts

| Location   | Command        | Description                |
|------------|----------------|----------------------------|
| `backend/` | `npm run dev`  | Start with nodemon (dev)   |
| `backend/` | `npm start`    | Start production server    |
| `frontend/`| `npm run dev`  | Start Vite dev server      |
| `frontend/`| `npm run build`| Build for production       |

---

## License

MIT

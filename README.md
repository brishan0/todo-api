# Full-Stack Todo App (MERN)

A decoupled full-stack task management application built with React (Vite), Express, MongoDB, and JWT authentication.

## Features
- Authentication: Signup, login, and logout with JWT tokens attached as Bearer <token> via Axios interceptors.
- Route Protection: Unauthenticated users are automatically redirected to /login.
- Full CRUD & Inline Editing: Create, view, toggle completion, edit (title, description, due date), and delete user-scoped tasks persisted in MongoDB.
- UX & Error Handling: Loading skeletons during async fetches and descriptive error banners for failed API calls.

## Tech Stack
- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express, MongoDB (Mongoose), JWT, bcrypt

## Getting Started

### 1. Backend
cd backend
npm install

Copy .env.example to .env inside backend/ and fill in your values:
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret

Start the backend server:
npm run dev

You should see "MongoDB connected" and "Server running on http://localhost:5000".

### 2. Frontend
Open a second terminal:
cd frontend
npm install
npm run dev

The Vite dev server runs on http://localhost:5173 and proxies /api requests to http://localhost:5000.
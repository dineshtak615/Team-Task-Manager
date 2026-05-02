# Team Task Manager

A full-stack team task management application built with React, Express, MongoDB, and JWT authentication.

## Features

- User signup and login with JWT authentication
- Project creation with the creator assigned as Admin
- Admin member management with Admin and Member roles
- Task creation with title, description, due date, priority, status, and assignee
- Role-based task access:
  - Admins can create, assign, update, and delete project tasks
  - Members can view and update only tasks assigned to them
- Dashboards for total tasks, task status counts, tasks per user, and overdue tasks

## Tech Stack

- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express, Mongoose
- Database: MongoDB Atlas or local MongoDB
- Authentication: JWT

## Local Setup

### Backend

```bash
cd backend
npm install
cp env.example .env
npm start
```

Set these backend environment variables in `backend/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Optional frontend environment variable:

```env
VITE_API_URL=http://localhost:5000/api
```

## Railway Deployment

This repo can deploy as one Railway service from the repository root. The root build script installs both apps, builds the React frontend, and the Express backend serves the built frontend in production.

- Root directory: leave empty or use `/`
- Build command: `npm run build`
- Start command: `npm start`
- Environment variables:
  - `MONGODB_URI`
  - `JWT_SECRET`
  - `NODE_ENV=production`

After deployment, open the generated Railway domain. The frontend and API will run on the same public URL.

## API Overview

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `POST /api/projects/:id/members`
- `DELETE /api/projects/:id/members/:userId`
- `GET /api/tasks/project/:projectId`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/dashboard/user/stats`
- `GET /api/dashboard/project/:projectId`

# TaskFlow - Advanced Project Management Platform

A full-featured, production-ready project management platform built with **Next.js 14**, **Express.js**, and **PostgreSQL**. Inspired by tools like Linear and Jira, TaskFlow provides a modern, intuitive interface for managing projects, tasks, and team collaboration.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14 (App Router), React 18, Tailwind CSS, TypeScript |
| **Backend** | Express.js, TypeScript, Prisma ORM, Zod validation |
| **Database** | PostgreSQL 16 |
| **Auth** | JWT (jsonwebtoken + bcryptjs) |
| **Infra** | Docker Compose, multi-stage Docker builds |

---

## Features

### Authentication & Authorization
- JWT-based authentication with secure password hashing (bcrypt)
- Role-based access control (Admin, Manager, Member)
- Protected routes and API endpoints
- Profile management

### Project Management
- Create, update, archive, and delete projects
- Project color coding and status tracking
- Team member management with role assignment
- Project-level analytics and insights

### Task Management
- **Kanban Board** - Drag-and-drop style task organization across columns (Backlog, To Do, In Progress, In Review, Done)
- Create, edit, delete tasks with rich metadata
- Priority levels: Critical, High, Medium, Low
- Due date tracking with overdue alerts
- Task assignment to team members
- Label/tag system for categorization

### Collaboration
- **Comments system** on tasks with real-time updates
- **Activity logs** tracking all actions across projects
- **Notifications** for task assignments, comments, and project invites
- Team member avatars and presence

### Dashboard & Analytics
- Overview cards: total projects, tasks, completion rate, overdue items
- Progress visualization with completion percentage
- Recent activity feed
- Per-project analytics: tasks by status, priority, and assignee

### API Design
- RESTful API with consistent response format
- Request validation using Zod schemas
- Rate limiting (100 req/15min per IP)
- Helmet security headers
- CORS configuration
- Comprehensive error handling with custom AppError class

---

## Project Structure

```
taskflow/
├── server/                       # Express.js API
│   ├── prisma/
│   │   ├── schema.prisma         # Database schema (9 models)
│   │   └── seed.ts               # Sample data seeder
│   ├── src/
│   │   ├── config/               # Database & env config
│   │   ├── controllers/          # Request handlers
│   │   ├── middleware/            # Auth, validation, errors
│   │   ├── routes/               # API route definitions
│   │   ├── services/             # Business logic layer
│   │   ├── utils/                # JWT, helpers
│   │   └── index.ts              # Express app entry
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── client/                       # Next.js Frontend
│   ├── src/
│   │   ├── app/                  # App Router pages
│   │   │   ├── dashboard/        # Dashboard page
│   │   │   ├── login/            # Login page
│   │   │   ├── register/         # Registration page
│   │   │   ├── projects/         # Projects list & detail
│   │   │   │   └── [id]/         # Kanban board view
│   │   │   ├── notifications/    # Notifications center
│   │   │   └── settings/         # User settings
│   │   ├── components/           # Reusable UI components
│   │   │   ├── ui/               # Modal, Badge, etc.
│   │   │   ├── layout/           # Sidebar, AppLayout
│   │   │   ├── dashboard/        # Stats, Activity feed
│   │   │   ├── projects/         # Project modals
│   │   │   └── tasks/            # Kanban, TaskCard, modals
│   │   ├── context/              # Auth context provider
│   │   ├── hooks/                # Custom React hooks
│   │   ├── lib/                  # API client
│   │   └── types/                # TypeScript interfaces
│   ├── Dockerfile
│   ├── package.json
│   └── tailwind.config.ts
├── docker-compose.yml            # Full stack orchestration
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** >= 18
- **PostgreSQL** >= 14 (or use Docker)
- **npm** or **yarn**

### Option 1: Docker (Recommended)

```bash
# Start all services (PostgreSQL + API + Frontend)
docker compose up -d

# Run database migrations & seed
docker compose exec server npx prisma migrate dev
docker compose exec server npm run db:seed
```

Open http://localhost:3000 to access the app.

### Option 2: Manual Setup

#### 1. Start PostgreSQL

```bash
# Using Docker for just the database
docker run -d --name taskflow-db \
  -e POSTGRES_USER=taskflow \
  -e POSTGRES_PASSWORD=taskflow_secret \
  -e POSTGRES_DB=taskflow \
  -p 5432:5432 \
  postgres:16-alpine
```

#### 2. Set Up the Server

```bash
cd server
cp .env.example .env     # Edit with your DB credentials
npm install
npx prisma migrate dev   # Create tables
npm run db:seed           # Seed sample data
npm run dev               # Starts on http://localhost:4000
```

#### 3. Set Up the Client

```bash
cd client
npm install
npm run dev               # Starts on http://localhost:3000
```

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login & get JWT |
| GET | `/api/auth/profile` | Get current user profile |
| PATCH | `/api/auth/profile` | Update profile |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List user's projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Get project details |
| PATCH | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| POST | `/api/projects/:id/members` | Add member |
| DELETE | `/api/projects/:id/members/:memberId` | Remove member |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/project/:projectId` | List tasks (paginated) |
| GET | `/api/tasks/project/:projectId/kanban` | Kanban board data |
| PUT | `/api/tasks/project/:projectId/reorder` | Reorder tasks |
| GET | `/api/tasks/:id` | Get task details |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/comments/task/:taskId` | Add comment |
| GET | `/api/comments/task/:taskId` | List comments |
| PATCH | `/api/comments/:id` | Edit comment |
| DELETE | `/api/comments/:id` | Delete comment |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/dashboard` | Dashboard stats |
| GET | `/api/analytics/projects/:projectId` | Project analytics |
| GET | `/api/analytics/notifications` | User notifications |
| POST | `/api/analytics/notifications/read` | Mark read |

---

## Database Schema

The database includes **9 models** with full relational integrity:

- **User** - Authentication, profiles, role-based access
- **Project** - Team workspaces with status tracking
- **ProjectMember** - Many-to-many project membership with roles
- **Task** - Rich task model with status, priority, ordering
- **Label** - Project-scoped task labels/tags
- **TaskLabel** - Many-to-many task-label association
- **Comment** - Task discussions
- **ActivityLog** - Audit trail for all actions
- **Notification** - In-app notification system

---

## Demo Credentials

After running the seed script:

| Email | Password | Role |
|-------|----------|------|
| admin@taskflow.io | password123 | Admin |
| alice@taskflow.io | password123 | Manager |
| bob@taskflow.io | password123 | Member |

---

## Environment Variables

### Server (`server/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | required |
| `JWT_SECRET` | Secret key for JWT signing | required |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |
| `PORT` | API server port | `4000` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |

### Client (`client/.env.local`)

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:4000/api` |

---

## License

MIT

# ⚡ TaskFlow - Team Task Manager (MERN Stack)

## Project Structure
```
task-manager/
├── backend/          # Express + MongoDB API
└── frontend/         # React app
```

## Quick Start

### 1. Backend Setup
```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env: set MONGO_URI and JWT_SECRET

npm run dev       # runs on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm start         # runs on http://localhost:3000
```

> The frontend proxies `/api` requests to `localhost:5000` via package.json `"proxy"` field.

---

## Features
- **Auth**: Signup/Login with JWT tokens
- **Roles**: Admin (create projects, delete anything) / Member (work on tasks)
- **Projects**: Create, view, delete; add members at creation
- **Tasks**: Create, assign, update status, set priority & due dates
- **Dashboard**: Stats (total, todo, in-progress, done, overdue) + recent tasks
- **My Tasks**: Filter by status or overdue

---

## API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/signup | Register user |
| POST | /api/auth/login | Login |

### Projects
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/projects | ✅ | Get my projects |
| POST | /api/projects | Admin | Create project |
| GET | /api/projects/:id | ✅ | Project detail |
| PUT | /api/projects/:id | Owner/Admin | Update |
| DELETE | /api/projects/:id | Owner/Admin | Delete |

### Tasks
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/tasks | ✅ | My tasks |
| GET | /api/tasks?project=ID | ✅ | Project tasks |
| GET | /api/tasks/dashboard | ✅ | Stats |
| POST | /api/tasks | ✅ | Create task |
| PUT | /api/tasks/:id | Member | Update task |
| DELETE | /api/tasks/:id | Creator/Admin | Delete task |

### Users
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/users | ✅ | List all users |
| GET | /api/users/me | ✅ | Current user |
| PUT | /api/users/:id/role | Admin | Change role |

---

## Tech Stack
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs
- **Frontend**: React 18, React Router v6, Axios
- **Auth**: JWT Bearer tokens stored in localStorage

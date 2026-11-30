# 🚀 DevTrack – An Intelligent Student Productivity and Career Preparation Management System

**Final-Year B.Tech CSE Project** | MERN Stack Web Application

DevTrack is a centralized personal productivity platform designed to help individual students manage academic tasks, learning goals, DSA practice, placement applications, and company recruitment drives — all in one place.

---

## ✨ Features

| Module | Features |
|---|---|
| **Authentication** | Register, Login, JWT auth, bcrypt hashing, protected routes |
| **Dashboard** | Live stats, today's tasks, DSA summary, upcoming drives |
| **Task Manager** | CRUD, priority, categories, filters, overdue highlighting |
| **Learning Tracker** | Goals with progress bars, categories, target dates |
| **DSA Practice** | Problems log, difficulty stats, topic filters, platform links |
| **Placement Tracker** | Application pipeline with status badges |
| **Company Drives** | Drive schedule, status tracking (Scheduled/Rescheduled/Cancelled/Completed) |
| **Analytics** | Pie/Bar/Radial charts using Recharts with real DB data |
| **Settings** | Profile update, password change |

---

## 🛠 Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS v3, React Router DOM, Axios, Recharts, Lucide React, React Hot Toast
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs
- **Database:** MongoDB (Atlas or local)

---

## 📁 Project Structure

```
project_4yr/
├── client/                   # React Frontend (Vite)
│   ├── src/
│   │   ├── components/       # Sidebar, Topbar, ProtectedRoute
│   │   ├── context/          # AuthContext
│   │   ├── layouts/          # DashboardLayout
│   │   ├── pages/            # All page components
│   │   ├── services/         # Axios API instance
│   │   ├── App.jsx           # Routes
│   │   └── main.jsx          # Entry point
│   └── vite.config.js
│
└── server/                   # Node/Express Backend
    ├── config/db.js           # MongoDB connection
    ├── controllers/           # Route logic (auth, tasks, dsa, etc.)
    ├── middleware/            # JWT auth, error handler
    ├── models/                # Mongoose schemas
    ├── routes/                # Express routers
    ├── utils/                 # Token generator
    └── server.js              # App entry
```

---

## ⚡ Local Setup Instructions

### Prerequisites
- Node.js v18+ and npm
- MongoDB (local: [MongoDB Community](https://www.mongodb.com/try/download/community) OR cloud: [MongoDB Atlas](https://cloud.mongodb.com))
- Git

---

### Step 1: Clone & Navigate

```bash
cd project_4yr
```

---

### Step 2: Setup Backend

```bash
cd server
npm install
```

Create `.env` file in `server/` (copy from `.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/devtrack
JWT_SECRET=devtrack_super_secret_jwt_key_2024
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

> 💡 **MongoDB Atlas**: Replace `MONGO_URI` with your Atlas connection string.

Start the backend:

```bash
npm run dev
```

Backend runs at: `http://localhost:5000`

---

### Step 3: Setup Frontend

Open a **new terminal**:

```bash
cd client
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

### Step 4: Open in Browser

Visit: **http://localhost:5173**

1. Click **"Create one"** to register a new account
2. Login and start using DevTrack!

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| GET/POST | `/api/tasks` | Get/create tasks |
| PUT/DELETE | `/api/tasks/:id` | Update/delete task |
| GET/POST | `/api/learning` | Learning goals |
| PUT/DELETE | `/api/learning/:id` | Update/delete goal |
| GET/POST | `/api/dsa` | DSA problems |
| PUT/DELETE | `/api/dsa/:id` | Update/delete problem |
| GET/POST | `/api/applications` | Placement applications |
| PUT/DELETE | `/api/applications/:id` | Update/delete application |
| GET/POST | `/api/drives` | Company drives |
| PUT/DELETE | `/api/drives/:id` | Update/delete drive |
| GET | `/api/analytics/dashboard` | Dashboard stats |
| GET | `/api/analytics/progress` | Progress analytics |
| GET/PUT | `/api/profile` | View/update profile |
| PUT | `/api/profile/change-password` | Change password |

---

## 🗂 Database Models

| Model | Key Fields |
|---|---|
| `User` | name, email, password (hashed), college, branch, graduationYear |
| `Task` | title, category, priority, status, dueDate, user |
| `LearningGoal` | skillName, category, progress (0-100), targetDate, status, user |
| `DSAProblem` | problemName, platform, topic, difficulty, problemLink, user |
| `PlacementApplication` | companyName, jobRole, status, applicationDate, user |
| `CompanyDrive` | companyName, driveDate, status, eligibilityCriteria, user |

---

## 🔒 Security

- Passwords hashed with **bcryptjs (10 salt rounds)**
- **JWT tokens** (7-day expiry) for session management
- All private routes protected with auth middleware
- **User data isolation** — each user sees only their own data
- Environment variables for all secrets (never committed to Git)

---

## 📊 Analytics Charts

Using **Recharts** library:
- **Pie Chart** – DSA difficulty distribution, Application status
- **Bar Chart** – Tasks by category
- **Horizontal Bar Chart** – Learning goal progress
- All charts use **real MongoDB data** (no hardcoded values)

---

## 🚀 Possible Future Enhancements

- AI-assisted study plan generator
- Resume builder integration
- Email/calendar reminders
- Mobile app (React Native)
- Multi-language support

---

## 👨‍💻 Developed By

**[Your Name]**  
B.Tech CSE Final Year Project — 2026  
Guided by: [Supervisor Name]

---

> DevTrack is built as a personal productivity tool. All data is private per user account.

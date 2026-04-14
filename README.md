# ⚙ BuildTrack — Construction Management System (MERN Stack)

A full-featured construction project management system built with MongoDB, Express, React, and Node.js.

---

## 🗂 Project Structure

```
construction-mern/
├── backend/
│   ├── models/
│   │   ├── User.js          # Auth users (admin/manager/worker)
│   │   ├── Project.js       # Construction projects
│   │   ├── Task.js          # Tasks linked to projects
│   │   ├── Worker.js        # Site workers/laborers
│   │   └── Material.js      # Materials & inventory
│   ├── routes/
│   │   ├── auth.js          # Login, Register, /me
│   │   ├── projects.js      # CRUD for projects
│   │   ├── tasks.js         # CRUD for tasks
│   │   ├── workers.js       # CRUD for workers
│   │   ├── materials.js     # CRUD for materials
│   │   └── dashboard.js     # Aggregated stats
│   ├── middleware/
│   │   └── auth.js          # JWT protect + adminOnly
│   ├── server.js            # Express entry point
│   ├── .env.example         # Environment variables template
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Global auth state
│   │   ├── utils/
│   │   │   └── api.js            # Axios instance + interceptors
│   │   ├── components/
│   │   │   └── Layout.jsx        # Sidebar + topbar shell
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx     # Stats + charts
│   │   │   ├── Projects.jsx      # Project list + CRUD
│   │   │   ├── ProjectDetail.jsx # Single project view
│   │   │   ├── Tasks.jsx         # Task management
│   │   │   ├── Workers.jsx       # Worker management
│   │   │   └── Materials.jsx     # Material tracking
│   │   ├── App.jsx               # Routes
│   │   ├── index.js
│   │   └── index.css             # Global styles (dark industrial theme)
│   └── package.json
└── package.json                  # Root with concurrently scripts
```

---

## ✅ Prerequisites

Make sure these are installed on your machine:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18+ | https://nodejs.org |
| npm | v9+ | Comes with Node |
| MongoDB | v6+ (local) OR use Atlas (cloud) | https://www.mongodb.com |

---

## 🚀 Setup & Run (Step by Step)

### Step 1 — Clone / Download the project

```bash
# If you have git:
git clone <your-repo-url>
cd construction-mern

# Or just cd into the folder if already downloaded:
cd construction-mern
```

---

### Step 2 — Setup Backend Environment

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and fill in your values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/construction_db
JWT_SECRET=mySecretKey123ChangeThis
NODE_ENV=development
```

> **Using MongoDB Atlas (cloud)?**
> Replace MONGO_URI with your Atlas connection string:
> `MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/construction_db`

---

### Step 3 — Install All Dependencies

From the **root** folder (`construction-mern/`):

```bash
npm install
npm run install-all
```

This installs:
- Root concurrently package
- Backend: express, mongoose, bcryptjs, jsonwebtoken, cors, dotenv
- Frontend: react, react-router-dom, axios, recharts, react-hot-toast, lucide-react

---

### Step 4 — Start MongoDB (if using local)

**On Windows:**
```bash
# Start MongoDB service
net start MongoDB
# OR run manually:
"C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe"
```

**On Mac:**
```bash
brew services start mongodb-community
```

**On Linux (Ubuntu):**
```bash
sudo systemctl start mongod
```

---

### Step 5 — Run the Application

From the **root** folder:

```bash
npm run dev
```

This starts **both servers simultaneously**:
- 🟢 Backend → http://localhost:5000
- 🔵 Frontend → http://localhost:3000

Your browser will auto-open at **http://localhost:3000**

---

### Alternative: Run Servers Separately

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
```

---

## 🔑 First Login

1. Go to http://localhost:3000
2. Click **Register** to create your first account
3. Choose role: **Admin** (recommended for first user)
4. Start adding projects, workers, tasks, and materials!

---

## 📡 API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |

### Projects
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/projects | List all |
| GET | /api/projects/:id | Get one |
| POST | /api/projects | Create |
| PUT | /api/projects/:id | Update |
| DELETE | /api/projects/:id | Delete |

### Tasks
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/tasks | List all (filter by ?project=id) |
| POST | /api/tasks | Create |
| PUT | /api/tasks/:id | Update |
| DELETE | /api/tasks/:id | Delete |

### Workers
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/workers | List all |
| POST | /api/workers | Add worker |
| PUT | /api/workers/:id | Update |
| DELETE | /api/workers/:id | Remove |

### Materials
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/materials | List all (filter by ?project=id) |
| POST | /api/materials | Add material |
| PUT | /api/materials/:id | Update |
| DELETE | /api/materials/:id | Delete |

### Dashboard
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/dashboard/stats | Aggregated stats for dashboard |

---

## 🎨 Features

- **🔐 JWT Authentication** — Register, login, protected routes
- **📊 Dashboard** — Live stats, pie chart (project status), bar chart (tasks), recent projects table
- **🏗 Projects** — Card view, CRUD modal, search, progress bar, status badges, budget tracking
- **✅ Tasks** — Table view, assign to workers, priority levels, status workflow
- **👷 Workers** — Trade classification, daily rate, availability status
- **📦 Materials** — Category tracking, quantity × unit price = auto total cost, delivery dates
- **🔍 Search** — Client-side instant search on all list pages
- **🌑 Dark Theme** — Industrial dark UI with amber accent color

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| State | Context API + useState |
| HTTP | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Toasts | React Hot Toast |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Dev | Nodemon, Concurrently |

---

## 🔧 Common Issues

**MongoDB connection refused?**
→ Make sure MongoDB is running (`mongod` process active)

**Port 3000 or 5000 in use?**
→ Change PORT in `.env` (backend) or use `PORT=3001 npm start` (frontend)

**"Module not found" error?**
→ Run `npm run install-all` from root again

**CORS error in browser?**
→ Ensure backend is running on port 5000 and frontend proxy in `package.json` points to `http://localhost:5000`

---

## 📈 Future Improvements

- [ ] Role-based access control (Admin can do all, Manager scoped to their projects)
- [ ] File/image uploads for project documents
- [ ] Attendance & payroll tracking for workers
- [ ] PDF report generation
- [ ] Email notifications
- [ ] Gantt chart view for project timelines
- [ ] Mobile responsive sidebar

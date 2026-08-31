
\# BuildFlow – Construction Project Management System

A full-stack **MERN** (MongoDB, Express, React, Node.js) web application to manage
construction projects, workers, materials, budgets and daily site progress —
with three separate logins: **Admin**, **Site Manager**, and **Worker**.

---

## 1. Tech Stack

| Layer      | Technology                                   |
|------------|-----------------------------------------------|
| Frontend   | React.js (Vite), React Router DOM, Axios, React Toastify, React Icons |
| Backend    | Node.js, Express.js                           |
| Database   | MongoDB Atlas + Mongoose                      |
| Auth       | JWT (JSON Web Token) + bcrypt password hashing |
| File Upload| Multer (site photos, work proof, profile image) |
| Styling    | Plain CSS (custom, responsive, no UI framework) |

---

## 2. Folder Structure

```
buildflow/
├── backend/
│   ├── config/          -> database connection (db.js)
│   ├── models/          -> Mongoose schemas (User, Project, Material, Task, Report)
│   ├── middleware/      -> JWT auth check, role check, multer upload config
│   ├── controllers/     -> business logic for every route
│   ├── routes/          -> express routers (one file per module)
│   ├── uploads/         -> uploaded images are stored here
│   ├── .env             -> environment variables (Mongo URL, JWT secret, PORT)
│   └── server.js        -> app entry point
│
└── frontend/
    ├── src/
    │   ├── components/  -> reusable UI pieces (Navbar, Sidebar, Modal, etc.)
    │   ├── pages/        -> one file per screen (Login, Dashboard, Projects...)
    │   ├── context/      -> AuthContext (stores logged-in user globally)
    │   ├── services/     -> api.js (single axios instance)
    │   ├── App.jsx        -> all routes are declared here
    │   └── main.jsx
    └── .env              -> API URL for the backend
```

This structure separates **routes → controllers → models**, which is the standard
way an Express backend is organized, and keeps the React frontend split into
small, reusable components instead of one giant file.

---

## 3. How the Project Was Built (step by step)

1. **Planned the database schema first** — 5 collections: `User`, `Project`,
   `Material`, `Task`, `Report`. A single `User` collection is reused for Admin,
   Site Manager and Worker, and a `role` field decides what they can do
   (Role-Based Access Control).
2. **Backend setup** — Express server, connected to MongoDB Atlas using
   Mongoose, environment variables loaded with `dotenv`.
3. **Authentication** — built `/api/auth/register` and `/api/auth/login`.
   Passwords are hashed with `bcryptjs` before saving. On login, a JWT token
   is generated and sent back to the frontend.
4. **Middleware** — `protect` verifies the JWT on every private request,
   `authorize(...roles)` blocks a route if the logged-in user's role isn't
   allowed (this is how RBAC is enforced on the backend, not just hidden in
   the UI).
5. **CRUD modules** — Projects, Materials, Tasks, Reports and Users each got
   their own model → controller → route, following the same pattern.
6. **File uploads** — `Multer` middleware stores images (site photos, task
   proof, profile picture) inside `/backend/uploads` and the file path is
   saved in MongoDB.
7. **Frontend setup** — React app created with Vite, `react-router-dom` for
   page navigation, and a single `axios` instance (`services/api.js`) that
   automatically attaches the JWT token to every request.
8. **Auth Context** — `AuthContext.jsx` keeps track of who is logged in
   (stored in `localStorage` so refreshing the page doesn't log you out) and
   is used everywhere with the `useAuth()` hook.
9. **Protected Routes** — `ProtectedRoute.jsx` redirects to `/login` if there
   is no logged-in user, and redirects away from pages a role isn't allowed
   to see (e.g. a Worker can't open `/users`).
10. **Role-based Dashboard** — one `Dashboard.jsx` page that calls
    `/api/dashboard` and renders different stat cards depending on
    `user.role`.
11. **Styling** — one global `index.css` with CSS variables for colors, a
    sidebar + navbar layout, and media queries for tablet/mobile so the same
    UI works on desktop and phone.

---

## 4. Features Implemented

- JWT Authentication + bcrypt password hashing
- Role-Based Access Control (Admin / Site Manager / Worker)
- Project Management (create, edit, delete, assign a manager)
- Worker Management (add workers, assign them to a project)
- Task Assignment System (assign task → worker updates status → uploads proof photo)
- Material Inventory + **Material Request Approval Workflow** (manager requests →
  admin approves/rejects)
- Daily Progress Reports (with expense tracking, automatically adds to the
  project's used budget) + site photo upload
- Budget tracking (Budget vs. Used, shown on Admin dashboard)
- Search + Pagination on Projects, Users, Materials
- Delayed Task Detection (tasks past their deadline are shown in red)
- Role-based Dashboard Analytics (different stat cards for each role)
- Fully responsive layout (desktop, tablet, mobile)
- Splash/loading screen with logo shown when the app starts

---

## 5. Setup Instructions (run in VS Code)

### Prerequisites
- Node.js installed (v18 or above)
- A MongoDB Atlas cluster (you already have one)

### Step 1 — MongoDB Atlas: whitelist your IP
Your `.env` already has your Atlas connection string filled in. The only
thing you must do on the Atlas website:
1. Go to your cluster → **Network Access** (left sidebar)
2. Click **Add IP Address**
3. Choose **Allow Access from Anywhere** (`0.0.0.0/0`) — easiest for development
4. Save

Without this step, the backend cannot connect to your database even if the
connection string is correct.

> Note: I added a database name to your connection string
> (`.../mycluster.../buildflow?...`) so MongoDB creates a database called
> `buildflow`. You don't need to create any collections manually — Mongoose
> creates them automatically the first time you register a user / add a
> project.

### Step 2 — Run the Backend
```bash
cd backend
npm install
npm run dev
```
You should see:
```
MongoDB Connected: ...
Server running on port 5000
```
If you see a connection error, double check Step 1 (IP whitelist) and that
your Atlas username/password in `.env` are correct.

### Step 2.5 — Load sample demo data (optional but recommended)
The database is empty the first time you run it. To load 3 projects,
2 managers, 4 workers, materials, tasks and reports in one go (useful for a
demo or interview so the app isn't empty), open a **new terminal** and run:
```bash
cd backend
npm run seed
```
This clears any existing data and inserts fresh sample data. It prints all
the demo login emails at the end. Password for every seeded account is:
`password123`

| Role    | Email                     | Notes                          |
|---------|---------------------------|---------------------------------|
| Admin   | admin@buildflow.com       | Full access                     |
| Manager | manager1@buildflow.com    | Handles Green Valley + Riverside|
| Manager | manager2@buildflow.com    | Handles Silver Oak Villas       |
| Worker  | worker1@buildflow.com     | Mason                           |
| Worker  | worker2@buildflow.com     | Electrician                     |
| Worker  | worker3@buildflow.com     | Carpenter                       |
| Worker  | worker4@buildflow.com     | Plumber                         |

You can still register your own new accounts any time from the Register
page — seeding just gives you a populated starting point.

### Step 3 — Run the Frontend
Open a **second terminal**:
```bash
cd frontend
npm install
npm run dev
```
This starts the React app at **http://localhost:5173**

### Step 4 — Use the App
1. Open `http://localhost:5173`
2. Click **Register** and create an **Admin** account first
3. Log out, register a **Site Manager** account
4. Log out, register a **Worker** account
5. Log back in as Admin → create a Project → assign the Site Manager
6. Log in as the Site Manager → assign the Worker to the project → assign a Task
7. Log in as the Worker → update the task status and upload a work-proof photo

---

## 6. Environment Variables

**backend/.env**
```
PORT=5000
MONGO_URL=mongodb+srv://psethurajan:12345@mycluster.0ezxhe0.mongodb.net/buildflow?appName=MyCluster
JWT_SECRET=mysecretkey
```

**frontend/.env**
```
VITE_API_URL=http://localhost:5000/api
```

If you deploy the backend somewhere later, just update `VITE_API_URL` to
point at the deployed backend URL.

---

## 7. Notes for your Viva / Interview

- **Why JWT?** It's stateless — the server doesn't need to store session
  data, it just verifies the token's signature on every request using
  `JWT_SECRET`.
- **Why bcrypt?** Passwords are never stored as plain text. `bcrypt.hash()`
  creates a one-way hash, and `bcrypt.compare()` checks a login attempt
  against that hash.
- **How RBAC works here:** every private route runs `protect` (checks the
  token is valid) then `authorize("admin")` / `authorize("admin","manager")`
  (checks `req.user.role` is in the allowed list). It's enforced on the
  backend, so even if someone edits the frontend, they still can't call an
  admin-only API.
- **Why one `User` model for 3 roles instead of 3 separate models?** Admin,
  Manager and Worker all need to log in with an email/password, so they
  share the same core fields. The `role` field is what changes their
  permissions and what the frontend shows them.
- **Where images go:** Multer saves the actual file to `backend/uploads/`
  and only the file path (e.g. `/uploads/12345-photo.jpg`) is stored in
  MongoDB — the database never stores the image itself.

---

## 8. Possible Future Enhancements (mentioned, not built)
- Real-time chat between Admin, Manager and Worker (Socket.io)
- Email / SMS notifications
- GPS-based attendance
- AI-based project completion prediction

These are intentionally left out to keep the project at a clean,
explainable, fresher-project level rather than over-engineering it.

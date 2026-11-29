# 🎓 CampusConnect – Campus Events & Clubs Hub

> Discover campus events, register in one click, and let organizers manage attendance, all in one place.

**Course:** Web Development 3 – Capstone Project
**Developer:** Disha (Roll No:2501010197) – Solo project
**GitHub:** https://github.com/DishaSharma067/campusconnect

---

## A. Problem Statement

**Problem:**
In most colleges, events are announced through scattered WhatsApp groups, posters and word of mouth. Students miss events, organizers cannot tell how many people will attend, registrations are collected on paper or Google Forms, and attendance is marked manually. There is also no central check to make sure an event is genuine before it is promoted.

**Target Users:**
- Students who want to discover and register for events
- Club / society organizers who run workshops, fests, talks and tournaments
- College administration that approves organizers and moderates events

**Real-World Use Case:**
A club lead creates a "React Workshop" with 40 seats. The admin approves it, and it appears on the events page. Students browse it, register until the seats run out, and can cancel if their plans change. On the day, the organizer opens the attendee list and marks who attended.

**Why This Application Is Needed:**
- One central place for all events instead of scattered messages
- Seat limits are enforced automatically, with no overbooking
- Admin approval keeps unverified events off the platform
- Organizers get a live attendee list and attendance tracking

---

## B. Solution & Technology Stack

### Proposed Solution
CampusConnect is a full-stack MERN web application with three roles. Students browse and register for approved events. Organizers create events and track registrations and attendance. Admins approve organizers, moderate events, and monitor platform analytics.

### Features Implemented
- ✅ JWT authentication with bcrypt password hashing
- ✅ Role-based access control (Student / Organizer / Admin)
- ✅ Organizer approval workflow (admin approves new organizers)
- ✅ Event approval workflow (pending → approved / rejected with admin note)
- ✅ Event CRUD for organizers (own events only)
- ✅ Public event browsing with search, category filter and pagination
- ✅ Event registration with atomic seat reservation (no overbooking, no duplicates)
- ✅ Cancel registration and "My Registrations" page
- ✅ Organizer attendee list with attendance marking
- ✅ Organizer stats and admin analytics dashboards
- ✅ Admin user management with cascading cleanup
- ✅ Input validation, centralized error handling, protected routes (frontend + backend)

### Technology Stack

| Layer | Technology | How It's Used |
|---|---|---|
| Frontend | React 18, React Router, Axios, Vite | UI, routing, API calls, protected routes |
| Backend | Node.js, Express.js | REST API and business logic |
| Database | MongoDB, Mongoose | Users, events, registrations, indexes |
| Auth | JWT, bcryptjs | Secure login, password hashing, role checks |
| Validation | express-validator | Request body validation |
| Security | helmet, cors | Secure headers and cross-origin control |
| Other | dotenv, morgan | Config and request logging |

### How the Technologies Solve the Problem
- **MongoDB** stores events and registrations. A unique index on (event, student) prevents duplicate registrations.
- **Atomic updates** (`findOneAndUpdate` with `$inc`) reserve seats safely even when many students register together.
- **JWT + role middleware** makes sure students, organizers and admins can only use their own endpoints.
- **React + Context API** keeps login state and renders role-specific pages and navigation.

### Folder Structure
```
campusconnect/
├── backend/
│   ├── config/            # db connection
│   ├── controllers/       # auth, user, event, registration, organizer, admin
│   ├── middleware/        # auth, role check, validation, error handler
│   ├── models/            # User, Event, Registration
│   ├── routes/            # one router per actor/area
│   ├── seed/              # demo data
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/    # common (Navbar, Layout...), event (EventCard)
│   │   ├── context/       # AuthContext
│   │   ├── pages/         # auth, events, student, organizer, admin, shared
│   │   ├── routes/        # ProtectedRoute
│   │   ├── services/      # axios instance
│   │   └── utils/
│   ├── .env.example
│   └── package.json
└── README.md
```

### Database Models

| Model | Key Fields |
|---|---|
| **User** | name, email, password, role (`student`/`organizer`/`admin`), isApproved, organization, department |
| **Event** | title, description, category, venue, date, capacity, registeredCount, organizer, status (`pending`/`approved`/`rejected`), adminNote |
| **Registration** | event, student, status (`registered`/`attended`) — unique on (event, student) |

---

## C. How to Run the Application

### Prerequisites
- Node.js v18 or higher and npm
- MongoDB (local installation) **or** a free MongoDB Atlas cluster
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/DishaSharma067/campusconnect.git
cd campusconnect
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env` (copy from `.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/campusconnect
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

### 3. Database Setup
- **Local MongoDB:** start the MongoDB service. The `campusconnect` database is created automatically.
- **MongoDB Atlas:** create a free cluster, create a database user, allow your IP under Network Access, and paste the connection string into `MONGO_URI` (ending with `/campusconnect`).
- **Seed demo data** (creates test accounts and sample events):
```bash
npm run seed
```
> If you see `querySrv ECONNREFUSED` with Atlas, the project already sets Google DNS in `config/db.js` and `seed/seed.js`. If it still fails, try another network or use Atlas's non-SRV (`mongodb://`) connection string.

### 4. Run the Backend
```bash
npm run dev
```
Backend runs at `http://localhost:5000`

### 5. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev
```
Frontend runs at `http://localhost:5173`

### Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000/api |
| Health Check | http://localhost:5000/api/health |

### Test Credentials (created by seed script)

| Role | Email | Password |
|---|---|---|
| Admin | admin@campusconnect.com | Admin@123 |
| Organizer | organizer@campusconnect.com | Organizer@123 |
| Student | student@campusconnect.com | Student@123 |

---

## D. Actors / User Roles

| Actor | Responsibilities | Permissions |
|---|---|---|
| **Guest** | Visitor who has not logged in | Browse approved upcoming events, view event details, register an account, log in |
| **Student** | Discovers and joins events | Manage own profile, register for / cancel events, view own registrations |
| **Organizer** | Runs events for a club or society (needs admin approval) | Manage own profile, create / edit / delete own events, view attendees, mark attendance, view own stats |
| **Admin** | Manages the whole platform | Approve or revoke organizers, approve / reject / delete any event, manage users, view analytics |

---

## E. Actor-Wise API Documentation

**Base URL:** `http://localhost:5000/api`
**Authentication:** Protected routes need the header `Authorization: Bearer <token>`
**Response format:** `{ "success": boolean, "message": string, "data": object }`

---

### 🔓 Actor: Guest (Public)

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register as student or organizer | None |
| POST | `/api/auth/login` | Log in and receive JWT | None |
| GET | `/api/events` | List approved upcoming events (search, filter, pagination) | None |
| GET | `/api/events/:id` | View one approved event | None (optional token adds `isRegistered`) |
| GET | `/api/health` | Server health check | None |

**`POST /api/auth/register`**

Request:
```json
{
  "name": "Disha",
  "email": "disha@example.com",
  "password": "Pass@1234",
  "role": "student",
  "department": "Computer Science"
}
```
Organizers send `"role": "organizer"` and `"organization": "Tech Club"` instead of `department`.

Response `201`:
```json
{
  "success": true,
  "message": "Registered successfully",
  "data": {
    "id": "665f1c2a9b1e4a0012ab34cd",
    "name": "Disha",
    "email": "disha@example.com",
    "role": "student"
  }
}
```

**`POST /api/auth/login`**

Request:
```json
{ "email": "disha@example.com", "password": "Pass@1234" }
```
Response `200`:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": "665f1c2a9b1e4a0012ab34cd", "name": "Disha", "role": "student", "isApproved": true }
  }
}
```

**`GET /api/events?search=react&category=Workshop&page=1&limit=9`**

Response `200`:
```json
{
  "success": true,
  "message": "Events fetched",
  "data": {
    "events": [
      {
        "_id": "6660ab12c3d4e5001f2a3b4c",
        "title": "React Workshop for Beginners",
        "category": "Workshop",
        "venue": "Computer Lab 2",
        "date": "2026-12-03T08:30:00.000Z",
        "capacity": 40,
        "registeredCount": 1,
        "spotsLeft": 39,
        "organizer": { "name": "Tech Club Lead", "organization": "Tech Club" }
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 9
  }
}
```

**`GET /api/events/:id`** returns `data: { "event": { ... }, "isRegistered": false }`.

---

### 🎓 Actor: Student

All endpoints need a valid JWT with role `student` (profile endpoints work for any logged-in user).

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/profile` | View own profile |
| PUT | `/api/users/profile` | Update own profile |
| POST | `/api/events/:id/register` | Register for an event |
| DELETE | `/api/events/:id/register` | Cancel own registration |
| GET | `/api/registrations/my` | List own registrations |

**`POST /api/events/:id/register`**

Headers: `Authorization: Bearer <token>` (no request body)

Response `201`:
```json
{
  "success": true,
  "message": "Registered successfully",
  "data": {
    "registrationId": "6661cd34e5f6a7002a3b4c5d",
    "eventId": "6660ab12c3d4e5001f2a3b4c",
    "status": "registered",
    "spotsLeft": 38
  }
}
```
Possible errors: `400 You are already registered for this event`, `400 Sorry, this event is full`, `400 This event has already started`, `404 Event not found`.

**`DELETE /api/events/:id/register`**

Response `200`:
```json
{
  "success": true,
  "message": "Registration cancelled",
  "data": { "eventId": "6660ab12c3d4e5001f2a3b4c" }
}
```

**`GET /api/registrations/my`**

Response `200`:
```json
{
  "success": true,
  "message": "Registrations fetched",
  "data": [
    {
      "_id": "6661cd34e5f6a7002a3b4c5d",
      "status": "registered",
      "event": { "_id": "6660ab12c3d4e5001f2a3b4c", "title": "React Workshop for Beginners", "venue": "Computer Lab 2", "date": "2026-12-03T08:30:00.000Z" }
    }
  ]
}
```

**`PUT /api/users/profile`**

Request:
```json
{ "name": "Disha Sharma", "phone": "9999999999", "department": "Computer Science" }
```
Response `200`:
```json
{
  "success": true,
  "message": "Profile updated",
  "data": { "name": "Disha Sharma", "phone": "9999999999", "department": "Computer Science" }
}
```

---

### 🧑‍💼 Actor: Organizer

All endpoints need a valid JWT with role `organizer` **and** admin approval (`isApproved: true`).

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/organizer/stats` | Own event and registration statistics |
| GET | `/api/organizer/events` | List own events (all statuses) |
| POST | `/api/organizer/events` | Create an event (starts as `pending`) |
| GET | `/api/organizer/events/:id` | View one own event |
| PUT | `/api/organizer/events/:id` | Update own event |
| DELETE | `/api/organizer/events/:id` | Delete own event and its registrations |
| GET | `/api/organizer/events/:id/registrations` | List attendees of own event |
| PUT | `/api/organizer/registrations/:id/attend` | Mark or undo attendance |

**`POST /api/organizer/events`**

Request:
```json
{
  "title": "Hack the Campus 2026",
  "description": "24-hour hackathon for all branches.",
  "category": "Technical",
  "venue": "Main Auditorium",
  "date": "2026-12-20T09:00:00.000Z",
  "capacity": 100
}
```
`category` must be one of: Technical, Cultural, Sports, Workshop, Seminar, Other. `date` must be in the future.

Response `201`:
```json
{
  "success": true,
  "message": "Event created and sent for admin approval",
  "data": { "eventId": "6662ef56a7b8c9003b4c5d6e", "title": "Hack the Campus 2026", "status": "pending" }
}
```

**`GET /api/organizer/stats`**

Response `200`:
```json
{
  "success": true,
  "message": "Stats fetched",
  "data": { "totalEvents": 6, "pending": 1, "approved": 5, "rejected": 0, "totalRegistrations": 42, "attended": 18 }
}
```

**`GET /api/organizer/events/:id/registrations`**

Response `200`:
```json
{
  "success": true,
  "message": "Registrations fetched",
  "data": {
    "event": { "_id": "6660ab12c3d4e5001f2a3b4c", "title": "React Workshop for Beginners", "capacity": 40, "registeredCount": 1 },
    "registrations": [
      {
        "_id": "6661cd34e5f6a7002a3b4c5d",
        "status": "registered",
        "student": { "name": "Demo Student", "email": "student@campusconnect.com", "department": "Computer Science" }
      }
    ]
  }
}
```

**`PUT /api/organizer/registrations/:id/attend`**

Request:
```json
{ "attended": true }
```
Response `200`:
```json
{
  "success": true,
  "message": "Marked as attended",
  "data": { "registrationId": "6661cd34e5f6a7002a3b4c5d", "status": "attended" }
}
```

---

### 🛡️ Actor: Admin

All endpoints need a valid JWT with role `admin`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/users` | List users (filter by `role`, paginated) |
| DELETE | `/api/admin/users/:id` | Delete a user and related data |
| GET | `/api/admin/organizers/pending` | List organizers waiting for approval |
| PUT | `/api/admin/organizers/:id/approve` | Approve or revoke an organizer |
| GET | `/api/admin/events` | List all events (filter by `status`) |
| PUT | `/api/admin/events/:id/status` | Approve or reject an event |
| DELETE | `/api/admin/events/:id` | Delete any event |
| GET | `/api/admin/analytics` | Platform statistics |

**`PUT /api/admin/organizers/:id/approve`**

Request:
```json
{ "isApproved": true }
```
Response `200`:
```json
{
  "success": true,
  "message": "Organizer approved",
  "data": { "organizerId": "665f2d4e8a7b6c0013de45fa", "isApproved": true }
}
```

**`PUT /api/admin/events/:id/status`**

Request:
```json
{ "status": "rejected", "adminNote": "Please add a proper venue" }
```
Response `200`:
```json
{
  "success": true,
  "message": "Event rejected",
  "data": { "eventId": "6662ef56a7b8c9003b4c5d6e", "status": "rejected" }
}
```

**`GET /api/admin/analytics`**

Response `200`:
```json
{
  "success": true,
  "message": "Analytics fetched",
  "data": {
    "totalUsers": 120,
    "totalStudents": 110,
    "totalOrganizers": 8,
    "totalEvents": 25,
    "eventsByStatus": { "pending": 3, "approved": 20, "rejected": 2 },
    "upcomingEvents": 14,
    "totalRegistrations": 640
  }
}
```

---

### ❗ Standard Error Response

```json
{ "success": false, "message": "Not authorized to access this route" }
```

| Code | Meaning |
|---|---|
| 400 | Bad request / validation error / business rule (full event, duplicate) |
| 401 | Unauthorized (missing or invalid token) |
| 403 | Forbidden (wrong role, or organizer not yet approved) |
| 404 | Resource not found |
| 500 | Internal server error |

---

## 👤 Developer

Solo project, designed and built end to end by Disha:
- Backend: REST APIs, JWT authentication, role-based access, MongoDB models, atomic seat reservation
- Frontend: React UI for Student, Organizer and Admin roles
- Workflows: organizer approval and event moderation

## 🔮 Future Scope
- Email / WhatsApp reminders before events
- QR-code check-in
- Waitlist when an event is full
- Event images and certificates

## 📸 Screenshots

### Home
Landing page with the next upcoming events shown as tickets.

![Home page](screenshots/home.png)

### Browse events (Student / Guest)
Search, category filter and seat meters on every event ticket.

![Browse events](screenshots/events.png)

### Event detail and seat reservation (Student)
Registered state with a cancel option. Seats are reserved atomically, so an event can never be overbooked.

![Event detail](screenshots/event-detail.png)

### My registrations (Student)

![My registrations](screenshots/my-registrations.png)

### Organizer dashboard
Live stats and full control over the organizer's own events.

![Organizer dashboard](screenshots/organizer-dashboard.png)

### Attendance marking (Organizer)
Before: the student is registered. After: the organizer marks them as attended (with an Undo option).

![Attendees before](screenshots/attendees-before.png)
![Attendees after](screenshots/attendees-after.png)

### Event moderation (Admin)
New events stay pending until an admin approves or rejects them.

![Admin moderation](screenshots/admin-moderation.png)

---

## 📄 License
MIT

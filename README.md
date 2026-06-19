# CRUDPro — Advanced CRUD Management System

A full-stack management system built with the **PERN stack** (PostgreSQL, Express, React, Node.js), featuring a dashboard, analytics, search/filter, and complete CRUD operations.

---

## 📁 Folder Structure

```
crud-app/
├── frontend/               # React.js frontend
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── Layout.js         # App shell: sidebar + topbar
│       │   ├── RecordModal.js    # Create / Edit form modal
│       │   └── DeleteConfirm.js  # Delete confirmation dialog
│       ├── context/
│       │   └── AppContext.js     # Global state (records, analytics, filters)
│       ├── pages/
│       │   ├── Dashboard.js      # Summary cards + recent records
│       │   ├── Records.js        # Full CRUD table with search/filter
│       │   └── Analytics.js      # Charts: trend, status, category, priority
│       ├── utils/
│       │   └── api.js            # Axios instance + API functions
│       ├── App.js
│       ├── index.js
│       └── styles.css
│
├── backend/                # Node.js + Express API
│   ├── config/
│   │   └── database.js           # PostgreSQL pool
│   ├── middleware/
│   │   └── validation.js         # express-validator middleware
│   ├── routes/
│   │   ├── records.js            # CRUD endpoints
│   │   └── dashboard.js          # Analytics + categories
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── database/
    └── schema.sql               # Tables + seed data
```

---

## 🚀 Project Setup Steps

### 1. Database Setup (PostgreSQL)

```bash
# Create database
psql -U postgres
CREATE DATABASE crud_management;
\q

# Run schema
psql -U postgres -d crud_management -f database/schema.sql
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials

npm install
npm run dev       # development (nodemon)
# or
npm start         # production
```

Backend runs on: `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on: `http://localhost:3000`

> The React app proxies `/api` calls to `http://localhost:5000` via `"proxy"` in package.json.

---

## 🔌 API Documentation

### Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/records` | Get all records (with search/filter/pagination) | — |
| GET | `/records/:id` | Get single record | — |
| POST | `/records` | Create new record | — |
| PUT | `/records/:id` | Update record | — |
| DELETE | `/records/:id` | Delete record | — |
| GET | `/dashboard/analytics` | Full analytics data | — |
| GET | `/dashboard/categories` | All categories | — |

### Query Parameters for `GET /records`

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Search by name or ID |
| `status` | string | Filter: `active`, `completed`, `pending` |
| `category_id` | integer | Filter by category |
| `priority` | string | Filter: `low`, `medium`, `high` |
| `page` | integer | Page number (default: 1) |
| `limit` | integer | Records per page (default: 20) |

### POST/PUT `/records` Body

```json
{
  "name": "Task name",           // required, max 150 chars
  "description": "Details",     // optional
  "status": "pending",          // active | completed | pending
  "category_id": 1,             // optional integer
  "priority": "medium",         // low | medium | high
  "assigned_to": "Alice",       // optional
  "due_date": "2025-03-01"      // optional ISO date
}
```

### Analytics Response (`GET /dashboard/analytics`)

```json
{
  "success": true,
  "data": {
    "summary": { "total": 15, "active": 5, "completed": 6, "pending": 4 },
    "by_category": [{ "category": "Development", "color": "#6366f1", "count": 4 }],
    "by_status": [{ "status": "active", "count": 5 }],
    "monthly_trend": [{ "month": "Jan 2025", "count": 8 }],
    "by_priority": [{ "priority": "high", "count": 6 }]
  }
}
```

---

## 🗄️ Database Design

### Tables

**categories**
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| name | VARCHAR(100) | UNIQUE |
| description | TEXT | |
| color | VARCHAR(7) | Hex color |
| created_at | TIMESTAMP | |

**records**
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| name | VARCHAR(150) | NOT NULL |
| description | TEXT | |
| status | VARCHAR(20) | active/completed/pending |
| category_id | INTEGER FK | → categories.id |
| priority | VARCHAR(10) | low/medium/high |
| assigned_to | VARCHAR(100) | |
| due_date | DATE | |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | auto-updated via trigger |

**analytics** *(optional snapshot caching)*
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| snapshot_date | DATE | |
| total_records | INTEGER | |
| active_records | INTEGER | |
| completed_records | INTEGER | |
| pending_records | INTEGER | |

---

## ✅ Features Implemented

- **Q1 Dashboard** — Total / Active / Completed / Pending stat cards
- **Q2 Create** — Modal form with full validation
- **Q3 Read** — Paginated data table with all record fields
- **Q4 Update** — Edit modal pre-filled with existing data
- **Q5 Delete** — Confirmation dialog before deletion
- **Q6 Search & Filter** — Search by name/ID, filter by status/category/priority
- **Q7 Analytics** — Bar chart (monthly trend), Pie (status), Pie (category), Bar (priority)
- **Q8 Responsive** — Collapsible sidebar, responsive grid, mobile-first CSS

---

## 🔒 Security

- Input validation via `express-validator` on all POST/PUT routes
- SQL injection prevention via parameterized queries (`pg` library)
- Rate limiting (100 req/15min) via `express-rate-limit`
- Security headers via `helmet`
- CORS restricted to frontend origin

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Recharts, Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Validation | express-validator |
| Security | helmet, cors, express-rate-limit |

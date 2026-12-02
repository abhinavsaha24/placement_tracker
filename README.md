# PlacementHub — Campus Placement & Eligibility Tracker

A full-stack campus placement management portal built with **FastAPI**, **SQLAlchemy**, **React 19**, **Tailwind CSS v4**, and **Vite**, configured for **Vercel Serverless** deployment.

## Features

### Student Portal
- **ID-based Registration & Login** with JWT authentication and college email support.
- **Automated Eligibility Engine**: Every company drive is evaluated against your CGPA, active backlogs, branch, and graduation year, with clear reasons shown if ineligible.
- **Profile Management**: Update CGPA, backlogs, branch, batch, and resume link anytime (`PATCH /me`) with instant eligibility recalculation.
- **Application Pipeline Tracking**: Search and filter drives (All, Eligible Only, Applied) and track stages (`Applied`, `Shortlisted`, `Interview`, `Selected`, `Rejected`).

### Placement Admin Portal
- **Drive Management**: Publish new company drives with eligibility rules, close/reopen drives (`PATCH /drives/{id}`), or delete drives.
- **Applicant Review**: Searchable, status-filterable table with student academics, clickable resume links, and inline stage updates.
- **KPI Overview**: Live counts of total drives, active drives, applications, and selected students.

## Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Lucide React
- **Backend**: FastAPI, SQLAlchemy 2, Pydantic v2, Passlib (`bcrypt`), `python-jose`
- **Database**: PostgreSQL (Neon / Supabase / Vercel Postgres) in production; SQLite fallback for local development
- **Deployment**: Vercel Serverless (`@vercel/python` + static Vite build)

## Project Structure

```text
placement_tracker-main/
├── api/
│   └── index.py              # Vercel Python serverless entrypoint
├── backend/
│   ├── auth.py               # JWT & password hashing utilities
│   ├── database.py           # SQLAlchemy engine (Postgres + serverless NullPool / SQLite fallback)
│   ├── main.py               # FastAPI app, routes, and /api prefix middleware
│   ├── models.py             # User, CompanyDrive, Application models
│   ├── schemas.py            # Pydantic request/response schemas
│   ├── requirements.txt      # Python dependencies
│   ├── vercel.json           # Standalone backend Vercel config (optional)
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/       # Modular UI components
│   │   ├── api.js            # Fetch wrapper with /api default in production
│   │   ├── App.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json           # Standalone frontend Vercel config (optional)
│   └── .env.example
├── requirements.txt          # Root Python deps for Vercel
└── vercel.json               # Unified Vercel deployment config
```

## Local Development

### 1. Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate | macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`.

> **Default Admin Account**: `ADMIN001` / `admin123` (override via `ADMIN_ID` and `ADMIN_PASSWORD` environment variables).

## Vercel Serverless Deployment

This repository is configured for **single-project Vercel deployment** out of the box via the root `vercel.json`:
- `/api/*` routes to `api/index.py` (FastAPI serverless function).
- All other routes serve the Vite production build (`frontend/dist`).

### Steps
1. Import the repository in [Vercel](https://vercel.com/new).
2. Keep the **Root Directory** as `.`.
3. Add the following **Environment Variables** in Vercel Project Settings:
   - `DATABASE_URL` — PostgreSQL connection string (e.g. Neon) for persistent data across serverless invocations.
   - `JWT_SECRET` — A long, random secret string for signing JWTs.
   - `ADMIN_ID` *(optional)* — Defaults to `ADMIN001`.
   - `ADMIN_PASSWORD` *(optional)* — Defaults to `admin123`.
4. Deploy.

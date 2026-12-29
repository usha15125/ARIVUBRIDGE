# ARIVUBRIDGE

**Team:** Epistara  
**Hackathon:** GHCI 27  
**Problem Statement:** PS2 – Accessible Learning

## Overview

**ARIVUBRIDGE** is a multilingual (English, Tamil, Hindi), GenAI-powered personalised learning platform designed to make learning more accessible. It identifies students' possible learning difficulties using an explainable **Learning Gap Fingerprint (LGF)** and provides personalised learning assistance grounded in real assessment evidence and prerequisite relationships.

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React
- **Backend:** Python 3.13, FastAPI, SQLAlchemy 2.x, Alembic, psycopg 3
- **Database:** PostgreSQL (Supabase) with `pgvector`
- **Authentication:** Supabase Auth (JWT / JWKS asymmetric verification + FastAPI RBAC)
- **AI / GenAI:** Google Gemini API (backend-only via `x-goog-api-key` header)

## Project Structure

```text
ARIVUBRIDGE/
├── frontend/      # React + TypeScript + Tailwind CSS web application
├── backend/       # Python + FastAPI backend service & Alembic migrations (0001–0005)
├── database/      # Database notes and vector setup directory
├── docs/          # Architecture notes and documentation directory
├── assets/        # Images, icons, and static media resources
├── .env.example   # Template for required environment variables (placeholders only)
├── .gitignore     # Files and folders excluded from Git version control
└── README.md      # Project overview and documentation
```

## Implemented Modules (Phases 1–30)

- **Authentication & RBAC:** Student signup/login, idempotent provisioning, email-verified password recovery, backend-only faculty provisioning CLI, JWT/JWKS verification, strict student/faculty isolation.
- **Student Workspace (all 10 live PostgreSQL-backed sections):**
  - Dashboard Overview (`/dashboard`)
  - My Learning Workspace (`/dashboard/learning`)
  - Diagnostic Assessment Engine (`/dashboard/assessment`)
  - Learning Gap Fingerprint (`/dashboard/lgf`)
  - Prerequisite Knowledge Graph (`/dashboard/knowledge-graph`)
  - AI Faculty Mentor with Gemini + profile/LGF/KG grounding & safe Markdown (`/dashboard/mentor`)
  - AI Academic Monitor & Learning Goals (`/dashboard/academic-monitor`)
  - Learning Analytics (`/dashboard/learning-analytics`)
  - Student Profile & Onboarding (`/dashboard/profile`, `/onboarding`)
  - Settings & Account Preferences (`/dashboard/settings`)
- **Faculty Workspace:**
  - Persistent Faculty Intelligence Dashboard (`/faculty/dashboard`)
  - Faculty Class & Student Enrollment Management (`/faculty/classes`)
  - Private Faculty Intervention Notes & Longitudinal Cohort Analytics (inside `/faculty/dashboard`)
  - Aggregate Demo Analytics Preview (`/faculty/analytics` — clearly labelled fictional cohort preview)

## Local Development

```powershell
# Backend
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload

# Frontend (separate terminal)
npm --prefix frontend run dev
```

## Environment Variables

Copy `.env.example` to `backend/.env` and configure `frontend/.env.local` with your public Supabase settings only. Never commit real API keys, passwords, service-role keys, or `.env` files to Git.

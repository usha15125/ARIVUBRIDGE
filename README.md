# ARIVUBRIDGE – Beyond Answers: An AI That Understands Every Learner.

**Team:** Epistara  
**Hackathon:** GHCI 27 (Round 2)  
**Problem Statement:** PS2 – Accessible Learning  
**Supported Languages:** English (`en`) · தமிழ் / Tamil (`ta`) · हिन्दी / Hindi (`hi`)

---

## 1. Overview & Problem Being Solved

College students frequently struggle with advanced subjects not because they lack effort, but because an earlier **prerequisite concept** was never fully understood—or because explanations are only available in English. Traditional learning tools give answers or total scores without explaining *why* a student is stuck or *what to learn next*.

**ARIVUBRIDGE** is a multilingual, GenAI-powered personalised learning platform built to address this gap. It evaluates student understanding at the **concept level**, builds an explainable **Learning Gap Fingerprint (LGF)** from real assessment evidence, traces difficulties back to prerequisite concepts using a **Prerequisite Knowledge Graph**, and delivers grounded, multilingual guidance through a backend-secured **AI Faculty Mentor** powered by Google Gemini.

> **Responsible AI Principle:** ARIVUBRIDGE never fabricates assessment scores, progress percentages, learning gaps, or fake AI answers. Concepts without submitted evidence are explicitly labelled **Not Assessed**—never treated as a weakness—and unconfigured AI services fail honestly rather than displaying simulated replies.

---

## 2. Core Innovation: Learning Gap Fingerprint (LGF)

The **Learning Gap Fingerprint (LGF)** transforms submitted diagnostic assessment evidence into a persistent, concept-level learning profile stored in PostgreSQL (`lgf_concept_snapshots`):

- **Four transparent statuses:**
  - `strong_evidence` — consistent correct responses with sufficient evidence
  - `developing` — mixed or emerging understanding
  - `needs_more_practice` — repeated difficulty across sufficient submitted attempts
  - `not_assessed` — no assessment evidence yet (explicitly distinct from difficulty)
- **Evidence confidence & safety:** A single incorrect attempt does **not** automatically label a concept as a learning gap. Confidence scales transparently with actual submitted attempts (`none`, `low`, `moderate`, `higher`).
- **Prerequisite awareness:** Every LGF concept maps onto the curated Prerequisite Knowledge Graph so students and faculty can see whether difficulty in an advanced concept may stem from a foundational concept.
- **Snapshot history:** Re-running LGF generation appends new snapshots only when fresh assessment evidence exists, preserving historical progress without duplicating unchanged records.

---

## 3. How ARIVUBRIDGE Works (In Simple English)

1. **Sign up & set preferences:** A student registers with email verification, completes academic onboarding, and selects their preferred language (English, Tamil, or Hindi), explanation style, and learning pace.
2. **Take a diagnostic check:** The student chooses a subject (**Statistics**, **Computer Science**, or **Data Science**) and topics, then completes concept-level multiple-choice questions. Answer keys are never sent to the browser before submission.
3. **Generate the LGF:** After the backend scores the session and saves `assessment_evidence_records`, it automatically generates concept-level LGF snapshots showing where understanding is strong, developing, or needs more practice.
4. **Trace prerequisites:** The **Knowledge Graph** connects concepts with directed prerequisite edges and builds a step-by-step learning pathway putting foundational concepts first.
5. **Learn with the AI Faculty Mentor:** Inside a persistent chat workspace, Google Gemini explains concepts, simplifies topics, clarifies learning gaps, or runs hint-first practice—grounded strictly in the student's saved non-PII learning profile, real LGF evidence, and prerequisite graph, in the chosen language.
6. **Track progress & empower faculty:** Students monitor real trends and manage learning goals in **Academic Monitor** and **Learning Analytics**. Authorized faculty manage classes, enroll existing students by email, view class-level concept evidence, track longitudinal cohort trends, and record private intervention notes.

---

## 4. Implemented Features

### Student Features (All 10 Dashboard Sections Live on PostgreSQL)

| Route | Module | Key Capabilities |
| --- | --- | --- |
| `/` | Welcome & Entry | Multilingual landing page with visible **Login** and **Get Started / Register** actions (shared Login for students and faculty) |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Authentication & Recovery | Supabase Auth signup/login, idempotent student provisioning, PKCE/event email-verified password recovery |
| `/onboarding` | Student Onboarding | Academic profile setup with server-computed completion tracking |
| `/dashboard` | Live Dashboard Overview | Real KPI cards, subject evidence coverage, observed accuracy (`Not assessed yet` when unassessed), LGF summary counts, recent recorded activity |
| `/dashboard/learning` | My Learning Workspace | Real PostgreSQL Subject → Topic → Concept catalog overlaid with assessed vs. `Not Assessed` status, prerequisite list, evidence-based suggestions, filters, and search |
| `/dashboard/assessment` (`/dashboard/assessment/:subjectId`) | Diagnostic Assessment Engine | 3 subjects, 15 topics, 15 seeded multilingual questions; server-side scoring, post-submission explanations only, persistent session history |
| `/dashboard/lgf` | Learning Gap Fingerprint | Concept-level status, confidence, provisional gaps, prerequisite insights, snapshot history, and manual refresh |
| `/dashboard/knowledge-graph` | Prerequisite Knowledge Graph | Interactive DAG overlaid with real LGF statuses, cycle detection, and personalized prerequisite-first learning pathways |
| `/dashboard/mentor` | AI Faculty Mentor | Backend-only Google Gemini (`gemini-3.5-flash-lite`) with 6 modes (`explain_concept`, `explain_gap`, `practice_with_me`, `simplify_topic`, `step_by_step`, `clarify_doubt`), hint-first practice, per-reply grounding badges, profile-personalised tone, XSS-safe Markdown rendering, persistent conversation sidebar |
| `/dashboard/academic-monitor` | AI Academic Monitor | Submitted assessment trends, concept progress, prerequisite-based recommendations, timeline, and persistent Learning Goals CRUD |
| `/dashboard/learning-analytics` | Student Learning Analytics | Real overall/subject accuracy, LGF distribution, chronological score trends, rule-based insights (never equates missing data with `0%`) |
| `/dashboard/profile` & `/dashboard/settings` | Profile & Account Preferences | Read-only verified account info, editable academic profile, preferred language (`en`/`ta`/`hi`), explanation style, pace, accessibility flags, `/forgot-password` link, and secure sign-out |

> **Unauthenticated Visitors:** Opening student preview routes without signing in shows clearly labelled preview/demo notices without calling private student APIs.

### Faculty Features

| Route | Module | Key Capabilities |
| --- | --- | --- |
| `/faculty/dashboard` | Persistent Faculty Intelligence Dashboard | Owned-class overview KPIs, subject-wise evidence, rule-based support insights, concept evidence matrix, enrolled student roster, and authorized student summary drawer |
| `/faculty/dashboard` *(embedded)* | Longitudinal Cohort Analytics | Real UTC submission-date accuracy line + assessment activity bar chart and concept evidence deltas (shown only when `>= 2` distinct dates exist; honest **Insufficient Historical Data** state otherwise) |
| `/faculty/dashboard` *(embedded)* | Private Faculty Intervention Notes | Create, view, edit, mark follow-up complete, and reopen class-wide or enrolled-student-specific notes stored in PostgreSQL; hidden from students and other faculty |
| `/faculty/classes` | Class & Enrollment Management | Create classes mapped to real subjects/academic year/semester, enroll existing verified student accounts by email, prevent duplicate enrollments, safely remove enrollments |
| `/faculty/analytics` | Aggregate Cohort Analytics Preview | Clearly labelled **fictional demonstration cohort** preview with filters and CSV export (kept distinct from live PostgreSQL data on `/faculty/dashboard`) |

> **Faculty Provisioning:** Public registration **never** creates faculty accounts. Authorized faculty accounts are provisioned strictly via the offline backend CLI (`app.scripts.provision_faculty`).

---

## 5. Multilingual Support (English, Tamil, Hindi)

- **UI Localization:** Dedicated translation modules in `frontend/src/i18n/` cover authentication, password recovery, dashboard, My Learning, assessments, LGF, Knowledge Graph, AI Mentor, Academic Monitor, Learning Analytics, Profile, Settings, Faculty Dashboard, Class Management, Intervention Notes, and Cohort Trends across **English (`en`)**, **தமிழ் (`ta`)**, and **हिन्दी (`hi`)**.
- **Database Curriculum:** Subjects, topics, concepts, questions, options, and explanations are stored as multilingual JSON maps (`en`, `ta`, `hi`).
- **AI Mentor Language Fidelity:** System instructions and transient turn-level reminders enforce natural **Tamil** (தமிழ் script) or **Hindi** (Devanagari script) explanations while keeping standard technical terms (e.g., *Mean*, *Median*, *Variance*, *Outlier*, *Regression*) in English where appropriate.
- **Persistence:** A student's `preferred_language` is persisted in PostgreSQL (`users.preferred_language`) and restored on login and page refresh.

---

## 6. Technology Stack & Architecture

### Stack (Verified from Project Manifests)

- **Frontend (`frontend/package.json`):** React `^19.3.1`, TypeScript `~7.1.2`, Vite `^8.4.5`, Tailwind CSS `^4.3.5` (`@tailwindcss/vite`), React Router `^7.18.8`, Lucide React `^1.96.0`, `@supabase/supabase-js` `^2.121.0`, `oxlint` `^1.98.0`, `vitest` `^5.1.2`, Testing Library (`@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`), `jsdom`.
- **Backend (`backend/requirements.txt`):** Python `3.13`, FastAPI (`0.115.x`), Uvicorn, Pydantic v2, Pydantic Settings, SQLAlchemy `2.0.x`, `psycopg[binary]` v3, Alembic `1.14.x`, `pgvector`, `PyJWT[crypto]`, `httpx`, `pytest`.
- **Database & Auth:** Supabase PostgreSQL (Session Pooler, enforced SSL) with `pgvector` extension enabled; Supabase Auth with asymmetric JWKS verification (`ES256`, `RS256`, `EdDSA`).
- **GenAI Provider:** Google Gemini REST API (`gemini-3.5-flash-lite` default, configurable via `GEMINI_MODEL`) called exclusively from the FastAPI backend.

### High-Level Architecture

```mermaid
flowchart LR
    User["Student / Faculty Browser"] --> FE["React 19 + TypeScript + Vite<br/>(frontend/)"]
    FE -->|"Public Auth (Sign In / Sign Up / Recovery)"| SupaAuth["Supabase Auth<br/>(JWKS Asymmetric Keys)"]
    FE -->|"Bearer JWT (REST API)"| API["FastAPI Backend<br/>(backend/app/api/v1/)"]
    API -->|"Verify JWT Signature & Claims"| SupaAuth
    API -->|"SQLAlchemy 2 + psycopg 3 (SSL)"| DB["Supabase PostgreSQL + pgvector<br/>(18 Tables, Alembic 0001-0005)"]
    API -->|"x-goog-api-key header<br/>(Backend-Only)"| Gemini["Google Gemini API"]
```

### API Routers (`/api/v1`)

| Router File | Tag | Purpose |
| --- | --- | --- |
| `health.py` | Health | Service & live PostgreSQL/SSL/`pgvector`/Alembic health checks |
| `auth.py` | Authentication | `POST /auth/provision-student`, `GET /auth/me`, RBAC check routes |
| `students.py` | Students | `GET`/`PUT /students/me/profile`, completion status |
| `assessments.py` | Assessments | Subjects, topics, public questions (no keys), sessions, submit, history, results |
| `lgf.py` | Learning Gap Fingerprint | LGF profile, concept details, snapshot history, refresh |
| `knowledge_graph.py` | Knowledge Graph | Personalized DAG and prerequisite-first concept pathways |
| `mentor.py` | AI Faculty Mentor | Gemini status, conversation CRUD, grounded message generation |
| `academic_monitor.py` | Academic Monitor | Progress overview, recommendations, timeline, learning goals CRUD |
| `learning_analytics.py` | Learning Analytics | Student-specific accuracy, distributions, trends, rule-based insights |
| `faculty.py` | Faculty Intelligence | Dashboard, subjects, classes CRUD, enrollments, student summaries, cohort trends, private intervention notes |

---

## 7. Project Folder Structure

```text
ARIVUBRIDGE/
├── frontend/
│   ├── src/
│   │   ├── components/         # UI, auth, dashboard, assessment, lgf, knowledge-graph,
│   │   │                       # mentor (incl. MentorMarkdown.tsx), academic-monitor,
│   │   │                       # learning-analytics, faculty, profile
│   │   ├── config/             # Environment config helper (env.ts)
│   │   ├── context/            # AuthContext, LanguageContext
│   │   ├── data/               # Static demo preview data & question bank mirror
│   │   ├── hooks/              # useAuth, useLanguage
│   │   ├── i18n/               # English, Tamil, and Hindi translation modules
│   │   ├── lib/                # Supabase browser client (public key only)
│   │   ├── pages/              # auth/, student/, assessment/, faculty/
│   │   ├── services/           # apiClient.ts, authService.ts, domain mappers/services
│   │   ├── test/               # 15 Vitest test suites
│   │   └── types/              # TypeScript domain & API interfaces
│   ├── .env.example            # Frontend public env variable template
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── alembic/versions/       # Additive migrations 0001 through 0005
│   ├── app/
│   │   ├── api/v1/endpoints/   # 10 FastAPI domain routers
│   │   ├── core/               # config.py, database.py, security.py
│   │   ├── data/               # assessment_question_bank.json (3 subjects, 15 topics/questions)
│   │   ├── models/             # SQLAlchemy 2 ORM models (18 tables)
│   │   ├── schemas/            # Pydantic v2 request/response schemas
│   │   ├── scripts/            # seed_assessment_bank.py, provision_faculty.py
│   │   ├── services/           # Business logic & GeminiAIProvider abstraction
│   │   └── main.py             # FastAPI app factory & CORS/error handling
│   ├── tests/                  # 16 pytest modules (unit, security, API E2E, Supabase integration)
│   ├── .env.example            # Backend env variable template
│   ├── alembic.ini
│   ├── pytest.ini
│   └── requirements.txt
├── database/                   # Reserved directory for database notes/assets
├── docs/                       # Reserved directory for documentation/diagrams
├── assets/                     # Reserved directory for media assets
├── .env.example                # Root reference environment template
├── .gitignore
└── README.md
```

---

## 8. Prerequisites & Local Installation (Windows PowerShell)

### Prerequisites

- **Python 3.13** (verified with `Python 3.13.0`)
- **Node.js & npm** (verified with Node `v26.15.1` and `npm 11.21.3`)
- **Git**
- A **Supabase** project (PostgreSQL with `pgvector` extension + Supabase Auth enabled)
- A **Google Gemini API key** (required only for live AI Faculty Mentor replies; the rest of the app runs without it)

### Step 1 — Clone the Repository

```powershell
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd ARIVUBRIDGE
```

### Step 2 — Set Up the Backend Virtual Environment & Dependencies

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
cd ..
```

### Step 3 — Set Up the Frontend Dependencies

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
cd ..
```

---

## 9. Environment Variables Configuration

Configure local files from the provided templates. **Never commit `.env` or `.env.local`, and never put `DATABASE_URL`, `GEMINI_API_KEY`, or `SUPABASE_SERVICE_ROLE_KEY` in `frontend/.env.local`.**

### Backend (`backend/.env` — copied from `backend/.env.example`)

| Variable | Purpose |
| --- | --- |
| `APP_NAME`, `APP_VERSION`, `ENVIRONMENT`, `API_V1_PREFIX`, `BACKEND_HOST`, `BACKEND_PORT`, `DEBUG`, `LOG_LEVEL` | Application runtime defaults |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins (wildcard `*` disallowed) |
| `DATABASE_URL` | Supabase PostgreSQL Session Pooler URI (`port 5432`, `?sslmode=require`; URL-encode special characters in password) |
| `DATABASE_SSL_MODE`, `DATABASE_CONNECT_TIMEOUT`, `DATABASE_POOL_SIZE`, `DATABASE_MAX_OVERFLOW`, `DATABASE_POOL_TIMEOUT`, `DATABASE_POOL_RECYCLE`, `DATABASE_ECHO` | SQLAlchemy engine & SSL settings |
| `PGVECTOR_DIMENSIONS` | Reserved vector dimension count (default `768`) |
| `SUPABASE_URL` | Base Supabase project URL (`https://<project-ref>.supabase.co`) |
| `SUPABASE_JWT_AUDIENCE`, `SUPABASE_JWT_ALGORITHMS`, `SUPABASE_JWKS_CACHE_TTL_SECONDS`, `SUPABASE_JWKS_TIMEOUT_SECONDS` | Asymmetric JWKS JWT verification settings (`ES256,RS256,EdDSA`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional, **backend-only** secret used strictly by `provision_faculty --mode create` (leave empty if using `--mode link`) |
| `GEMINI_API_KEY` | Google Gemini API key (backend-only; leave empty to run with explicit "AI Provider Not Configured" banner) |
| `GEMINI_MODEL`, `GEMINI_TIMEOUT_SECONDS`, `GEMINI_MAX_OUTPUT_TOKENS` | Gemini model and generation settings (default `gemini-3.5-flash-lite`, `20.0s`, `2048` tokens) |

### Frontend (`frontend/.env.local` — copied from `frontend/.env.example`)

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Public Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public/publishable Supabase client key only (never a service-role/secret key) |
| `VITE_API_BASE_URL` | FastAPI backend URL (default `http://127.0.0.1:8000`) |

> Note: A root `.env.example` is also included as a quick-reference template. Runtime configuration reads `backend/.env` and `frontend/.env.local`.

---

## 10. Database & Supabase Setup

1. **Enable `pgvector`** in your Supabase project (`Database → Extensions → vector`).
2. **Configure Supabase Auth** (email sign-up + confirmation enabled; add `http://localhost:5173/reset-password` to allowed Redirect URLs for password recovery).
3. **Apply Alembic migrations** (from `backend/`):

```powershell
cd backend
.\.venv\Scripts\alembic.exe upgrade head
```

Applied migration chain (all 18 application tables, all constraint/index names within PostgreSQL's 63-character limit):
- `0001_initial_arivubridge_schema` — users, profiles, classes, enrollments, curriculum, assessments, LGF, mentor, `knowledge_embeddings`, monitoring, intervention notes
- `0002_assessment_session_lifecycle` — persistent assessment session lifecycle columns/indexes
- `0003_lgf_snapshot_history` — LGF snapshot history fields & indexes
- `0004_faculty_class_metadata` — `subject_id`, `academic_year`, `semester` on `faculty_classes`
- `0005_fac_note_student_link` — optional nullable `student_id` FK on `faculty_intervention_notes`

4. **Seed the 15-question multilingual assessment bank** (insert-only, idempotent — never overwrites existing records):

```powershell
.\.venv\Scripts\python.exe -m app.scripts.seed_assessment_bank
```

5. **Provision an authorized faculty account** (optional, backend-only CLI):

```powershell
# Mode 1: Create in Supabase Auth + DB (requires SUPABASE_SERVICE_ROLE_KEY in backend/.env)
.\.venv\Scripts\python.exe -m app.scripts.provision_faculty --mode create `
  --email <FACULTY_EMAIL> --full-name "<FACULTY_NAME>" --institution "<INSTITUTION>"

# Mode 2: Link an existing Supabase Auth user UUID (no service-role key required)
.\.venv\Scripts\python.exe -m app.scripts.provision_faculty --mode link `
  --user-id <SUPABASE_AUTH_UUID> --email <FACULTY_EMAIL> `
  --full-name "<FACULTY_NAME>" --institution "<INSTITUTION>"
```

*(In `--mode create`, the password is entered securely via a hidden prompt—never passed as a CLI flag.)*

---

## 11. Running Locally (Windows PowerShell)

### Start Backend (`http://127.0.0.1:8000`)

```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
```

Interactive OpenAPI docs are available at `http://127.0.0.1:8000/docs`. Health check: `http://127.0.0.1:8000/api/v1/health/database`.

### Start Frontend (`http://localhost:5173`)

In a second terminal:

```powershell
npm --prefix frontend run dev
```

*(Note: Keep only one `vite` dev server running for this project to avoid Vite 8's `command-lock` message on port `5173`.)*

---

## 12. Testing & Verification Results

### Automated Checks (Verified)

| Check | Command | Result |
| --- | --- | --- |
| Backend offline suite (unit + security + API E2E journeys) | `backend\.venv\Scripts\python.exe -m pytest backend/tests -m "not integration" -v` | **86 passed, 0 failed** (6 integration tests deselected; 1 Starlette/AnyIO deprecation warning) |
| Live Supabase integration tests (read-only) | `backend\.venv\Scripts\python.exe -m pytest backend/tests -m integration -v` | **6 passed, 0 failed** (TLS/SSL, `pgvector`, migration `0005_fac_note_student_link`, 18 tables, DB health endpoint, JWKS reachability, `401` unauthenticated checks) |
| Frontend lint | `npm --prefix frontend run lint` (`oxlint`) | **0 errors, 0 warnings** (177 files) |
| Frontend unit & component tests | `npm --prefix frontend test` (`vitest run`) | **15/15 test files passed, 78/78 tests passed** |
| Frontend production build | `npm --prefix frontend run build` (`tsc -b && vite build`) | **Passed** (existing informational notice that `index-*.js` is ~579 kB raw / ~165 kB gzip) |

> **What `test_e2e_journeys.py` covers:** Executes real FastAPI routers and services offline against in-memory SQLite (with mocked JWT verification and a deterministic AI stub) covering student provisioning → profile/language → assessment (no answer leak) → automatic LGF snapshot → Knowledge Graph pathway → Academic Monitor goal CRUD → Learning Analytics → AI Mentor grounding (zero PII leak) → faculty class creation → enrollment → dashboard → insufficient-data cohort trends → private intervention notes CRUD → cross-student & cross-faculty `403`/`404` isolation.

### Automated Browser E2E vs. Manual Browser Testing

- **Automated headless browser E2E (Playwright / Cypress):** **Not installed** in this repository and **not** run automatically.
- **Manual browser verification completed by the team:** Student registration/email verification, login, provisioning, onboarding, live student dashboard, diagnostic assessments, LGF snapshot refresh, Knowledge Graph pathway, live Gemini AI Mentor (English/Tamil/Hindi, Markdown, grounding badges, persistence), Academic Monitor, Learning Analytics, faculty login, faculty dashboard, class creation/enrollment, intervention notes persistence/reopening, and home page Login/Register buttons.

---

## 13. Security & Privacy Measures

- **Asymmetric JWT Verification:** FastAPI validates Supabase-issued Bearer tokens using JWKS (`ES256`, `RS256`, `EdDSA` only). Legacy `HS256` and `none` algorithms are explicitly rejected.
- **Strict RBAC & Ownership Isolation:** Public registration always assigns `role='student'` and ignores client/metadata roles. Every student query is scoped to verified JWT `student.id`; students receive `403` on faculty APIs and `404` on other students' records. Faculty access is strictly scoped to owned classes (`404` on unauthorized classes/notes).
- **Secrets Isolation:** `GEMINI_API_KEY`, `DATABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` live exclusively in `backend/.env` (excluded via `.gitignore`). Gemini receives the key via the `x-goog-api-key` HTTP header—never in URLs or logs—and keys are redacted from upstream error logs.
- **Responsible AI & Prompt Safety:** Untrusted inputs are wrapped in XML-style delimiters with closing-tag stripping. Student email, UUID, password hash, and institution identifiers are **never** sent to Gemini.
- **XSS Prevention:** AI Mentor Markdown renders via pure React JSX (`MentorMarkdown.tsx`) with zero `dangerouslySetInnerHTML`.
- **Database Safety:** Enforced PostgreSQL SSL, Pydantic `extra="forbid"` request validation, no answer-key exposure prior to submission, and insert-only idempotent seeding.
- **Repository Hygiene:** All `.env`, `.env.local`, `.venv`, `node_modules`, `dist`, and cache directories are gitignored; zero `.env` files exist in Git history.

---

## 14. Current Limitations & Future Enhancements

### Current Limitations

- **Vector RAG ingestion not populated yet:** The `pgvector` extension and `knowledge_embeddings` table exist in Supabase, but automated embedding generation and vector similarity retrieval are not yet implemented; grounding currently uses structured PostgreSQL curriculum, real assessment evidence, LGF snapshots, and `StudentProfile`.
- **No automated browser E2E suite:** Playwright/Cypress are not yet configured for automated end-to-end browser tests.
- **Faculty Aggregate Analytics route (`/faculty/analytics`):** Remains a clearly labelled fictional cohort demonstration preview; live cohort analytics and private intervention notes are implemented on `/faculty/dashboard`.
- **Longitudinal trend dates:** Grouped by UTC submission dates (`YYYY-MM-DD`), so late-night/early-morning IST submissions may fall on adjacent UTC dates.
- **UI polish items:**
  - Private faculty intervention notes support class, subject, optional student, type, text, and completion status, without an optional `concept_id` dropdown yet.
  - `subjects_of_interest` is edited on **My Profile** (`/dashboard/profile`) rather than **Settings** (`/dashboard/settings`).
  - Accessibility preference flags are persisted in PostgreSQL, while global CSS high-contrast/reduced-motion overrides are not yet wired into the root layout.
  - Password updates use email-verified `/forgot-password` recovery links rather than an inline form; email is read-only.
  - Vite emits an informational warning that the main `index-*.js` chunk exceeds 500 kB raw.
- **License:** No `LICENSE` file has been added to the repository yet.

### Planned Future Enhancements

- Populate `knowledge_embeddings` with verified multilingual curriculum chunks for hybrid `pgvector` RAG retrieval in the AI Faculty Mentor.
- Wire live PostgreSQL cohort aggregates into `/faculty/analytics` (replacing the demo cohort preview).
- Add Playwright end-to-end browser tests in CI covering critical student and faculty flows across English, Tamil, and Hindi.
- Add URL query deep-linking from **My Learning** concept cards directly into the corresponding concept inside Knowledge Graph, LGF, and AI Mentor.
- Apply global CSS accessibility theme overrides from persisted `accessibility_preferences`.

---

## 15. Project & Repository Information

- **Project:** ARIVUBRIDGE – Beyond Answers: An AI That Understands Every Learner.
- **Team:** Epistara
- **Event:** GHCI 27 Hackathon · Round 2
- **Problem Statement:** PS2 – Accessible Learning
- **Repository:** Local Git repository initialized on branch `main` (add your public GitHub remote URL here when published).

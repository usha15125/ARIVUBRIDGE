# ARIVUBRIDGE Backend

FastAPI backend for **ARIVUBRIDGE — Beyond Answers: An AI That Understands Every Learner** (Team Epistara, GHCI 2027, PS2 – Accessible Learning).

Includes:
- **Phase 12:** Modular FastAPI foundation, Pydantic Settings, CORS, logging, and health endpoints.
- **Phase 13:** SQLAlchemy 2.x + `psycopg` 3 PostgreSQL integration with enforced SSL, `pgvector` schema support (no fake embeddings), Alembic migrations, and `GET /api/v1/health/database`.
- **Phase 14:** Supabase Auth JWT verification via asymmetric JWKS signing keys (`ES256`, `RS256`, `EdDSA`) and RBAC dependencies (`get_current_user`, `require_student`, `require_faculty`).
- **Phase 16:** Secure, idempotent student provisioning endpoint (`POST /api/v1/auth/provision-student`) with strict least-privilege role enforcement and minimal initial `student_profiles` creation.

## Setup (Windows PowerShell)

Run these commands inside the `backend` folder:

1. Create a virtual environment:
   ```powershell
   python -m venv .venv
   ```
2. Activate the virtual environment:
   ```powershell
   .\.venv\Scripts\Activate.ps1
   ```
3. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
4. Configure local environment variables (never commit `.env`):
   ```powershell
   Copy-Item .env.example .env
   ```
   Update `DATABASE_URL` in `backend/.env` with your **Supabase Session Pooler** connection string (`port 5432`, `?sslmode=require`):
   ```text
   DATABASE_URL=postgresql+psycopg://postgres.PROJECT_REF:URL_ENCODED_PASSWORD@REGION.pooler.supabase.com:5432/postgres?sslmode=require
   ```
   *(If your password has special characters like `@`, `#`, `/`, or `:`, URL-encode them first.)*

## Running the Server

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Available endpoints:
- `GET /` — API welcome metadata
- `GET /health` — Top-level service health check
- `GET /api/v1/health` — Versioned service health check
- `GET /api/v1/health/database` — Read-only PostgreSQL, SSL, `pgvector`, and Alembic revision check
- `GET /api/v1/auth/me` — Authenticated user profile (requires valid Supabase Auth Bearer JWT)
- `POST /api/v1/auth/provision-student` — Idempotently provisions a `student` account in `public.users` + minimal `student_profiles` using verified JWT UUID and email (rejects `role` overrides)
- `GET /api/v1/auth/student-check` — Student-only RBAC verification endpoint
- `GET /api/v1/auth/faculty-check` — Faculty-only RBAC verification endpoint
- `GET /docs` — Swagger UI interactive docs
- `GET /redoc` — ReDoc API documentation

## Supabase Auth & RBAC Setup (Phase 14)

ARIVUBRIDGE uses **Supabase Auth** as its identity provider. FastAPI verifies Supabase-issued access tokens using asymmetric **JWKS signing keys** (no legacy shared JWT secret hardcoded, and no passwords stored in application tables).

1. In the **Supabase Dashboard** → **Project Settings** → **API** (or **JWT Keys**), copy your **Project URL** (`https://<project-ref>.supabase.co`) and confirm asymmetric signing keys (e.g. `ES256` / `RS256`) are enabled.
2. Add the following to `backend/.env` (never commit `.env`):
   ```text
   SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   SUPABASE_JWT_AUDIENCE=authenticated
   SUPABASE_JWT_ALGORITHMS=ES256,RS256,EdDSA
   ```
   Issuer (`<SUPABASE_URL>/auth/v1`) and JWKS URL (`<SUPABASE_URL>/auth/v1/.well-known/jwks.json`) are derived automatically.
3. Never expose Supabase **service-role keys** in frontend code.
4. Application roles (`student`, `faculty`) are read exclusively from the PostgreSQL `users` table by Supabase Auth user UUID (`sub`), never from client-editable `user_metadata`.
5. Note: `require_admin` is intentionally not defined because the current `users` schema supports only `'student'` and `'faculty'`.

## Secure Faculty Provisioning Design (Restricted)

Public faculty registration is **intentionally disabled**. Because the current schema has no administrator role or signed invitation table:
- Do **not** add a public endpoint or hardcoded admin password to grant `faculty` access.
- For controlled development/pilot onboarding, an authorized maintainer creates the user in **Supabase Auth** first, then inserts the matching row in `public.users` with `id = auth.users.id` and `role = 'faculty'` (via Supabase Dashboard SQL Editor or an audited server-side CLI script using the database connection).
- Future production approach: introduce an explicit `faculty_invitations` table (single-use expiring hashed token tied to institutional email, created by a dedicated privileged admin workflow) or an SSO/institutional directory integration before exposing any self-service faculty onboarding UI.

## Database Migrations (Alembic)

Alembic loads `DATABASE_URL` securely from `backend/.env` via Pydantic Settings (credentials are never stored in `alembic.ini`).

Check current migration status:
```powershell
alembic current
```

Apply the initial schema (non-destructive; enables `pgvector` extension if permitted and creates the planned tables):
```powershell
alembic upgrade head
```

## Running Tests

Run offline unit tests (no live database required):
```powershell
pytest -m "not integration" -v
```

Run live Supabase integration tests (requires a valid `DATABASE_URL` in `backend/.env`):
```powershell
pytest -m integration -v
```

## Production Notes

- Set `CORS_ORIGINS` to your deployed HTTPS frontend origin(s). Wildcard `*` is rejected when credentials are enabled.
- Keep `DEBUG=false` and `ENVIRONMENT=production` in production deployments so internal error details are hidden.
- Keep `DATABASE_SSL_MODE=require` (or `verify-full` with CA certificates) in production.

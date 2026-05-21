# Skolpant

Swedish platform connecting households in Uppsala that want to donate deposit bottles/cans (**pant**) with schools and associations raising money for class trips and activities.

## What it does

- **Households** list pant they have available (address, quantity, available pickup times)
- **Organizations** (schools/associations) browse listings and book pickups
- Organization accounts require admin approval before they can browse or book
- **Admin** can approve or reject pending organizations

## Repository Structure

```
/
├── frontend/                 # Next.js 14 application
│   ├── src/
│   │   ├── app/              # App Router pages (auth, household, organization, admin)
│   │   ├── components/
│   │   │   ├── layout/       # Header (role-aware nav)
│   │   │   └── ui/           # Badge, Button, Card, Input
│   │   └── lib/
│   │       ├── api.ts        # All API calls (uses /api proxy)
│   │       ├── auth.ts       # JWT helpers (localStorage)
│   │       └── types.ts      # Hand-written TypeScript types (enums, interfaces)
│   ├── next.config.js        # Rewrites /api/* → backend
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── package.json
├── backend/                  # FastAPI application
│   ├── app/
│   │   ├── api/              # Thin route handlers — no business logic here
│   │   │   ├── auth.py       # POST /register, POST /login, GET /me
│   │   │   ├── organizations.py  # POST /register, GET /me
│   │   │   ├── listings.py   # CRUD for pant listings
│   │   │   ├── bookings.py   # Booking lifecycle
│   │   │   └── admin.py      # List/approve/reject organizations
│   │   ├── services/         # Business logic (called by route handlers)
│   │   │   ├── auth.py
│   │   │   ├── organizations.py
│   │   │   ├── listings.py
│   │   │   └── bookings.py
│   │   ├── models/           # SQLAlchemy ORM models
│   │   │   ├── user.py       # User + UserRole enum
│   │   │   ├── organization.py  # Organization + OrgType/OrgStatus enums
│   │   │   ├── listing.py    # PantListing + ListingQuantity/ListingStatus enums
│   │   │   └── booking.py    # Booking + BookingStatus enum
│   │   ├── schemas/          # Pydantic request/response models (separate from ORM models)
│   │   │   ├── auth.py
│   │   │   ├── organization.py
│   │   │   ├── listing.py
│   │   │   ├── booking.py
│   │   │   └── user.py
│   │   └── core/
│   │       ├── config.py     # Settings (pydantic-settings, reads .env)
│   │       ├── database.py   # SQLAlchemy engine + session + Base
│   │       ├── deps.py       # FastAPI dependency annotations (CurrentUser, HouseholdUser, etc.)
│   │       └── security.py   # bcrypt + JWT (python-jose)
│   ├── main.py               # Entry point (re-exports app)
│   ├── app/main.py           # App factory: creates tables, seeds admin, registers routers
│   ├── tests/
│   ├── pyproject.toml
│   └── .env.example
├── docker-compose.yml        # PostgreSQL 16, backend, frontend
└── CLAUDE.md
```

## Development Setup

**Prerequisites:** Node.js 20+, Python 3.11+, Docker, `uv`

### Frontend
```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

### Backend
```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload   # http://localhost:8000
```

The backend auto-creates all database tables and seeds an admin user on startup.

### Full stack (Docker)
```bash
docker compose up
```

### Database only (for local backend dev)
```bash
docker compose up db
```

## Common Commands

| Task | Command |
|------|---------|
| Frontend dev server | `cd frontend && npm run dev` |
| Backend dev server | `cd backend && uv run uvicorn app.main:app --reload` |
| Frontend lint | `cd frontend && npm run lint` |
| Backend lint | `cd backend && uv run ruff check .` |
| Backend format | `cd backend && uv run ruff format .` |
| Backend type-check | `cd backend && uv run mypy .` |
| Frontend type-check | `cd frontend && npx tsc --noEmit` |
| Backend tests | `cd backend && uv run pytest` |

> **Note:** The frontend has no test framework installed yet. Do not add test commands without first adding vitest/playwright to package.json.

## Environment Variables

| File | Purpose | Committed? |
|------|---------|-----------|
| `backend/.env` | Backend secrets and config | No — gitignored |
| `backend/.env.example` | Template with all required keys | Yes |
| `frontend/.env.local` | `NEXT_PUBLIC_API_URL` for Docker | No — gitignored |

Key backend settings (`backend/app/core/config.py`):

| Variable | Default | Notes |
|----------|---------|-------|
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/skolpant` | |
| `SECRET_KEY` | `changeme` | Change in production |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `10080` | 7 days |
| `CORS_ORIGINS` | `["http://localhost:3000"]` | JSON list |
| `ADMIN_EMAIL` | `admin@skolpant.se` | Auto-seeded on startup |
| `ADMIN_PASSWORD` | `changeme` | Change in production |

## API Proxy

The frontend **never calls the backend directly**. All requests go through Next.js:

```
browser → /api/* → (next.config.js rewrite) → http://localhost:8000/api/*
```

This means `lib/api.ts` uses `/api/...` paths, not `http://localhost:8000/api/...`. The `NEXT_PUBLIC_API_URL` env var only matters inside Docker where the rewrite target must point to the backend container.

## Authentication

- JWT Bearer tokens, 7-day expiry
- Tokens are stored in `localStorage` (`skolpant_token`) via `lib/auth.ts`
- On the backend, `CurrentUser` dependency (in `core/deps.py`) decodes the token and loads the user
- Role-specific dependencies: `HouseholdUser`, `OrgMemberUser`, `ApprovedOrgMember`, `AdminUser`

## Domain Model

### User roles (`UserRole` enum)
| Role | Description |
|------|-------------|
| `HOUSEHOLD` | Registers via `/auth/register`, can create/manage listings |
| `ORG_MEMBER` | Registers via `/organizations/register`, can browse and book once org is approved |
| `ADMIN` | Seeded at startup, can approve/reject organizations |

### Organization status (`OrgStatus`)
`PENDING` → `APPROVED` or `REJECTED` (admin action required before org members can browse listings)

### Listing quantity (`ListingQuantity`)
`FEW` (1–20) | `SOME` (21–50) | `MANY` (51–100) | `LOTS` (100+)

### Listing status (`ListingStatus`)
`AVAILABLE` → `BOOKED` (when org books) → `COMPLETED` or back to `AVAILABLE` (if booking cancelled)

### Booking lifecycle (`BookingStatus`)
`PENDING` → `CONFIRMED` (household confirms) → `COMPLETED` (org marks done)  
Either party can `CANCEL` at any point (reverts listing to `AVAILABLE`)

## Code Style & Conventions

### TypeScript / Next.js
- Strict TypeScript — no `any`, no implicit `any`
- Explicit return types on all exported functions and components
- Functional components only — no class components
- Absolute imports via the `@/` alias (maps to `src/`)
- Types in `lib/types.ts` are **hand-written** and must stay in sync with backend Pydantic schemas manually

### Python
- Type hints required on all function signatures
- Ruff for linting and formatting (line-length 100, rules: E, F, I, UP)
- mypy strict mode
- **Route handlers in `app/api/` must stay thin** — call service functions, no logic inline
- SQLAlchemy ORM models live in `app/models/`; Pydantic schemas (request/response) live in `app/schemas/` — keep them separate
- Use `model_validate(orm_obj)` (not `from_orm`) to convert ORM → Pydantic schema

### API Contracts
- All route response types are declared with `response_model=` and backed by Pydantic schemas
- There is no OpenAPI client generation step — frontend types in `lib/types.ts` are maintained by hand
- When adding or changing a backend endpoint, update `lib/types.ts` and `lib/api.ts` to match

## Git Conventions

**Branch naming:**
- `feature/<short-description>` — new features
- `fix/<short-description>` — bug fixes
- `chore/<short-description>` — maintenance, dependencies, config
- `docs/<short-description>` — documentation

**Commit style:** [Conventional Commits](https://www.conventionalcommits.org/)
```
feat: add user authentication flow
fix: correct pagination offset calculation
chore: upgrade Next.js to 15.x
docs: update setup instructions
```

**Merging:** PRs require passing CI (lint, type-check) before merge.

## AI Assistant Guidelines

- Always run `ruff check`, `mypy`, and `tsc --noEmit` before considering a backend or frontend task complete
- Prefer editing existing files over creating new ones
- Check neighboring files for established patterns before introducing a new approach
- **Backend route handlers must stay thin** — delegate all logic to `app/services/`
- Keep React components small and single-purpose; extract stateful logic into custom hooks in `lib/`
- Never commit `.env` files or secrets
- When adding or changing backend API fields, update both `app/schemas/` **and** `frontend/src/lib/types.ts` manually (no codegen)
- The API proxy means frontend requests use `/api/` paths — do not hardcode backend URLs in components
- Auth token is in `localStorage` — components that need the current user should call `api.auth.me()` on mount (see `Header.tsx` for the pattern)
- The `available_times` and `scheduled_time` fields on listings/bookings are free-text strings — no date parsing is enforced at the DB level

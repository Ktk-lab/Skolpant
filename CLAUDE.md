# Skolpant

Full-stack web application with a Next.js frontend and Python backend.

## Repository Structure

```
/
├── frontend/            # Next.js application
│   ├── src/
│   │   ├── app/         # Next.js App Router pages and layouts
│   │   ├── components/  # Reusable UI components
│   │   └── lib/         # Shared utilities, hooks, and API clients
│   ├── public/          # Static assets
│   ├── package.json
│   └── next.config.js
├── backend/             # Python API service
│   ├── app/
│   │   ├── api/         # Route handlers (thin — no business logic here)
│   │   ├── models/      # Data models and schemas
│   │   └── core/        # Config, dependencies, database setup
│   ├── tests/
│   ├── pyproject.toml
│   └── main.py
├── docker-compose.yml
└── CLAUDE.md
```

## Development Setup

**Prerequisites:** Node.js 20+, Python 3.11+, Docker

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

### Full stack (Docker)
```bash
docker compose up
```

## Common Commands

| Task | Command |
|------|---------|
| Frontend dev server | `cd frontend && npm run dev` |
| Backend dev server | `cd backend && uv run uvicorn app.main:app --reload` |
| Frontend tests | `cd frontend && npm test` |
| Backend tests | `cd backend && uv run pytest` |
| Frontend lint | `cd frontend && npm run lint` |
| Backend lint | `cd backend && uv run ruff check .` |
| Frontend type-check | `cd frontend && npx tsc --noEmit` |
| Backend type-check | `cd backend && uv run mypy .` |
| Format backend | `cd backend && uv run ruff format .` |

## Code Style & Conventions

### TypeScript / Next.js
- Strict mode enabled — no `any`, no implicit `any`
- Explicit return types on all exported functions and components
- Functional components only — no class components
- Absolute imports via the `@/` alias (maps to `src/`)
- Co-locate component-specific styles and tests with the component file

### Python
- Type hints required on all function signatures
- Ruff for linting and formatting (replaces flake8, isort, black)
- mypy for static type checking in strict mode
- Never put business logic directly in route handlers — use service functions

### API Contracts
- OpenAPI spec is auto-generated from the Python backend (FastAPI)
- Frontend TypeScript types are generated from the OpenAPI spec — do not hand-write API types
- All API responses must be typed with Pydantic models on the backend

## Git Conventions

**Branch naming:**
- `feature/<short-description>` — new features
- `fix/<short-description>` — bug fixes
- `chore/<short-description>` — maintenance, dependencies, config

**Commit style:** [Conventional Commits](https://www.conventionalcommits.org/)
```
feat: add user authentication flow
fix: correct pagination offset calculation
chore: upgrade Next.js to 15.x
docs: update setup instructions
```

**Merging:** PRs require passing CI (lint, type-check, tests) before merge.

## Testing Strategy

- **Frontend unit/component tests:** Vitest + React Testing Library
- **Frontend E2E tests:** Playwright
- **Backend tests:** pytest + httpx (async API tests)

Write tests that verify behaviour, not implementation details. Aim for meaningful coverage — 100% line coverage is not the goal.

## Environment Variables

| File | Purpose | Committed? |
|------|---------|-----------|
| `frontend/.env.local` | Frontend env vars | No — gitignored |
| `backend/.env` | Backend secrets and config | No — gitignored |
| `backend/.env.example` | Template with all required keys | Yes |

Use the `NEXT_PUBLIC_` prefix for any env var that must be accessible in the browser.

## AI Assistant Guidelines

- Always run lint and type-check before considering a task complete
- Prefer editing existing files over creating new ones
- Check neighboring files for established patterns before introducing a new approach
- Backend route handlers in `backend/app/api/` must stay thin — delegate to service functions
- Keep React components small and single-purpose; extract logic into custom hooks in `lib/`
- Never commit `.env` files or secrets
- Generate a new OpenAPI client after any backend API changes rather than hand-writing types

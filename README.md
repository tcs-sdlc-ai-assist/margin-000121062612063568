# Margin

**A calm, private reading tracker.**

Track your reading life — books, progress, highlights, goals, and stats — in a quiet, focused interface that respects your attention and your data.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Vite + React + TypeScript, Tailwind CSS |
| **Backend** | Python 3.11+, FastAPI, SQLAlchemy, SQLite |
| **Auth** | JWT (HS256) bearer tokens |
| **API Contract** | See [`contract/API_CONTRACT.md`](contract/API_CONTRACT.md) |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18 and **npm** ≥ 9
- **Python** ≥ 3.11 and **pip**

### 1. Clone the repository

```bash
git clone <repo-url>
cd margin
```

### 2. Backend

```bash
cd backend
cp .env.example .env          # review and adjust if needed
pip install -r requirements.txt
python seed.py                # seed the database with demo data
uvicorn app.main:app --reload # starts on http://localhost:8000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env          # review and adjust if needed
npm install
npm run dev                   # starts on http://localhost:5173
```

### 4. Open the app

Navigate to [http://localhost:5173](http://localhost:5173) in your browser.

---

## Demo Credentials

| Field | Value |
|---|---|
| **Email** | `demo@margin.app` |
| **Password** | `margin123` |

These credentials are created by the seed script (`cd backend && python seed.py`).

---

## Seed Data

To populate the database with sample books, sessions, highlights, and goals:

```bash
cd backend
python seed.py
```

This creates the demo user and a small library of books with reading history.

---

## Docker

Bring up both services with Docker Compose:

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | [http://localhost:5173](http://localhost:5173) |
| Backend | [http://localhost:8000](http://localhost:8000) |
| Health check | [http://localhost:8000/api/health](http://localhost:8000/api/health) |

---

## Project Structure

```
margin/
├── contract/              # Shared API contract (source of truth)
│   └── API_CONTRACT.md
├── frontend/              # Vite + React + TypeScript SPA
│   ├── src/
│   ├── package.json
│   └── ...
├── backend/               # FastAPI + SQLAlchemy API
│   ├── app/
│   ├── requirements.txt
│   ├── seed.py
│   └── ...
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## API

All endpoints are documented in [`contract/API_CONTRACT.md`](contract/API_CONTRACT.md).

- Base path: `/api` (no trailing slashes)
- Auth: `Authorization: Bearer <JWT>`
- Pagination: `{ items, total, page, page_size }` wrapper (max page_size: 100)
- Health: `GET /api/health`

---

## Environment Variables

See `.env.example` at the project root for shared variables, and the `.env.example` files inside `frontend/` and `backend/` for tier-specific configuration.

---

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification is strictly prohibited.

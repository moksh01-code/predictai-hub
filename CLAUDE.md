# PredictAI Hub

AI Trading Agents for Prediction Markets.

## Project Structure

- `backend/` - FastAPI Python backend (auth, API, database models)
- `frontend/` - Next.js 14 + Tailwind CSS frontend
- `agents/` - Trading agent modules (arbitrage bot, deployment manager)
- `database/` - PostgreSQL schema (TimescaleDB for time-series)
- `infrastructure/` - Docker Compose, Kubernetes configs, CI/CD

## Quick Start

```bash
# Start infrastructure (Postgres + Redis)
cd infrastructure && docker-compose up -d postgres redis

# Backend
cd backend && python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend
cd frontend && npm install && npm run dev
```

## Tech Stack

- **Backend**: Python 3.11, FastAPI, SQLAlchemy, asyncpg
- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Database**: PostgreSQL 15 + TimescaleDB
- **Cache**: Redis 7.0
- **Auth**: JWT (python-jose + bcrypt)
- **Deployment**: Docker, Kubernetes

## Key API Endpoints

- `POST /api/v1/users/register` - Create account
- `POST /api/v1/users/login` - Login
- `POST /api/v1/agents/deploy` - Deploy an agent
- `GET /api/v1/agents/` - List user's agents
- `GET /api/v1/markets/arbitrage` - Get arbitrage opportunities
- `GET /api/v1/trades/` - List trades

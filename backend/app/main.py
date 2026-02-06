from contextlib import asynccontextmanager
from datetime import datetime

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .routers import agents, markets, trades, users


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting PredictAI Hub API...")
    yield
    print("Shutting down...")


app = FastAPI(
    title="PredictAI Hub API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router, prefix="/api/v1/users", tags=["users"])
app.include_router(agents.router, prefix="/api/v1/agents", tags=["agents"])
app.include_router(markets.router, prefix="/api/v1/markets", tags=["markets"])
app.include_router(trades.router, prefix="/api/v1/trades", tags=["trades"])


@app.get("/")
async def root():
    return {"message": "PredictAI Hub API v1.0"}


@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

from contextlib import asynccontextmanager
from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.database import async_session, init_db
from app.exceptions import register_exception_handlers
from app.routers import all_routers
from app.services.reminder_scheduler import get_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    await init_db()
    scheduler = get_scheduler()
    scheduler.start()
    async with async_session() as db:
        await scheduler.reschedule_all(db)
    yield
    scheduler.shutdown()


app = FastAPI(title="Margin API", version="1.0.0", lifespan=lifespan)

settings = get_settings()

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for router, prefix, tags in all_routers:
    app.include_router(router, prefix=prefix, tags=tags)

register_exception_handlers(app)

from app.routers.auth import router as auth_router
from app.routers.books import router as books_router
from app.routers.goals import router as goals_router
from app.routers.health import router as health_router
from app.routers.highlights import router as highlights_router
from app.routers.import_router import router as import_router
from app.routers.library import router as library_router
from app.routers.reminders import router as reminders_router
from app.routers.sessions import router as sessions_router
from app.routers.stats import router as stats_router
from app.routers.year_in_review import router as year_in_review_router

all_routers = [
    (auth_router, "/api/auth", ["auth"]),
    (books_router, "/api/books", ["books"]),
    (goals_router, "/api/goals", ["goals"]),
    (health_router, "", ["health"]),
    (highlights_router, "/api/library", ["highlights"]),
    (import_router, "/api/import", ["import"]),
    (library_router, "/api/library", ["library"]),
    (reminders_router, "/api/reminders", ["reminders"]),
    (sessions_router, "/api/sessions", ["sessions"]),
    (stats_router, "/api/stats", ["stats"]),
    (year_in_review_router, "/api/year-in-review", ["year-in-review"]),
]

__all__ = [
    "auth_router",
    "books_router",
    "goals_router",
    "health_router",
    "highlights_router",
    "import_router",
    "library_router",
    "reminders_router",
    "sessions_router",
    "stats_router",
    "year_in_review_router",
    "all_routers",
]

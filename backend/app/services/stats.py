import datetime as dt
import json
import logging
from collections import Counter
from typing import Any

from sqlalchemy import extract, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.goal import Goal
from app.models.highlight import Highlight
from app.models.library_entry import LibraryEntry
from app.models.session import ReadingSession

logger = logging.getLogger(__name__)


class StatsService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_dashboard(self, user_id: int) -> dict[str, Any]:
        books_count = await self._count_finished_books(user_id)
        pages_count = await self._sum_pages_read(user_id)
        genres = await self._genre_distribution(user_id)
        ratings_distribution = await self._ratings_distribution(user_id)
        streak_data = await self._streak_data(user_id)
        goal_progress = await self._goal_progress(user_id)

        return {
            "books_count": books_count,
            "pages_count": pages_count,
            "genres": genres,
            "ratings_distribution": ratings_distribution,
            "streak_data": streak_data,
            "goal_progress": goal_progress,
        }

    async def get_year_in_review(
        self, user_id: int, year: int
    ) -> dict[str, Any]:
        year_start = dt.datetime(year, 1, 1)
        year_end = dt.datetime(year + 1, 1, 1)

        # Books finished in the year
        books_stmt = (
            select(func.count())
            .select_from(LibraryEntry)
            .where(
                LibraryEntry.user_id == user_id,
                LibraryEntry.shelf == "Finished",
                LibraryEntry.finished_at >= year_start,
                LibraryEntry.finished_at < year_end,
            )
        )
        result = await self.db.execute(books_stmt)
        books_count = result.scalar() or 0

        # Pages read in the year
        pages_stmt = (
            select(func.coalesce(func.sum(ReadingSession.pages_read), 0))
            .select_from(ReadingSession)
            .join(
                LibraryEntry,
                ReadingSession.entry_id == LibraryEntry.entry_id,
            )
            .where(
                LibraryEntry.user_id == user_id,
                ReadingSession.logged_at >= year_start,
                ReadingSession.logged_at < year_end,
            )
        )
        result = await self.db.execute(pages_stmt)
        pages_count = result.scalar() or 0

        # Top genres
        genres = await self._genre_distribution(user_id, year_start, year_end)
        top_genres = [g["genre"] for g in sorted(genres, key=lambda x: x["count"], reverse=True)[:5]]

        # Average rating
        avg_stmt = (
            select(func.avg(LibraryEntry.rating))
            .where(
                LibraryEntry.user_id == user_id,
                LibraryEntry.shelf == "Finished",
                LibraryEntry.rating.isnot(None),
                LibraryEntry.finished_at >= year_start,
                LibraryEntry.finished_at < year_end,
            )
        )
        result = await self.db.execute(avg_stmt)
        avg_raw = result.scalar()
        average_rating = round(float(avg_raw), 2) if avg_raw is not None else None

        # Highlights count
        highlights_stmt = (
            select(func.count())
            .select_from(Highlight)
            .join(
                LibraryEntry,
                Highlight.entry_id == LibraryEntry.entry_id,
            )
            .where(
                LibraryEntry.user_id == user_id,
                Highlight.created_at >= year_start,
                Highlight.created_at < year_end,
            )
        )
        result = await self.db.execute(highlights_stmt)
        highlights_count = result.scalar() or 0

        # Streak days (distinct days with sessions)
        streak_stmt = (
            select(
                func.count(
                    func.distinct(func.date(ReadingSession.logged_at))
                )
            )
            .select_from(ReadingSession)
            .join(
                LibraryEntry,
                ReadingSession.entry_id == LibraryEntry.entry_id,
            )
            .where(
                LibraryEntry.user_id == user_id,
                ReadingSession.logged_at >= year_start,
                ReadingSession.logged_at < year_end,
            )
        )
        result = await self.db.execute(streak_stmt)
        streak_days = result.scalar() or 0

        return {
            "year": year,
            "books_count": books_count,
            "pages_count": pages_count,
            "top_genres": top_genres,
            "average_rating": average_rating,
            "highlights_count": highlights_count,
            "streak_days": streak_days,
        }

    async def _count_finished_books(self, user_id: int) -> int:
        stmt = (
            select(func.count())
            .select_from(LibraryEntry)
            .where(
                LibraryEntry.user_id == user_id,
                LibraryEntry.shelf == "Finished",
            )
        )
        result = await self.db.execute(stmt)
        return result.scalar() or 0

    async def _sum_pages_read(self, user_id: int) -> int:
        stmt = (
            select(func.coalesce(func.sum(ReadingSession.pages_read), 0))
            .select_from(ReadingSession)
            .join(
                LibraryEntry,
                ReadingSession.entry_id == LibraryEntry.entry_id,
            )
            .where(LibraryEntry.user_id == user_id)
        )
        result = await self.db.execute(stmt)
        return result.scalar() or 0

    async def _genre_distribution(
        self,
        user_id: int,
        start: dt.datetime | None = None,
        end: dt.datetime | None = None,
    ) -> list[dict[str, Any]]:
        stmt = select(LibraryEntry.tags).where(
            LibraryEntry.user_id == user_id,
            LibraryEntry.tags.isnot(None),
        )
        if start is not None:
            stmt = stmt.where(LibraryEntry.finished_at >= start)
        if end is not None:
            stmt = stmt.where(LibraryEntry.finished_at < end)

        result = await self.db.execute(stmt)
        rows = result.scalars().all()

        counter: Counter[str] = Counter()
        for tags_raw in rows:
            try:
                tags = tags_raw if isinstance(tags_raw, list) else json.loads(tags_raw)
                for tag in tags:
                    if isinstance(tag, str) and tag.strip():
                        counter[tag.strip()] += 1
            except (json.JSONDecodeError, TypeError):
                continue

        return [{"genre": genre, "count": count} for genre, count in counter.most_common()]

    async def _ratings_distribution(self, user_id: int) -> list[dict[str, Any]]:
        stmt = (
            select(LibraryEntry.rating, func.count().label("count"))
            .where(
                LibraryEntry.user_id == user_id,
                LibraryEntry.rating.isnot(None),
            )
            .group_by(LibraryEntry.rating)
            .order_by(LibraryEntry.rating)
        )
        result = await self.db.execute(stmt)
        rows = result.all()
        return [{"rating": row[0], "count": row[1]} for row in rows]

    async def _streak_data(self, user_id: int) -> list[dict[str, Any]]:
        stmt = (
            select(
                func.date(ReadingSession.logged_at).label("day"),
                func.count().label("count"),
            )
            .select_from(ReadingSession)
            .join(
                LibraryEntry,
                ReadingSession.entry_id == LibraryEntry.entry_id,
            )
            .where(LibraryEntry.user_id == user_id)
            .group_by(func.date(ReadingSession.logged_at))
            .order_by(func.date(ReadingSession.logged_at))
        )
        result = await self.db.execute(stmt)
        rows = result.all()
        return [{"date": str(row[0]), "count": row[1]} for row in rows]

    async def _goal_progress(self, user_id: int) -> dict[str, Any] | None:
        current_year = dt.datetime.utcnow().year
        stmt = select(Goal).where(
            Goal.user_id == user_id,
            Goal.year == current_year,
        )
        result = await self.db.execute(stmt)
        goal = result.scalars().first()
        if goal is None:
            return None

        books_count = await self._count_finished_books(user_id)
        pages_count = await self._sum_pages_read(user_id)

        return {
            "year": current_year,
            "books_target": goal.books_target,
            "books_actual": books_count,
            "pages_target": goal.pages_target,
            "pages_actual": pages_count,
        }

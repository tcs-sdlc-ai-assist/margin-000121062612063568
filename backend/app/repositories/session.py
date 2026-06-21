from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.library_entry import LibraryEntry
from app.models.session import ReadingSession


class SessionRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def create(
        self,
        entry_id: int,
        current_page: Optional[int],
        pages_read: Optional[int],
        minutes: Optional[int],
    ) -> ReadingSession:
        session = ReadingSession(
            entry_id=entry_id,
            current_page=current_page,
            pages_read=pages_read,
            minutes=minutes,
        )
        self.db.add(session)
        await self.db.flush()
        await self.db.refresh(session)
        return session

    async def list_by_entry(
        self, entry_id: int, page: int, page_size: int
    ) -> tuple[list[ReadingSession], int]:
        base = select(ReadingSession).where(ReadingSession.entry_id == entry_id)

        count_stmt = select(func.count()).select_from(base.subquery())
        total_result = await self.db.execute(count_stmt)
        total = total_result.scalar() or 0

        stmt = base.offset((page - 1) * page_size).limit(page_size)
        result = await self.db.execute(stmt)
        sessions = list(result.scalars().all())

        return sessions, total

    async def list_by_user(
        self,
        user_id: int,
        entry_id: Optional[int],
        page: int,
        page_size: int,
    ) -> tuple[list[ReadingSession], int]:
        base = (
            select(ReadingSession)
            .join(
                LibraryEntry,
                ReadingSession.entry_id == LibraryEntry.entry_id,
            )
            .where(LibraryEntry.user_id == user_id)
        )

        if entry_id is not None:
            base = base.where(ReadingSession.entry_id == entry_id)

        count_stmt = select(func.count()).select_from(base.subquery())
        total_result = await self.db.execute(count_stmt)
        total = total_result.scalar() or 0

        stmt = base.offset((page - 1) * page_size).limit(page_size)
        result = await self.db.execute(stmt)
        sessions = list(result.scalars().all())

        return sessions, total

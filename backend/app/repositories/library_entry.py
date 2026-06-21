from typing import Any, Optional

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.book import Book
from app.models.library_entry import LibraryEntry


class LibraryEntryRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def create(
        self,
        user_id: int,
        book_id: str,
        shelf: str,
        custom_shelf: Optional[str],
        tags: Optional[list[Any]],
        notes: Optional[str],
    ) -> LibraryEntry:
        entry = LibraryEntry(
            user_id=user_id,
            book_id=book_id,
            shelf=shelf,
            custom_shelf=custom_shelf,
            tags=tags,
            notes=notes,
        )
        self.db.add(entry)
        await self.db.flush()
        await self.db.refresh(entry)
        return entry

    async def get(self, entry_id: int, user_id: int) -> Optional[LibraryEntry]:
        stmt = (
            select(LibraryEntry)
            .options(selectinload(LibraryEntry.book))
            .where(LibraryEntry.entry_id == entry_id, LibraryEntry.user_id == user_id)
        )
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def list_by_user(
        self,
        user_id: int,
        shelf: Optional[str],
        tag: Optional[str],
        search: Optional[str],
        page: int,
        page_size: int,
    ) -> tuple[list[LibraryEntry], int]:
        base = (
            select(LibraryEntry)
            .options(selectinload(LibraryEntry.book))
            .join(Book, LibraryEntry.book_id == Book.book_id)
            .where(LibraryEntry.user_id == user_id)
        )

        if shelf is not None:
            base = base.where(LibraryEntry.shelf == shelf)

        if tag is not None:
            base = base.where(LibraryEntry.tags.contains(tag))

        if search is not None:
            like_pattern = f"%{search}%"
            base = base.where(
                or_(
                    Book.title.ilike(like_pattern),
                    Book.author.ilike(like_pattern),
                )
            )

        count_stmt = select(func.count()).select_from(base.subquery())
        total_result = await self.db.execute(count_stmt)
        total = total_result.scalar() or 0

        stmt = base.offset((page - 1) * page_size).limit(page_size)
        result = await self.db.execute(stmt)
        entries = list(result.scalars().all())

        return entries, total

    async def update(
        self, entry_id: int, user_id: int, **kwargs: Any
    ) -> Optional[LibraryEntry]:
        entry = await self.get(entry_id, user_id)
        if entry is None:
            return None

        for key, value in kwargs.items():
            if hasattr(entry, key):
                setattr(entry, key, value)

        await self.db.flush()
        await self.db.refresh(entry)
        return entry

    async def delete(self, entry_id: int, user_id: int) -> bool:
        entry = await self.get(entry_id, user_id)
        if entry is None:
            return False

        await self.db.delete(entry)
        await self.db.flush()
        return True

from typing import Optional

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.book import Book


class BookRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_by_id(self, book_id: str) -> Optional[Book]:
        stmt = select(Book).where(Book.book_id == book_id)
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def get_or_create(
        self,
        book_id: str,
        title: str,
        author: str,
        cover_url: Optional[str],
        total_pages: Optional[int],
        source: str,
    ) -> Book:
        existing = await self.get_by_id(book_id)
        if existing is not None:
            return existing

        book = Book(
            book_id=book_id,
            title=title,
            author=author,
            cover_url=cover_url,
            total_pages=total_pages,
            source=source,
        )
        self.db.add(book)
        await self.db.flush()
        await self.db.refresh(book)
        return book

    async def search_local(
        self, query: str, page: int, page_size: int
    ) -> tuple[list[Book], int]:
        like_pattern = f"%{query}%"
        base = select(Book).where(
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
        books = list(result.scalars().all())

        return books, total

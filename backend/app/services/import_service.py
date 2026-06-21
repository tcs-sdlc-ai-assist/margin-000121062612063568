import csv
import io
import logging
import uuid
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.book import Book
from app.models.library_entry import LibraryEntry
from app.repositories.book import BookRepository
from app.repositories.import_job import ImportJobRepository
from app.repositories.library_entry import LibraryEntryRepository

logger = logging.getLogger(__name__)

_SHELF_MAP: dict[str, str] = {
    "read": "Finished",
    "currently-reading": "Reading",
    "to-read": "Want to Read",
}


class ImportService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.book_repo = BookRepository(db)
        self.entry_repo = LibraryEntryRepository(db)
        self.job_repo = ImportJobRepository(db)

    async def import_goodreads(
        self, user_id: int, file_content: bytes, filename: str
    ) -> dict[str, Any]:
        job = await self.job_repo.create(user_id=user_id, filename=filename)
        await self.db.commit()

        imported_count = 0
        skipped_count = 0

        try:
            text = self._decode_content(file_content)
            reader = csv.DictReader(io.StringIO(text))

            for row in reader:
                try:
                    was_imported = await self._process_row(user_id, row)
                    if was_imported:
                        imported_count += 1
                    else:
                        skipped_count += 1
                except Exception:
                    logger.exception("Failed to process row: %s", row)
                    skipped_count += 1

            await self.job_repo.update_status(
                job_id=job.job_id,
                status="completed",
                imported_count=imported_count,
            )
            await self.db.commit()

        except Exception as exc:
            logger.exception("Goodreads import failed for job %d", job.job_id)
            await self.job_repo.update_status(
                job_id=job.job_id,
                status="failed",
                error_message=str(exc),
            )
            await self.db.commit()

        return {
            "job_id": job.job_id,
            "status": job.status,
            "imported_count": imported_count,
            "skipped_count": skipped_count,
        }

    async def _process_row(self, user_id: int, row: dict[str, str]) -> bool:
        title = (row.get("Title") or "").strip()
        author = (row.get("Author") or "").strip()
        if not title:
            return False

        isbn = (row.get("ISBN") or "").strip().strip("=\"'")
        book_id = isbn if isbn else str(uuid.uuid4())

        pages_str = (row.get("Number of Pages") or "").strip()
        total_pages: int | None = None
        if pages_str.isdigit():
            total_pages = int(pages_str)

        book = await self.book_repo.get_or_create(
            book_id=book_id,
            title=title,
            author=author,
            cover_url=None,
            total_pages=total_pages,
            source="manual",
        )

        shelf_raw = (row.get("Bookshelves") or "").strip().lower()
        shelf = _SHELF_MAP.get(shelf_raw, "Want to Read")

        rating_str = (row.get("My Rating") or "").strip()
        rating: int | None = None
        if rating_str.isdigit() and int(rating_str) > 0:
            rating = int(rating_str)

        # Check for duplicate entry
        dup_stmt = select(LibraryEntry).where(
            LibraryEntry.user_id == user_id,
            LibraryEntry.book_id == book.book_id,
        )
        dup_result = await self.db.execute(dup_stmt)
        if dup_result.scalars().first() is not None:
            return False

        entry = await self.entry_repo.create(
            user_id=user_id,
            book_id=book.book_id,
            shelf=shelf,
            custom_shelf=None,
            tags=None,
            notes=None,
        )

        if rating is not None:
            entry.rating = rating
            await self.db.flush()

        return True

    @staticmethod
    def _decode_content(file_content: bytes) -> str:
        for encoding in ("utf-8", "utf-8-sig", "latin-1", "cp1252"):
            try:
                return file_content.decode(encoding)
            except (UnicodeDecodeError, ValueError):
                continue
        return file_content.decode("utf-8", errors="replace")

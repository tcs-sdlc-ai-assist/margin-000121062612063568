from __future__ import annotations

import datetime as dt
import uuid
from typing import TYPE_CHECKING, Any, List, Optional

from sqlalchemy import CheckConstraint, JSON, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.library_entry import LibraryEntry


def _uuid4_str() -> str:
    return str(uuid.uuid4())


class Book(Base):
    __tablename__ = "books"

    book_id: Mapped[str] = mapped_column(
        String, primary_key=True, default=_uuid4_str
    )
    title: Mapped[str] = mapped_column(String, nullable=False)
    author: Mapped[str] = mapped_column(String, nullable=False)
    cover_url: Mapped[Optional[str]] = mapped_column(String, default=None)
    total_pages: Mapped[Optional[int]] = mapped_column(default=None)
    metadata_: Mapped[Optional[Any]] = mapped_column(
        "metadata", JSON, default=None
    )
    source: Mapped[Optional[str]] = mapped_column(String, default=None)
    created_at: Mapped[Optional[dt.datetime]] = mapped_column(
        default=dt.datetime.utcnow,
        server_default=func.now(),
    )

    library_entries: Mapped[List["LibraryEntry"]] = relationship(
        back_populates="book",
        lazy="selectin",
    )

    __table_args__ = (
        CheckConstraint(
            "source IN ('openlibrary', 'googlebooks', 'manual') OR source IS NULL",
            name="ck_books_source",
        ),
    )

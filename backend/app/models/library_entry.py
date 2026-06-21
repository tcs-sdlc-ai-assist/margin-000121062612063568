from __future__ import annotations

import datetime as dt
from typing import TYPE_CHECKING, Any, List, Optional

from sqlalchemy import ForeignKey, Integer, JSON, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.book import Book
    from app.models.highlight import Highlight
    from app.models.session import ReadingSession
    from app.models.user import User


class LibraryEntry(Base):
    __tablename__ = "library_entries"

    entry_id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    book_id: Mapped[str] = mapped_column(
        ForeignKey("books.book_id", ondelete="CASCADE"), nullable=False
    )
    shelf: Mapped[str] = mapped_column(
        String, nullable=False, default="Want to Read"
    )
    custom_shelf: Mapped[Optional[str]] = mapped_column(String, default=None)
    tags: Mapped[Optional[Any]] = mapped_column(JSON, default=None)
    notes: Mapped[Optional[str]] = mapped_column(String, default=None)
    rating: Mapped[Optional[int]] = mapped_column(Integer, default=None)
    progress: Mapped[Optional[int]] = mapped_column(Integer, default=0)
    finished_at: Mapped[Optional[dt.datetime]] = mapped_column(default=None)
    created_at: Mapped[Optional[dt.datetime]] = mapped_column(
        default=dt.datetime.utcnow,
        server_default=func.now(),
    )
    updated_at: Mapped[Optional[dt.datetime]] = mapped_column(
        default=None,
        onupdate=func.now(),
    )

    user: Mapped["User"] = relationship(
        back_populates="library_entries",
        lazy="selectin",
    )
    book: Mapped["Book"] = relationship(
        back_populates="library_entries",
        lazy="selectin",
    )
    sessions: Mapped[List["ReadingSession"]] = relationship(
        back_populates="library_entry",
        lazy="selectin",
    )
    highlights: Mapped[List["Highlight"]] = relationship(
        back_populates="library_entry",
        lazy="selectin",
    )

    __table_args__ = (
        UniqueConstraint("user_id", "book_id", name="uq_library_user_book"),
    )

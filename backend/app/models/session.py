from __future__ import annotations

import datetime as dt
from typing import TYPE_CHECKING, Optional

from sqlalchemy import ForeignKey, Integer, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.library_entry import LibraryEntry


class ReadingSession(Base):
    __tablename__ = "sessions"

    session_id: Mapped[int] = mapped_column(primary_key=True)
    entry_id: Mapped[int] = mapped_column(
        ForeignKey("library_entries.entry_id", ondelete="CASCADE"), nullable=False
    )
    current_page: Mapped[Optional[int]] = mapped_column(Integer, default=None)
    pages_read: Mapped[Optional[int]] = mapped_column(Integer, default=None)
    minutes: Mapped[Optional[int]] = mapped_column(Integer, default=None)
    logged_at: Mapped[Optional[dt.datetime]] = mapped_column(
        default=dt.datetime.utcnow,
        server_default=func.now(),
    )

    library_entry: Mapped["LibraryEntry"] = relationship(
        back_populates="sessions",
        lazy="selectin",
    )

from __future__ import annotations

import datetime as dt
from typing import TYPE_CHECKING, Optional

from sqlalchemy import ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.library_entry import LibraryEntry


class Highlight(Base):
    __tablename__ = "highlights"

    highlight_id: Mapped[int] = mapped_column(primary_key=True)
    entry_id: Mapped[int] = mapped_column(
        ForeignKey("library_entries.entry_id", ondelete="CASCADE"), nullable=False
    )
    text: Mapped[str] = mapped_column(String, nullable=False)
    page: Mapped[Optional[int]] = mapped_column(Integer, default=None)
    created_at: Mapped[Optional[dt.datetime]] = mapped_column(
        default=dt.datetime.utcnow,
        server_default=func.now(),
    )

    library_entry: Mapped["LibraryEntry"] = relationship(
        back_populates="highlights",
        lazy="selectin",
    )

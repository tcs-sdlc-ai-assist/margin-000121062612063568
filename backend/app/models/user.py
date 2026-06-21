from __future__ import annotations

import datetime as dt
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.goal import Goal
    from app.models.import_job import ImportJob
    from app.models.library_entry import LibraryEntry
    from app.models.reminder_preference import ReminderPreference


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String, nullable=False)
    created_at: Mapped[dt.datetime] = mapped_column(
        default=dt.datetime.utcnow,
        server_default=func.now(),
    )
    last_login: Mapped[Optional[dt.datetime]] = mapped_column(default=None)

    reminder_preference: Mapped[Optional["ReminderPreference"]] = relationship(
        back_populates="user",
        lazy="selectin",
        uselist=False,
    )
    library_entries: Mapped[List["LibraryEntry"]] = relationship(
        back_populates="user",
        lazy="selectin",
    )
    goals: Mapped[List["Goal"]] = relationship(
        back_populates="user",
        lazy="selectin",
    )
    import_jobs: Mapped[List["ImportJob"]] = relationship(
        back_populates="user",
        lazy="selectin",
    )

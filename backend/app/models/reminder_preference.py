from __future__ import annotations

import datetime as dt
from typing import TYPE_CHECKING, Optional

from sqlalchemy import ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class ReminderPreference(Base):
    __tablename__ = "reminder_preferences"

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )
    reminder_hour: Mapped[int] = mapped_column(Integer, nullable=False, default=20)
    reminder_method: Mapped[str] = mapped_column(
        String, nullable=False, default="email"
    )
    updated_at: Mapped[Optional[dt.datetime]] = mapped_column(
        default=None,
        onupdate=func.now(),
    )

    user: Mapped["User"] = relationship(
        back_populates="reminder_preference",
        lazy="selectin",
    )

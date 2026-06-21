from __future__ import annotations

import datetime as dt
from typing import TYPE_CHECKING, Optional

from sqlalchemy import ForeignKey, Integer, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class Goal(Base):
    __tablename__ = "goals"

    goal_id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    year: Mapped[int] = mapped_column(Integer, nullable=False)
    books_target: Mapped[Optional[int]] = mapped_column(Integer, default=None)
    pages_target: Mapped[Optional[int]] = mapped_column(Integer, default=None)
    created_at: Mapped[Optional[dt.datetime]] = mapped_column(
        default=dt.datetime.utcnow,
        server_default=func.now(),
    )
    updated_at: Mapped[Optional[dt.datetime]] = mapped_column(
        default=None,
        onupdate=func.now(),
    )

    user: Mapped["User"] = relationship(
        back_populates="goals",
        lazy="selectin",
    )

    __table_args__ = (
        UniqueConstraint("user_id", "year", name="uq_goals_user_year"),
    )

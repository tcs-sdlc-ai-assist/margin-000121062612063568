from __future__ import annotations

import datetime as dt
from typing import TYPE_CHECKING, Optional

from sqlalchemy import ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class ImportJob(Base):
    __tablename__ = "import_jobs"

    job_id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    filename: Mapped[Optional[str]] = mapped_column(String, default=None)
    status: Mapped[str] = mapped_column(String, nullable=False, default="pending")
    error_message: Mapped[Optional[str]] = mapped_column(String, default=None)
    started_at: Mapped[Optional[dt.datetime]] = mapped_column(
        default=dt.datetime.utcnow,
        server_default=func.now(),
    )
    completed_at: Mapped[Optional[dt.datetime]] = mapped_column(default=None)

    user: Mapped["User"] = relationship(
        back_populates="import_jobs",
        lazy="selectin",
    )

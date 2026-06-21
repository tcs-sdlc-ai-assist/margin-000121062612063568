import datetime as dt
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.import_job import ImportJob


class ImportJobRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def create(self, user_id: int, filename: str) -> ImportJob:
        job = ImportJob(user_id=user_id, filename=filename)
        self.db.add(job)
        await self.db.flush()
        await self.db.refresh(job)
        return job

    async def update_status(
        self,
        job_id: int,
        status: str,
        error_message: Optional[str] = None,
        imported_count: int = 0,
    ) -> Optional[ImportJob]:
        stmt = select(ImportJob).where(ImportJob.job_id == job_id)
        result = await self.db.execute(stmt)
        job = result.scalars().first()
        if job is None:
            return None

        job.status = status
        job.error_message = error_message
        if status in ("completed", "failed"):
            job.completed_at = dt.datetime.utcnow()
        await self.db.flush()
        await self.db.refresh(job)
        return job

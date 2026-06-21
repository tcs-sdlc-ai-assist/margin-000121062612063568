from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.reminder_preference import ReminderPreference


class ReminderPreferenceRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get(self, user_id: int) -> Optional[ReminderPreference]:
        stmt = select(ReminderPreference).where(
            ReminderPreference.user_id == user_id
        )
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def upsert(
        self, user_id: int, reminder_hour: int, reminder_method: str
    ) -> ReminderPreference:
        existing = await self.get(user_id)
        if existing is not None:
            existing.reminder_hour = reminder_hour
            existing.reminder_method = reminder_method
            await self.db.flush()
            await self.db.refresh(existing)
            return existing

        pref = ReminderPreference(
            user_id=user_id,
            reminder_hour=reminder_hour,
            reminder_method=reminder_method,
        )
        self.db.add(pref)
        await self.db.flush()
        await self.db.refresh(pref)
        return pref

    async def get_all(self) -> list[ReminderPreference]:
        stmt = select(ReminderPreference)
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

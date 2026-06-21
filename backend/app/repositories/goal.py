from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.goal import Goal


class GoalRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get(self, user_id: int, year: int) -> Optional[Goal]:
        stmt = select(Goal).where(Goal.user_id == user_id, Goal.year == year)
        result = await self.db.execute(stmt)
        return result.scalars().first()

    async def upsert(
        self,
        user_id: int,
        year: int,
        books_target: Optional[int],
        pages_target: Optional[int],
    ) -> Goal:
        existing = await self.get(user_id, year)
        if existing is not None:
            if books_target is not None:
                existing.books_target = books_target
            if pages_target is not None:
                existing.pages_target = pages_target
            await self.db.flush()
            await self.db.refresh(existing)
            return existing

        goal = Goal(
            user_id=user_id,
            year=year,
            books_target=books_target,
            pages_target=pages_target,
        )
        self.db.add(goal)
        await self.db.flush()
        await self.db.refresh(goal)
        return goal

from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.highlight import Highlight


class HighlightRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def create(
        self, entry_id: int, text: str, page: Optional[int]
    ) -> Highlight:
        highlight = Highlight(entry_id=entry_id, text=text, page=page)
        self.db.add(highlight)
        await self.db.flush()
        await self.db.refresh(highlight)
        return highlight

    async def list_by_entry(self, entry_id: int) -> list[Highlight]:
        stmt = select(Highlight).where(Highlight.entry_id == entry_id)
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

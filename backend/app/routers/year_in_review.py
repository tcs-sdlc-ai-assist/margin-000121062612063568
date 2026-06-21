import datetime as dt
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.stats import YearInReviewResponse
from app.services.stats import StatsService

router = APIRouter(prefix="/api/year-in-review", tags=["year-in-review"])


@router.get("", response_model=YearInReviewResponse)
async def get_year_in_review(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    year: int = Query(default_factory=lambda: dt.datetime.utcnow().year),
) -> YearInReviewResponse:
    service = StatsService(db)
    result = await service.get_year_in_review(user_id=current_user.id, year=year)
    return YearInReviewResponse(**result)

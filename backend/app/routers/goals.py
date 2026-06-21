from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.repositories.goal import GoalRepository
from app.schemas.goal import GoalResponse, GoalUpdate

router = APIRouter(prefix="/api/goals", tags=["goals"])


@router.get("/{year}", response_model=GoalResponse)
async def get_goal(
    year: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> GoalResponse:
    repo = GoalRepository(db)
    goal = await repo.get(user_id=current_user.id, year=year)
    if goal is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Goal not found",
        )
    return GoalResponse.model_validate(goal)


@router.patch("/{year}", response_model=GoalResponse)
async def update_goal(
    year: int,
    body: GoalUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> GoalResponse:
    repo = GoalRepository(db)
    goal = await repo.upsert(
        user_id=current_user.id,
        year=year,
        books_target=body.books_target,
        pages_target=body.pages_target,
    )
    return GoalResponse.model_validate(goal)

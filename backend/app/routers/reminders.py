from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.repositories.reminder import ReminderPreferenceRepository
from app.schemas.reminder import ReminderPreferenceRequest, ReminderPreferenceResponse
from app.services.reminder_scheduler import get_scheduler

router = APIRouter(prefix="/api/reminders", tags=["reminders"])


@router.get("/preferences", response_model=ReminderPreferenceResponse)
async def get_preferences(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ReminderPreferenceResponse:
    repo = ReminderPreferenceRepository(db)
    pref = await repo.get(current_user.id)
    if pref is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reminder preferences not found",
        )
    return ReminderPreferenceResponse.model_validate(pref)


@router.post("/preferences", response_model=ReminderPreferenceResponse)
async def set_preferences(
    body: ReminderPreferenceRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ReminderPreferenceResponse:
    repo = ReminderPreferenceRepository(db)
    pref = await repo.upsert(
        user_id=current_user.id,
        reminder_hour=body.reminder_hour,
        reminder_method=body.reminder_method,
    )
    scheduler = get_scheduler()
    scheduler.schedule_reminder(
        user_id=current_user.id,
        hour=pref.reminder_hour,
        method=pref.reminder_method,
    )
    return ReminderPreferenceResponse.model_validate(pref)

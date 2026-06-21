from typing import Annotated, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.repositories.library_entry import LibraryEntryRepository
from app.repositories.session import SessionRepository
from app.schemas.common import paginated_response
from app.schemas.session import SessionCreate, SessionResponse

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


@router.get("", response_model=dict)
async def list_sessions(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    entry_id: Optional[int] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> dict:
    repo = SessionRepository(db)
    sessions, total = await repo.list_by_user(
        user_id=current_user.id,
        entry_id=entry_id,
        page=page,
        page_size=page_size,
    )
    items = [SessionResponse.model_validate(s) for s in sessions]
    return paginated_response(
        items=[item.model_dump() for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post(
    "",
    response_model=SessionResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_session(
    body: SessionCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> SessionResponse:
    entry_repo = LibraryEntryRepository(db)
    entry = await entry_repo.get(entry_id=body.entry_id, user_id=current_user.id)
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Library entry not found",
        )

    session_repo = SessionRepository(db)
    session = await session_repo.create(
        entry_id=body.entry_id,
        current_page=body.current_page,
        pages_read=body.pages_read,
        minutes=body.minutes,
    )

    if body.current_page is not None:
        await entry_repo.update(
            entry_id=body.entry_id,
            user_id=current_user.id,
            progress=body.current_page,
        )

    return SessionResponse.model_validate(session)

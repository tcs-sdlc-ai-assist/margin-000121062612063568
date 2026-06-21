from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.repositories.highlight import HighlightRepository
from app.repositories.library_entry import LibraryEntryRepository
from app.schemas.highlight import HighlightCreate, HighlightResponse

router = APIRouter(prefix="/api/library", tags=["highlights"])


@router.get("/{entry_id}/highlights", response_model=list[HighlightResponse])
async def list_highlights(
    entry_id: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[HighlightResponse]:
    entry_repo = LibraryEntryRepository(db)
    entry = await entry_repo.get(entry_id=entry_id, user_id=current_user.id)
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Library entry not found",
        )
    highlight_repo = HighlightRepository(db)
    highlights = await highlight_repo.list_by_entry(entry_id=entry_id)
    return [HighlightResponse.model_validate(h) for h in highlights]


@router.post(
    "/{entry_id}/highlights",
    response_model=HighlightResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_highlight(
    entry_id: int,
    body: HighlightCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> HighlightResponse:
    entry_repo = LibraryEntryRepository(db)
    entry = await entry_repo.get(entry_id=entry_id, user_id=current_user.id)
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Library entry not found",
        )
    highlight_repo = HighlightRepository(db)
    highlight = await highlight_repo.create(
        entry_id=entry_id,
        text=body.text,
        page=body.page,
    )
    return HighlightResponse.model_validate(highlight)

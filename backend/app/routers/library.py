from typing import Annotated, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.repositories.library_entry import LibraryEntryRepository
from app.schemas.common import paginated_response
from app.schemas.library import (
    LibraryEntryCreate,
    LibraryEntryResponse,
    LibraryEntryUpdate,
)

router = APIRouter(prefix="/api/library", tags=["library"])


@router.get("", response_model=dict)
async def list_entries(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    shelf: Optional[str] = Query(default=None),
    tag: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> dict:
    repo = LibraryEntryRepository(db)
    entries, total = await repo.list_by_user(
        user_id=current_user.id,
        shelf=shelf,
        tag=tag,
        search=search,
        page=page,
        page_size=page_size,
    )
    items = [LibraryEntryResponse.model_validate(e) for e in entries]
    return paginated_response(
        items=[item.model_dump() for item in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post(
    "",
    response_model=LibraryEntryResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_entry(
    body: LibraryEntryCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LibraryEntryResponse:
    repo = LibraryEntryRepository(db)
    entry = await repo.create(
        user_id=current_user.id,
        book_id=body.book_id,
        shelf=body.shelf,
        custom_shelf=body.custom_shelf,
        tags=body.tags,
        notes=body.notes,
    )
    return LibraryEntryResponse.model_validate(entry)


@router.get("/{entry_id}", response_model=LibraryEntryResponse)
async def get_entry(
    entry_id: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LibraryEntryResponse:
    repo = LibraryEntryRepository(db)
    entry = await repo.get(entry_id=entry_id, user_id=current_user.id)
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Library entry not found",
        )
    return LibraryEntryResponse.model_validate(entry)


@router.patch("/{entry_id}", response_model=LibraryEntryResponse)
async def update_entry(
    entry_id: int,
    body: LibraryEntryUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LibraryEntryResponse:
    repo = LibraryEntryRepository(db)
    update_data = body.model_dump(exclude_unset=True)
    entry = await repo.update(entry_id=entry_id, user_id=current_user.id, **update_data)
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Library entry not found",
        )
    return LibraryEntryResponse.model_validate(entry)


@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_entry(
    entry_id: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    repo = LibraryEntryRepository(db)
    deleted = await repo.delete(entry_id=entry_id, user_id=current_user.id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Library entry not found",
        )

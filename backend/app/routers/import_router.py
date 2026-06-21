from typing import Annotated

from fastapi import APIRouter, Depends, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.import_job import ImportResponse
from app.services.import_service import ImportService

router = APIRouter(prefix="/api/import", tags=["import"])


@router.post(
    "/goodreads",
    response_model=ImportResponse,
    status_code=status.HTTP_201_CREATED,
)
async def import_goodreads(
    file: UploadFile,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ImportResponse:
    content = await file.read()
    service = ImportService(db)
    result = await service.import_goodreads(
        user_id=current_user.id,
        file_content=content,
        filename=file.filename or "goodreads_export.csv",
    )
    return ImportResponse(**result)

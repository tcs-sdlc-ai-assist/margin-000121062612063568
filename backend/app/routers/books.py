from fastapi import APIRouter, Query

from app.services.book_search import BookSearchService

router = APIRouter(prefix="/api/books", tags=["books"])


@router.get("/search", response_model=dict)
async def search_books(
    q: str = Query(...),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> dict:
    service = BookSearchService()
    result = await service.search(query=q, page=page, page_size=page_size)
    return result

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class BookSearchResult(BaseModel):
    book_id: str
    title: str
    author: str
    cover_url: str | None
    total_pages: int | None
    source: str

    model_config = ConfigDict(from_attributes=True)


class BookResponse(BaseModel):
    book_id: str
    title: str
    author: str
    cover_url: str | None
    total_pages: int | None
    source: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_validator

from app.schemas.book import BookResponse


class LibraryEntryCreate(BaseModel):
    book_id: str
    shelf: str = "Want to Read"
    custom_shelf: str | None = None
    tags: list[str] | None = None
    notes: str | None = None

    model_config = ConfigDict(from_attributes=True)


class LibraryEntryUpdate(BaseModel):
    shelf: str | None = None
    custom_shelf: str | None = None
    tags: list[str] | None = None
    notes: str | None = None
    rating: int | None = None

    model_config = ConfigDict(from_attributes=True)

    @field_validator("rating")
    @classmethod
    def validate_rating(cls, v: int | None) -> int | None:
        if v is not None and (v < 1 or v > 5):
            raise ValueError("rating must be between 1 and 5")
        return v


class LibraryEntryResponse(BaseModel):
    entry_id: int
    user_id: int
    book: BookResponse
    shelf: str
    custom_shelf: str | None
    tags: list[str] | None
    notes: str | None
    rating: int | None
    progress: int | None
    finished_at: datetime | None
    created_at: datetime
    updated_at: datetime | None

    model_config = ConfigDict(from_attributes=True)

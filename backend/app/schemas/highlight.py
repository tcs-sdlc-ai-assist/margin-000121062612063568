from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_validator


class HighlightCreate(BaseModel):
    text: str
    page: int | None = None

    model_config = ConfigDict(from_attributes=True)

    @field_validator("text")
    @classmethod
    def validate_text_length(cls, v: str) -> str:
        if len(v) > 500:
            raise ValueError("text must be at most 500 characters")
        return v


class HighlightResponse(BaseModel):
    highlight_id: int
    entry_id: int
    text: str
    page: int | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

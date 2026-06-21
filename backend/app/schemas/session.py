from datetime import datetime

from pydantic import BaseModel, ConfigDict


class SessionCreate(BaseModel):
    entry_id: int
    current_page: int | None = None
    pages_read: int | None = None
    minutes: int | None = None

    model_config = ConfigDict(from_attributes=True)


class SessionResponse(BaseModel):
    session_id: int
    entry_id: int
    current_page: int | None
    pages_read: int | None
    minutes: int | None
    logged_at: datetime

    model_config = ConfigDict(from_attributes=True)

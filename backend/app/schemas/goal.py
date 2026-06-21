from datetime import datetime

from pydantic import BaseModel, ConfigDict


class GoalUpdate(BaseModel):
    books_target: int | None = None
    pages_target: int | None = None

    model_config = ConfigDict(from_attributes=True)


class GoalResponse(BaseModel):
    goal_id: int
    user_id: int
    year: int
    books_target: int | None
    pages_target: int | None
    created_at: datetime
    updated_at: datetime | None

    model_config = ConfigDict(from_attributes=True)

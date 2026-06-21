from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, field_validator


class ReminderPreferenceRequest(BaseModel):
    reminder_hour: int
    reminder_method: Literal["email", "web_push"]

    model_config = ConfigDict(from_attributes=True)

    @field_validator("reminder_hour")
    @classmethod
    def validate_reminder_hour(cls, v: int) -> int:
        if v < 0 or v > 23:
            raise ValueError("reminder_hour must be between 0 and 23")
        return v


class ReminderPreferenceResponse(BaseModel):
    reminder_hour: int
    reminder_method: str
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

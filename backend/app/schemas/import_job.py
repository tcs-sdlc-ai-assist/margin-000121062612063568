from pydantic import BaseModel, ConfigDict


class ImportResponse(BaseModel):
    job_id: int
    status: str
    imported_count: int = 0
    skipped_count: int = 0
    error_message: str | None = None

    model_config = ConfigDict(from_attributes=True)

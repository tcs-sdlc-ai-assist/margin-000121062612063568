from pydantic import BaseModel, ConfigDict


class StatsResponse(BaseModel):
    books_count: int
    pages_count: int
    genres: list[dict]
    ratings_distribution: list[dict]
    streak_data: list[dict]
    goal_progress: dict | None

    model_config = ConfigDict(from_attributes=True)


class YearInReviewResponse(BaseModel):
    year: int
    books_count: int
    pages_count: int
    top_genres: list[str]
    average_rating: float | None
    highlights_count: int
    streak_days: int

    model_config = ConfigDict(from_attributes=True)

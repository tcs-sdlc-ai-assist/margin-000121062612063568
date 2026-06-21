from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/api/health", response_model=dict)
async def health_check() -> dict:
    return {"status": "ok", "version": "1.0.0"}

from typing import Any


def paginated_response(
    items: list[Any],
    total: int,
    page: int,
    page_size: int,
) -> dict[str, Any]:
    """Wrap a list of items into a standard paginated envelope."""
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
    }

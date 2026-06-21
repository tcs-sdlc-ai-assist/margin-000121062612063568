import asyncio
import logging
import time
from typing import Any

import httpx

from app.schemas.book import BookSearchResult

logger = logging.getLogger(__name__)

_CACHE_TTL_SECONDS = 24 * 60 * 60  # 24 hours
_MAX_RETRIES = 3

_cache: dict[str, tuple[float, dict[str, Any]]] = {}


def _cache_key(query: str, page: int, page_size: int) -> str:
    return f"{query.lower().strip()}:{page}:{page_size}"


def _get_cached(key: str) -> dict[str, Any] | None:
    entry = _cache.get(key)
    if entry is None:
        return None
    ts, data = entry
    if time.time() - ts > _CACHE_TTL_SECONDS:
        _cache.pop(key, None)
        return None
    return data


def _set_cached(key: str, data: dict[str, Any]) -> None:
    _cache[key] = (time.time(), data)


class BookSearchService:
    async def search(
        self, query: str, page: int = 1, page_size: int = 20
    ) -> dict[str, Any]:
        key = _cache_key(query, page, page_size)
        cached = _get_cached(key)
        if cached is not None:
            return cached

        offset = (page - 1) * page_size

        results = await self._try_open_library(query, page_size, offset)
        if results is None:
            results = await self._try_google_books(query, page_size, offset)

        if results is None:
            results = {
                "results": [],
                "total": 0,
                "page": page,
                "page_size": page_size,
            }

        results["page"] = page
        results["page_size"] = page_size

        _set_cached(key, results)
        return results

    async def _try_open_library(
        self, query: str, page_size: int, offset: int
    ) -> dict[str, Any] | None:
        url = "https://openlibrary.org/search.json"
        params = {"q": query, "limit": page_size, "offset": offset}

        data = await self._fetch_with_retry(url, params)
        if data is None:
            return None

        try:
            books: list[dict[str, Any]] = []
            for doc in data.get("docs", []):
                author_names = doc.get("author_name", [])
                author = author_names[0] if author_names else "Unknown"
                cover_id = doc.get("cover_i")
                cover_url = (
                    f"https://covers.openlibrary.org/b/id/{cover_id}-M.jpg"
                    if cover_id
                    else None
                )
                result = BookSearchResult(
                    book_id=f"ol:{doc.get('key', '')}",
                    title=doc.get("title", "Unknown"),
                    author=author,
                    cover_url=cover_url,
                    total_pages=doc.get("number_of_pages_median"),
                    source="openlibrary",
                )
                books.append(result.model_dump())

            return {
                "results": books,
                "total": data.get("numFound", 0),
            }
        except Exception:
            logger.exception("Failed to parse Open Library response")
            return None

    async def _try_google_books(
        self, query: str, page_size: int, offset: int
    ) -> dict[str, Any] | None:
        url = "https://www.googleapis.com/books/v1/volumes"
        params = {"q": query, "maxResults": page_size, "startIndex": offset}

        data = await self._fetch_with_retry(url, params)
        if data is None:
            return None

        try:
            books: list[dict[str, Any]] = []
            for item in data.get("items", []):
                info = item.get("volumeInfo", {})
                authors = info.get("authors", [])
                author = authors[0] if authors else "Unknown"
                image_links = info.get("imageLinks", {})
                cover_url = image_links.get("thumbnail")
                result = BookSearchResult(
                    book_id=f"gb:{item.get('id', '')}",
                    title=info.get("title", "Unknown"),
                    author=author,
                    cover_url=cover_url,
                    total_pages=info.get("pageCount"),
                    source="googlebooks",
                )
                books.append(result.model_dump())

            return {
                "results": books,
                "total": data.get("totalItems", 0),
            }
        except Exception:
            logger.exception("Failed to parse Google Books response")
            return None

    async def _fetch_with_retry(
        self, url: str, params: dict[str, Any]
    ) -> dict[str, Any] | None:
        for attempt in range(_MAX_RETRIES):
            try:
                async with httpx.AsyncClient(timeout=10.0) as client:
                    response = await client.get(url, params=params)
                    response.raise_for_status()
                    return response.json()
            except Exception:
                if attempt < _MAX_RETRIES - 1:
                    wait = 2 ** attempt
                    logger.warning(
                        "Retry %d/%d for %s (waiting %ds)",
                        attempt + 1,
                        _MAX_RETRIES,
                        url,
                        wait,
                    )
                    await asyncio.sleep(wait)
                else:
                    logger.exception(
                        "All %d retries exhausted for %s", _MAX_RETRIES, url
                    )
        return None

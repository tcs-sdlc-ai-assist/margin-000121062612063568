# Margin — API Contract

> **Single source of truth** for the Margin frontend ↔ backend API surface.
> Both tiers MUST conform to this document. Any change here requires a
> coordinated update on both sides.

---

## 1. General Conventions

### 1.1 Base Path

All endpoints are prefixed with `/api`. No trailing slashes on any endpoint.

```
✅  /api/library
❌  /api/library/
```

### 1.2 Authentication

| Item | Value |
|---|---|
| **Scheme** | `Authorization: Bearer <JWT>` |
| **Algorithm** | HS256 (signed, never unsigned) |
| **Token storage (frontend)** | `localStorage.getItem('authToken')` |
| **Token lifetime** | 3 600 s (1 hour) |
| **Refresh strategy** | Re-login (no refresh-token endpoint in v1) |

Public (unauthenticated) endpoints: `/api/auth/register`, `/api/auth/login`, `/api/health`, `/api/books/search`.

All other endpoints require a valid `Authorization: Bearer <token>` header and return **401 Unauthorized** when the token is missing, expired, or invalid.

### 1.3 Pagination Shape

Every list endpoint that supports pagination returns the **same wrapper**:

```jsonc
{
  "items": [ /* array of resource objects */ ],
  "total": 42,       // total matching records
  "page": 1,         // current 1-based page
  "page_size": 20    // items per page (max 100)
}
```

| Param | Type | Default | Constraints |
|---|---|---|---|
| `page` | int | `1` | ≥ 1 |
| `page_size` | int | `20` | 1 – 100 |

The backend rejects `page_size > 100` with **422 Unprocessable Entity**. The frontend MUST NOT request a `page_size` larger than 100.

### 1.4 Frontend Environment Variable

| Variable | Dev Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000` | Base URL for all API calls |

Usage in the frontend:

```js
const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';
const url = `${BASE}/api/library`;
```

### 1.5 Error Response Shape

All non-2xx responses return:

```jsonc
{
  "detail": "Human-readable error message"
}
```

Validation errors (422) may include field-level detail:

```jsonc
{
  "detail": [
    { "loc": ["body", "email"], "msg": "field required", "type": "value_error.missing" }
  ]
}
```

### 1.6 Common Status Codes

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | No Content (successful delete) |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized (missing or invalid token) |
| 404 | Not Found |
| 409 | Conflict (duplicate resource) |
| 422 | Unprocessable Entity (schema / constraint violation) |
| 500 | Internal Server Error |

---

## 2. Endpoints

### 2.1 Health

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | No | Liveness / readiness probe |

**Response `200`**

```json
{
  "status": "ok",
  "version": "1.0.0"
}
```

---

### 2.2 Auth

#### POST `/api/auth/register`

Register a new user account.

| Detail | Value |
|---|---|
| **Auth** | No |
| **Success** | `201 Created` |
| **Errors** | `400` validation, `409` email already exists |

**Request Body**

```json
{
  "email": "user@example.com",
  "password": "StrongPass123!"
}
```

**Response `201`**

```json
{
  "user_id": 1,
  "email": "user@example.com"
}
```

---

#### POST `/api/auth/login`

Authenticate and receive a JWT.

| Detail | Value |
|---|---|
| **Auth** | No |
| **Success** | `200 OK` |
| **Errors** | `401` invalid credentials |

**Request Body**

```json
{
  "email": "user@example.com",
  "password": "StrongPass123!"
}
```

**Response `200`**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

---

#### POST `/api/auth/logout`

Client-side token removal. The backend acknowledges the request; the frontend clears `localStorage('authToken')`.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |

**Request Body**

```json
{}
```

**Response `200`**

```json
{
  "message": "Logged out successfully"
}
```

---

#### GET `/api/auth/me`

Return the currently authenticated user's profile.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |
| **Errors** | `401` unauthorized |

**Response `200`**

```json
{
  "user_id": 1,
  "email": "user@example.com",
  "created_at": "2026-01-15T10:30:00Z"
}
```

---

### 2.3 Reminders

#### GET `/api/reminders/preferences`

Get the current user's reminder preferences.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |
| **Errors** | `401` unauthorized |

**Response `200`**

```json
{
  "reminder_hour": 20,
  "reminder_method": "email"
}
```

---

#### POST `/api/reminders/preferences`

Set or update the current user's reminder preferences.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |
| **Errors** | `400` validation error |

**Request Body**

```json
{
  "reminder_hour": 21,
  "reminder_method": "web_push"
}
```

| Field | Type | Constraints |
|---|---|---|
| `reminder_hour` | int | 0 – 23 |
| `reminder_method` | string | `"email"` or `"web_push"` |

**Response `200`**

```json
{
  "reminder_hour": 21,
  "reminder_method": "web_push"
}
```

---

### 2.4 Books

#### GET `/api/books/search`

Search for books via Open Library / Google Books.

| Detail | Value |
|---|---|
| **Auth** | No |
| **Success** | `200 OK` |

**Query Parameters**

| Param | Type | Default | Description |
|---|---|---|---|
| `q` | string | *(required)* | Search query |
| `page` | int | `1` | Page number |
| `page_size` | int | `20` | Results per page (max 100) |

**Response `200` — `PaginatedResponse<BookSearchResult>`**

```json
{
  "items": [
    {
      "book_id": "OL12345M",
      "title": "Dune",
      "author": "Frank Herbert",
      "cover_url": "https://covers.openlibrary.org/b/id/123456-L.jpg",
      "source": "openlibrary",
      "publish_year": 1965,
      "isbn": "9780441172719",
      "total_pages": 412
    }
  ],
  "total": 87,
  "page": 1,
  "page_size": 20
}
```

---

### 2.5 Library

#### GET `/api/library`

List the current user's library entries with optional filters.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |

**Query Parameters**

| Param | Type | Default | Description |
|---|---|---|---|
| `shelf` | string | *(none)* | Filter by shelf name |
| `tag` | string | *(none)* | Filter by tag |
| `search` | string | *(none)* | Keyword search (title / author) |
| `page` | int | `1` | Page number |
| `page_size` | int | `20` | Results per page (max 100) |

**Response `200` — `PaginatedResponse<LibraryEntryResponse>`**

```json
{
  "items": [
    {
      "entry_id": "abc123",
      "book": {
        "book_id": "OL12345M",
        "title": "Dune",
        "author": "Frank Herbert",
        "cover_url": "https://covers.openlibrary.org/b/id/123456-L.jpg",
        "total_pages": 412
      },
      "shelf": "Reading",
      "custom_shelf": "Sci-Fi Classics",
      "tags": ["sci-fi", "space"],
      "notes": "Started reading for book club.",
      "rating": null,
      "progress": 120,
      "created_at": "2026-06-01T12:00:00Z",
      "updated_at": "2026-06-10T18:30:00Z"
    }
  ],
  "total": 42,
  "page": 1,
  "page_size": 20
}
```

---

#### POST `/api/library`

Add a book to the user's library.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `201 Created` |
| **Errors** | `400` validation, `409` duplicate entry |

**Request Body**

```json
{
  "book_id": "OL12345M",
  "shelf": "Reading",
  "custom_shelf": "Sci-Fi Classics",
  "tags": ["sci-fi", "space"],
  "notes": "Started reading for book club."
}
```

| Field | Type | Required | Constraints |
|---|---|---|---|
| `book_id` | string | Yes | Must reference a known book |
| `shelf` | string | Yes | `"Want to Read"`, `"Reading"`, or `"Finished"` |
| `custom_shelf` | string | No | Free-text shelf name |
| `tags` | string[] | No | Max 10 tags |
| `notes` | string | No | Max 2 000 characters |

**Response `201` — `LibraryEntryResponse`**

*(Same shape as a single item in the library list above.)*

---

#### GET `/api/library/{entryId}`

Get a single library entry by ID.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |
| **Errors** | `404` not found |

**Response `200` — `LibraryEntryResponse`**

*(Same shape as a single item in the library list.)*

---

#### PATCH `/api/library/{entryId}`

Update fields on a library entry.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |
| **Errors** | `404` not found |

**Request Body** *(all fields optional)*

```json
{
  "shelf": "Finished",
  "custom_shelf": null,
  "tags": ["sci-fi", "classic"],
  "notes": "Loved it.",
  "rating": 5
}
```

| Field | Type | Constraints |
|---|---|---|
| `shelf` | string | `"Want to Read"`, `"Reading"`, or `"Finished"` |
| `custom_shelf` | string \| null | Free-text |
| `tags` | string[] | Max 10 |
| `notes` | string | Max 2 000 characters |
| `rating` | int \| null | 1 – 5 |

**Response `200` — `LibraryEntryResponse`**

---

#### DELETE `/api/library/{entryId}`

Remove a library entry.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `204 No Content` |
| **Errors** | `404` not found |

No response body.

---

### 2.6 Highlights

#### GET `/api/library/{entryId}/highlights`

List all highlights for a library entry.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |

**Response `200` — `HighlightResponse[]`**

```json
[
  {
    "highlight_id": "hl456",
    "entry_id": "abc123",
    "text": "Fear is the mind-killer.",
    "page": 15,
    "created_at": "2026-06-01T21:05:00Z"
  }
]
```

---

#### POST `/api/library/{entryId}/highlights`

Add a highlight to a library entry.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `201 Created` |

**Request Body**

```json
{
  "text": "Fear is the mind-killer.",
  "page": 15
}
```

| Field | Type | Required | Constraints |
|---|---|---|---|
| `text` | string | Yes | Max 500 characters |
| `page` | int | No | Positive integer |

**Response `201` — `HighlightResponse`**

```json
{
  "highlight_id": "hl456",
  "entry_id": "abc123",
  "text": "Fear is the mind-killer.",
  "page": 15,
  "created_at": "2026-06-01T21:05:00Z"
}
```

---

### 2.7 Sessions

#### GET `/api/sessions`

List reading sessions, optionally filtered by library entry.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |

**Query Parameters**

| Param | Type | Default | Description |
|---|---|---|---|
| `entry_id` | string | *(none)* | Filter by library entry |
| `page` | int | `1` | Page number |
| `page_size` | int | `20` | Results per page (max 100) |

**Response `200` — `PaginatedResponse<SessionResponse>`**

```json
{
  "items": [
    {
      "session_id": "sess789",
      "entry_id": "abc123",
      "current_page": 120,
      "pages_read": 30,
      "minutes": 45,
      "logged_at": "2026-06-01T21:00:00Z"
    }
  ],
  "total": 15,
  "page": 1,
  "page_size": 20
}
```

---

#### POST `/api/sessions`

Log a new reading session.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `201 Created` |

**Request Body**

```json
{
  "entry_id": "abc123",
  "current_page": 120,
  "pages_read": 30,
  "minutes": 45
}
```

| Field | Type | Required | Constraints |
|---|---|---|---|
| `entry_id` | string | Yes | Must reference a valid library entry |
| `current_page` | int | Yes | ≥ 0, ≤ book total_pages |
| `pages_read` | int | Yes | ≥ 0 |
| `minutes` | int | Yes | ≥ 0 |

**Response `201` — `SessionResponse`**

```json
{
  "session_id": "sess789",
  "entry_id": "abc123",
  "current_page": 120,
  "pages_read": 30,
  "minutes": 45,
  "logged_at": "2026-06-01T21:00:00Z"
}
```

---

### 2.8 Goals

#### GET `/api/goals/{year}`

Get the reading goal for a given year.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |
| **Errors** | `404` no goal set for that year |

**Response `200` — `GoalResponse`**

```json
{
  "goal_id": "goal001",
  "year": 2026,
  "books_target": 24,
  "pages_target": 8000,
  "books_read": 12,
  "pages_read": 4200,
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-06-15T10:00:00Z"
}
```

---

#### PATCH `/api/goals/{year}`

Create or update (upsert) the reading goal for a given year.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |

**Request Body** *(all fields optional)*

```json
{
  "books_target": 30,
  "pages_target": 10000
}
```

| Field | Type | Constraints |
|---|---|---|
| `books_target` | int | ≥ 0 |
| `pages_target` | int | ≥ 0 |

**Response `200` — `GoalResponse`**

*(Same shape as GET response above.)*

---

### 2.9 Stats

#### GET `/api/stats`

Aggregated reading statistics for the current user.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |

**Response `200` — `StatsResponse`**

```json
{
  "total_books": 42,
  "total_pages": 14500,
  "total_minutes": 8700,
  "books_by_month": [
    { "month": "2026-01", "count": 3 },
    { "month": "2026-02", "count": 5 }
  ],
  "pages_by_month": [
    { "month": "2026-01", "count": 980 },
    { "month": "2026-02", "count": 1450 }
  ],
  "genre_distribution": [
    { "genre": "sci-fi", "count": 12 },
    { "genre": "fantasy", "count": 8 }
  ],
  "rating_distribution": [
    { "rating": 5, "count": 10 },
    { "rating": 4, "count": 15 },
    { "rating": 3, "count": 8 },
    { "rating": 2, "count": 3 },
    { "rating": 1, "count": 1 }
  ],
  "current_streak": 7,
  "longest_streak": 21,
  "streak_heatmap": [
    { "date": "2026-06-01", "pages": 30 },
    { "date": "2026-06-02", "pages": 45 }
  ]
}
```

---

### 2.10 Import

#### POST `/api/import/goodreads`

Import reading history from a Goodreads CSV export.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Content-Type** | `multipart/form-data` |
| **Success** | `200 OK` |
| **Errors** | `400` invalid file / parse error |

**Request**

Multipart form with a single file field named `file`. Max file size: 10 MB. Must be a valid CSV.

**Response `200` — `ImportResponse`**

```json
{
  "imported": 45,
  "skipped": 3,
  "errors": [
    { "row": 12, "reason": "Missing title" }
  ]
}
```

---

### 2.11 Year in Review

#### GET `/api/year-in-review`

Generate a year-in-review summary for the specified year.

| Detail | Value |
|---|---|
| **Auth** | Yes |
| **Success** | `200 OK` |

**Query Parameters**

| Param | Type | Default | Description |
|---|---|---|---|
| `year` | int | *(current year)* | The year to summarize |

**Response `200` — `YearInReviewResponse`**

```json
{
  "year": 2026,
  "total_books": 24,
  "total_pages": 8400,
  "total_minutes": 5040,
  "top_genres": ["sci-fi", "fantasy", "history"],
  "top_rated_books": [
    {
      "book_id": "OL12345M",
      "title": "Dune",
      "author": "Frank Herbert",
      "rating": 5
    }
  ],
  "average_rating": 4.2,
  "longest_streak": 21,
  "highlights_count": 87,
  "favorite_highlight": {
    "text": "Fear is the mind-killer.",
    "book_title": "Dune"
  }
}
```

---

## 3. Type Reference

### BookSearchResult

| Field | Type | Nullable |
|---|---|---|
| `book_id` | string | No |
| `title` | string | No |
| `author` | string | No |
| `cover_url` | string | Yes |
| `source` | string | No |
| `publish_year` | int | Yes |
| `isbn` | string | Yes |
| `total_pages` | int | Yes |

### LibraryEntryResponse

| Field | Type | Nullable |
|---|---|---|
| `entry_id` | string | No |
| `book` | object | No |
| `book.book_id` | string | No |
| `book.title` | string | No |
| `book.author` | string | No |
| `book.cover_url` | string | Yes |
| `book.total_pages` | int | Yes |
| `shelf` | string | No |
| `custom_shelf` | string | Yes |
| `tags` | string[] | No (default `[]`) |
| `notes` | string | Yes |
| `rating` | int | Yes |
| `progress` | int | Yes |
| `created_at` | string (ISO 8601) | No |
| `updated_at` | string (ISO 8601) | Yes |

### HighlightResponse

| Field | Type | Nullable |
|---|---|---|
| `highlight_id` | string | No |
| `entry_id` | string | No |
| `text` | string | No |
| `page` | int | Yes |
| `created_at` | string (ISO 8601) | No |

### SessionResponse

| Field | Type | Nullable |
|---|---|---|
| `session_id` | string | No |
| `entry_id` | string | No |
| `current_page` | int | No |
| `pages_read` | int | No |
| `minutes` | int | No |
| `logged_at` | string (ISO 8601) | No |

### GoalResponse

| Field | Type | Nullable |
|---|---|---|
| `goal_id` | string | No |
| `year` | int | No |
| `books_target` | int | Yes |
| `pages_target` | int | Yes |
| `books_read` | int | No |
| `pages_read` | int | No |
| `created_at` | string (ISO 8601) | No |
| `updated_at` | string (ISO 8601) | Yes |

### StatsResponse

| Field | Type | Nullable |
|---|---|---|
| `total_books` | int | No |
| `total_pages` | int | No |
| `total_minutes` | int | No |
| `books_by_month` | `{ month, count }[]` | No |
| `pages_by_month` | `{ month, count }[]` | No |
| `genre_distribution` | `{ genre, count }[]` | No |
| `rating_distribution` | `{ rating, count }[]` | No |
| `current_streak` | int | No |
| `longest_streak` | int | No |
| `streak_heatmap` | `{ date, pages }[]` | No |

### ImportResponse

| Field | Type | Nullable |
|---|---|---|
| `imported` | int | No |
| `skipped` | int | No |
| `errors` | `{ row, reason }[]` | No (default `[]`) |

### YearInReviewResponse

| Field | Type | Nullable |
|---|---|---|
| `year` | int | No |
| `total_books` | int | No |
| `total_pages` | int | No |
| `total_minutes` | int | No |
| `top_genres` | string[] | No |
| `top_rated_books` | object[] | No |
| `average_rating` | float | No |
| `longest_streak` | int | No |
| `highlights_count` | int | No |
| `favorite_highlight` | object | Yes |

---

## 4. Quick-Reference Endpoint Table

| Method | Path | Auth | Success | Errors |
|---|---|---|---|---|
| `GET` | `/api/health` | No | 200 | — |
| `POST` | `/api/auth/register` | No | 201 | 400, 409 |
| `POST` | `/api/auth/login` | No | 200 | 401 |
| `POST` | `/api/auth/logout` | Yes | 200 | — |
| `GET` | `/api/auth/me` | Yes | 200 | 401 |
| `GET` | `/api/reminders/preferences` | Yes | 200 | 401 |
| `POST` | `/api/reminders/preferences` | Yes | 200 | 400 |
| `GET` | `/api/books/search` | No | 200 | — |
| `GET` | `/api/library` | Yes | 200 | — |
| `POST` | `/api/library` | Yes | 201 | 400, 409 |
| `GET` | `/api/library/{entryId}` | Yes | 200 | 404 |
| `PATCH` | `/api/library/{entryId}` | Yes | 200 | 404 |
| `DELETE` | `/api/library/{entryId}` | Yes | 204 | 404 |
| `GET` | `/api/library/{entryId}/highlights` | Yes | 200 | — |
| `POST` | `/api/library/{entryId}/highlights` | Yes | 201 | — |
| `GET` | `/api/sessions` | Yes | 200 | — |
| `POST` | `/api/sessions` | Yes | 201 | — |
| `GET` | `/api/goals/{year}` | Yes | 200 | 404 |
| `PATCH` | `/api/goals/{year}` | Yes | 200 | — |
| `GET` | `/api/stats` | Yes | 200 | — |
| `POST` | `/api/import/goodreads` | Yes | 200 | 400 |
| `GET` | `/api/year-in-review` | Yes | 200 | — |

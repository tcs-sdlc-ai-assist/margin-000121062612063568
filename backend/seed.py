import asyncio
import datetime as dt

from sqlalchemy import select

from app.core.database import async_session, init_db
from app.core.security import get_password_hash
from app.models.book import Book
from app.models.goal import Goal
from app.models.highlight import Highlight
from app.models.library_entry import LibraryEntry
from app.models.session import ReadingSession
from app.models.user import User


async def main() -> None:
    await init_db()

    async with async_session() as db:
        # Check if demo user already exists
        result = await db.execute(select(User).where(User.email == "demo@margin.app"))
        existing = result.scalars().first()
        if existing is not None:
            print("Seed data already exists — skipping.")
            return

        # --- Demo user ---
        user = User(
            email="demo@margin.app",
            password_hash=get_password_hash("margin123"),
        )
        db.add(user)
        await db.flush()

        # --- Books ---
        books = [
            Book(
                title="Atomic Habits",
                author="James Clear",
                total_pages=320,
                source="manual",
            ),
            Book(
                title="Deep Work",
                author="Cal Newport",
                total_pages=296,
                source="manual",
            ),
            Book(
                title="The Design of Everyday Things",
                author="Don Norman",
                total_pages=368,
                source="manual",
            ),
            Book(
                title="Sapiens: A Brief History of Humankind",
                author="Yuval Noah Harari",
                total_pages=443,
                source="manual",
            ),
            Book(
                title="Thinking, Fast and Slow",
                author="Daniel Kahneman",
                total_pages=499,
                source="manual",
            ),
        ]
        db.add_all(books)
        await db.flush()

        # --- Library entries ---
        entry_1 = LibraryEntry(
            user_id=user.id,
            book_id=books[0].book_id,
            shelf="Finished",
            rating=5,
            progress=320,
            finished_at=dt.datetime(2025, 3, 15, tzinfo=dt.timezone.utc),
            tags=["self-help", "habits"],
        )
        entry_2 = LibraryEntry(
            user_id=user.id,
            book_id=books[1].book_id,
            shelf="Currently Reading",
            progress=150,
            tags=["productivity"],
        )
        entry_3 = LibraryEntry(
            user_id=user.id,
            book_id=books[2].book_id,
            shelf="Want to Read",
            tags=["design", "ux"],
        )
        entry_4 = LibraryEntry(
            user_id=user.id,
            book_id=books[3].book_id,
            shelf="Finished",
            rating=4,
            progress=443,
            finished_at=dt.datetime(2025, 1, 20, tzinfo=dt.timezone.utc),
            tags=["history", "non-fiction"],
        )
        entry_5 = LibraryEntry(
            user_id=user.id,
            book_id=books[4].book_id,
            shelf="Currently Reading",
            progress=200,
            tags=["psychology"],
        )
        db.add_all([entry_1, entry_2, entry_3, entry_4, entry_5])
        await db.flush()

        # --- Reading sessions ---
        sessions = [
            ReadingSession(
                entry_id=entry_1.entry_id,
                current_page=100,
                pages_read=100,
                minutes=60,
            ),
            ReadingSession(
                entry_id=entry_1.entry_id,
                current_page=250,
                pages_read=150,
                minutes=90,
            ),
            ReadingSession(
                entry_id=entry_1.entry_id,
                current_page=320,
                pages_read=70,
                minutes=45,
            ),
            ReadingSession(
                entry_id=entry_2.entry_id,
                current_page=80,
                pages_read=80,
                minutes=50,
            ),
            ReadingSession(
                entry_id=entry_2.entry_id,
                current_page=150,
                pages_read=70,
                minutes=40,
            ),
        ]
        db.add_all(sessions)
        await db.flush()

        # --- Highlights ---
        highlights = [
            Highlight(
                entry_id=entry_1.entry_id,
                text="You do not rise to the level of your goals. You fall to the level of your systems.",
                page=27,
            ),
            Highlight(
                entry_id=entry_1.entry_id,
                text="Every action you take is a vote for the type of person you wish to become.",
                page=38,
            ),
            Highlight(
                entry_id=entry_2.entry_id,
                text="Who you are, what you think, feel, and do, what you love — is the sum of what you focus on.",
                page=14,
            ),
        ]
        db.add_all(highlights)
        await db.flush()

        # --- Goal for current year ---
        current_year = dt.datetime.now(dt.timezone.utc).year
        goal = Goal(
            user_id=user.id,
            year=current_year,
            books_target=24,
            pages_target=7000,
        )
        db.add(goal)

        await db.commit()

    print("Seed data created successfully!")
    print("  Demo user: demo@margin.app / margin123")


if __name__ == "__main__":
    asyncio.run(main())

import logging
from typing import Optional

from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.reminder import ReminderPreferenceRepository

logger = logging.getLogger(__name__)

_scheduler_instance: Optional["ReminderScheduler"] = None


class ReminderScheduler:
    def __init__(self) -> None:
        self.scheduler = BackgroundScheduler()

    def start(self) -> None:
        if not self.scheduler.running:
            self.scheduler.start()
            logger.info("Reminder scheduler started")

    def shutdown(self) -> None:
        if self.scheduler.running:
            self.scheduler.shutdown(wait=False)
            logger.info("Reminder scheduler shut down")

    def schedule_reminder(
        self, user_id: int, hour: int, method: str
    ) -> None:
        job_id = f"reminder_{user_id}"

        existing = self.scheduler.get_job(job_id)
        if existing is not None:
            self.scheduler.remove_job(job_id)

        self.scheduler.add_job(
            self._send_reminder,
            trigger=CronTrigger(hour=hour),
            id=job_id,
            args=[user_id, method],
            replace_existing=True,
        )
        logger.info(
            "Scheduled reminder for user %d at hour %d via %s",
            user_id,
            hour,
            method,
        )

    def remove_reminder(self, user_id: int) -> None:
        job_id = f"reminder_{user_id}"
        existing = self.scheduler.get_job(job_id)
        if existing is not None:
            self.scheduler.remove_job(job_id)
            logger.info("Removed reminder for user %d", user_id)

    async def reschedule_all(self, db: AsyncSession) -> None:
        repo = ReminderPreferenceRepository(db)
        preferences = await repo.get_all()
        for pref in preferences:
            self.schedule_reminder(
                user_id=pref.user_id,
                hour=pref.reminder_hour,
                method=pref.reminder_method,
            )
        logger.info("Rescheduled %d reminders", len(preferences))

    @staticmethod
    def _send_reminder(user_id: int, method: str) -> None:
        logger.info("Reminder sent to user %d via %s", user_id, method)


def get_scheduler() -> ReminderScheduler:
    global _scheduler_instance
    if _scheduler_instance is None:
        _scheduler_instance = ReminderScheduler()
    return _scheduler_instance

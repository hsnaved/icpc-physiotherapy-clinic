
import logging

from apscheduler.schedulers.background import BackgroundScheduler

from app.db.session import SessionLocal
from app.services.booking_service import expire_pending_bookings


logger = logging.getLogger(__name__)

scheduler = BackgroundScheduler(timezone="UTC")


def run_pending_booking_expiry():
    db = SessionLocal()

    try:
        expired_count = expire_pending_bookings(db)

        if expired_count:
            logger.info(
                "Expired %s pending bookings.",
                expired_count,
            )

    except Exception:
        logger.exception(
            "Pending booking expiry job failed."
        )

    finally:
        db.close()


def start_booking_scheduler():
    if not scheduler.running:
        scheduler.add_job(
            run_pending_booking_expiry,
            trigger="interval",
            minutes=1,
            id="pending_booking_expiry",
            replace_existing=True,
            max_instances=1,
            coalesce=True,
        )

        scheduler.start()
        logger.info("Booking scheduler started.")


def stop_booking_scheduler():
    if scheduler.running:
        scheduler.shutdown(wait=False)
        logger.info("Booking scheduler stopped.")

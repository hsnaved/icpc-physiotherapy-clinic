"""ICPC physiotherapy clinic backend module: app > services > booking scheduler.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


import logging

from apscheduler.schedulers.background import BackgroundScheduler

from app.db.session import SessionLocal
from app.services.booking_service import expire_pending_bookings


logger = logging.getLogger(__name__)

scheduler = BackgroundScheduler(timezone="UTC")


def run_pending_booking_expiry():
    """Run pending booking expiry.

    Returns:
        The result produced by this operation.
    """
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
    """Start booking scheduler.

    Returns:
        The result produced by this operation.
    """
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
    """Stop booking scheduler.

    Returns:
        The result produced by this operation.
    """
    if scheduler.running:
        scheduler.shutdown(wait=False)
        logger.info("Booking scheduler stopped.")

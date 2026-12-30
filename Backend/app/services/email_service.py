"""ICPC physiotherapy clinic backend module: app > services > email service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


import html
import json
import logging
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from app.core.config import settings


logger = logging.getLogger(__name__)

RESEND_API_URL = "https://api.resend.com/emails"


def send_email(
    recipient: str,
    subject: str,
    html_content: str,
) -> bool:
    """Send a transactional email through the Resend API."""

    if not settings.resend_api_key:
        logger.error("Resend API key is not configured.")
        return False

    payload = {
        "from": settings.email_from,
        "to": [recipient],
        "subject": subject,
        "html": html_content,
    }

    request = Request(
        RESEND_API_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
        "Authorization": f"Bearer {settings.resend_api_key}",
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "ICPC-Backend/1.0",
        },
        method="POST",
    )

    try:
        with urlopen(request, timeout=15) as response:
            return 200 <= response.status < 300

    except HTTPError as error:
        error_body = error.read().decode("utf-8", errors="replace")

        logger.error(
            "Resend rejected the email request. HTTP status: %s | Response: %s",
            error.code,
            error_body,
        )
        return False

    except (URLError, TimeoutError, OSError):
        logger.exception("Unable to deliver email through Resend.")
        return False


def send_verification_email(
    recipient: str,
    full_name: str,
    code: str,
) -> bool:
    """Send the six-digit email verification code."""

    safe_name = html.escape(full_name)

    content = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Verify your email address</h2>

        <p>Hello {safe_name},</p>

        <p>
            Thank you for registering with IndoCanadian Physiotherapy Clinic.
            Please use the verification code below to verify your email address.
        </p>

        <div style="
            font-size: 30px;
            font-weight: bold;
            letter-spacing: 8px;
            padding: 20px;
            text-align: center;
            background: #f3f6fa;
        ">
            {code}
        </div>

        <p>This code expires in 10 minutes.</p>

        <p>
            If you did not request this verification,
            please ignore this email.
        </p>

        <p>IndoCanadian Physiotherapy Clinic</p>
    </div>
    """

    return send_email(
        recipient=recipient,
        subject="Verify your ICPC account",
        html_content=content,
    )


def send_welcome_email(
    recipient: str,
    full_name: str,
) -> bool:
    """Send the welcome email after successful account verification."""

    safe_name = html.escape(full_name)

    content = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Welcome to IndoCanadian Physiotherapy Clinic!</h2>

        <p>Dear {safe_name},</p>

        <p>
            Your account has been successfully verified.
            We are delighted to welcome you to our clinic.
        </p>

        <p>You can now:</p>

        <ul>
            <li>Book physiotherapy appointments.</li>
            <li>Manage your upcoming appointments.</li>
            <li>View your appointment history.</li>
            <li>Stay updated with your appointment schedule.</li>
        </ul>

        <p>
            We look forward to supporting you on your recovery journey.
        </p>

        <p>
            Warm regards,<br>
            <strong>IndoCanadian Physiotherapy Clinic Team</strong>
        </p>
    </div>
    """

    return send_email(
        recipient=recipient,
        subject="Welcome to IndoCanadian Physiotherapy Clinic!",
        html_content=content,
    )

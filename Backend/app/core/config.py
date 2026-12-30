"""ICPC physiotherapy clinic backend module: app > core > config.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Data model or API component named Settings, based on BaseSettings.

    Attributes:
        app_name (str): Stores the app name value for this component.
        environment (str): Stores the environment value for this component.
        database_url (str): Stores the database url value for this component.
        secret_key (str): Stores the secret key value for this component.
        access_token_expire_minutes (int): Stores the access token expire minutes value for this component.
        resend_api_key (str | None): Stores the resend api key value for this component.
        email_from (str): Stores the email from value for this component.
        google_client_id (str | None): Stores the google client id value for this component.
        clinic_timezone (str): Stores the clinic timezone value for this component.
    """
    app_name: str = "IndoCanadian Physiotherapy Clinic"
    environment: str = "development"
    database_url: str
    secret_key: str
    access_token_expire_minutes: int = 120

    # Email delivery configuration.
    resend_api_key: str | None = None
    email_from: str = "saidevansh023@gmail.com"

    # Google authentication.
    google_client_id: str | None = "1054308946243-mskuo27mqjve7207si1ihr9kj2f5afjb.apps.googleusercontent.com"

    clinic_timezone: str = "Asia/Kolkata"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()

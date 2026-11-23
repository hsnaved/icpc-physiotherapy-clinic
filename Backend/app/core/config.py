from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "IndoCanadian Physiotherapy Clinic"
    environment: str = "development"
    database_url: str
    secret_key: str
    access_token_expire_minutes: int = 60
    clinic_timezone: str = "Asia/Kolkata"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()

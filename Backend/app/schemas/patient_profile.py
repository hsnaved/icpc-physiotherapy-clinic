
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class PatientProfileResponse(BaseModel):
    patient_icpc_id: int
    full_name: str
    email: str | None
    phone: str
    age: int
    gender: str

    model_config = ConfigDict(from_attributes=True)


class PatientProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=255)
    phone: str | None = Field(default=None, min_length=7, max_length=20)
    age: int | None = Field(default=None, ge=1, le=120)
    gender: str | None = Field(default=None, min_length=1, max_length=30)

    @field_validator("full_name", "phone", "gender")
    @classmethod
    def clean_string_fields(cls, value: str | None) -> str | None:
        if value is None:
            return None

        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @field_validator("gender")
    @classmethod
    def validate_gender(cls, value: str | None) -> str | None:
        if value is None:
            return None

        normalized = value.lower()

        if normalized not in {"male", "female"}:
            raise ValueError("Gender must be Male or Female")

        return normalized

    @model_validator(mode="after")
    def validate_at_least_one_field(self):
        if not self.model_fields_set:
            raise ValueError("Provide at least one field to update")

        return self

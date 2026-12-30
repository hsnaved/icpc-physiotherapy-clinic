"""ICPC physiotherapy clinic backend module: app > schemas > patient profile.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


class PatientProfileResponse(BaseModel):
    """Data model or API component named PatientProfileResponse, based on BaseModel.

    Attributes:
        patient_icpc_id (int): Stores the patient icpc id value for this component.
        full_name (str): Stores the full name value for this component.
        email (str | None): Stores the email value for this component.
        phone (str): Stores the phone value for this component.
        age (int): Stores the age value for this component.
        gender (str): Stores the gender value for this component.
    """
    patient_icpc_id: int
    full_name: str
    email: str | None
    phone: str
    age: int
    gender: str

    model_config = ConfigDict(from_attributes=True)


class PatientProfileComplete(BaseModel):
    """Required details for creating a customer's Patient record."""

    full_name: str = Field(min_length=2, max_length=255)
    phone: str = Field(min_length=7, max_length=20)
    age: int = Field(ge=1, le=120)
    gender: str = Field(min_length=1, max_length=30)
    address: str | None = Field(default=None, max_length=1000)

    @field_validator("full_name", "phone", "gender")
    @classmethod
    def clean_string_fields(cls, value: str) -> str:
        """Clean string fields.

        Args:
            value (str): The value value supplied by the caller.

        Returns:
            str: The result produced by this operation.

        Raises:
            ValueError: If the operation cannot complete because of an invalid state or input.
        """
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @field_validator("gender")
    @classmethod
    def validate_gender(cls, value: str) -> str:
        """Validate gender.

        Args:
            value (str): The value value supplied by the caller.

        Returns:
            str: The result produced by this operation.

        Raises:
            ValueError: If the operation cannot complete because of an invalid state or input.
        """
        normalized = value.lower()

        if normalized not in {"male", "female"}:
            raise ValueError("Gender must be Male or Female")

        return normalized

    @field_validator("address")
    @classmethod
    def clean_address(cls, value: str | None) -> str | None:
        """Clean address.

        Args:
            value (str | None): The value value supplied by the caller.

        Returns:
            str | None: The result produced by this operation.
        """
        if value is None:
            return None

        value = value.strip()
        return value or None


class PatientProfileUpdate(BaseModel):
    """Update an existing Patient record."""

    full_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=255,
    )
    phone: str | None = Field(
        default=None,
        min_length=7,
        max_length=20,
    )
    age: int | None = Field(default=None, ge=1, le=120)
    gender: str | None = Field(
        default=None,
        min_length=1,
        max_length=30,
    )

    @field_validator("full_name", "phone", "gender")
    @classmethod
    def clean_string_fields(cls, value: str | None) -> str | None:
        """Clean string fields.

        Args:
            value (str | None): The value value supplied by the caller.

        Returns:
            str | None: The result produced by this operation.

        Raises:
            ValueError: If the operation cannot complete because of an invalid state or input.
        """
        if value is None:
            return None

        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @field_validator("gender")
    @classmethod
    def validate_gender(cls, value: str | None) -> str | None:
        """Validate gender.

        Args:
            value (str | None): The value value supplied by the caller.

        Returns:
            str | None: The result produced by this operation.

        Raises:
            ValueError: If the operation cannot complete because of an invalid state or input.
        """
        if value is None:
            return None

        normalized = value.lower()

        if normalized not in {"male", "female"}:
            raise ValueError("Gender must be Male or Female")

        return normalized

    @model_validator(mode="after")
    def validate_at_least_one_field(self):
        """Validate at least one field.

        Returns:
            The result produced by this operation.

        Raises:
            ValueError: If the operation cannot complete because of an invalid state or input.
        """
        if not self.model_fields_set:
            raise ValueError("Provide at least one field to update")

        return self

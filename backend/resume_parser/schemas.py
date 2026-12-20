
from pydantic import BaseModel, Field


class ResumeExtractionResponse(BaseModel):

    full_name: str = Field(
        description=(
            "Full name of the candidate. "
            "Return an empty string if not found."
        ),
        max_length=150,
    )

    college: str = Field(
        description=(
            "Name of the candidate's current or most recent "
            "college or university. "
            "Return an empty string if not found."
        ),
        max_length=150,
    )

    graduation_year: int | None = Field(
        description=(
            "Actual or expected graduation year. "
            "Return null if not explicitly available."
        ),
        ge=1900,
        le=2100,
    )

    target_role: str = Field(
        description=(
            "Explicitly stated desired job role. "
            "Return an empty string if not found. "
            "Do not guess the candidate's target role."
        ),
        max_length=100,
    )

    skills: list[str] = Field(
        description=(
            "Technical skills explicitly mentioned in the resume, "
            "including programming languages, frameworks, databases, "
            "tools, platforms and computer science concepts. "
            "Extract skills from all relevant sections. "
            "Do not invent skills or include soft skills. "
            "Remove duplicates."
        ),
        max_length=100,
    )

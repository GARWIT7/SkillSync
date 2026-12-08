from pydantic import BaseModel, Field


class SkillExtractionResponse(BaseModel):

    required_skills: list[str] = Field(
        description="Technical skills explicitly required by the job."
    )

    preferred_skills: list[str] = Field(
        description="Optional or preferred technical skills."
    )



class SkillContextResponse(BaseModel):

    is_valid_skill: bool = Field(
        description=(
            "Whether the input is recognized as a real "
            "technical skill or technology."
        )
    )

    name: str = Field(
        description="Standard display name of the technology."
    )

    canonical_name: str = Field(
        description="Normalized lowercase technology name."
    )

    category: str = Field(
        description="Technical category of the technology."
    )

    description: str = Field(
        description=(
            "A concise factual technical description "
            "explaining the technology and its primary use."
        )
    )

    aliases: list[str] = Field(
        description="Recognized alternative technology names."
    )

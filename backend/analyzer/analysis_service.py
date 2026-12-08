
from .ai_service import extract_job_skills
from .services import analyze_skill_gap
from .semantic_service import find_related_skills
from .recommendation_service import generate_recommendations


def generate_skill_gap_analysis(
    job_description: str,
    user_skills: list[str]
):

    extracted_skills = extract_job_skills(job_description)

    required_skills = extracted_skills["required_skills"]
    preferred_skills = extracted_skills["preferred_skills"]

    if not any(skill.strip() for skill in required_skills):
        raise ValueError(
            "No required technical skills were found."
        )

    analysis = analyze_skill_gap(
        user_skills,
        required_skills
    )

    analysis["preferred_skills"] = preferred_skills

    if analysis["missing_skills"] and user_skills:

        semantic_result = find_related_skills(
            user_skills,
            analysis["missing_skills"]
        )

        analysis["related_skills"] = (
            semantic_result["related_skills"]
        )

        analysis["semantic_status"] = (
            semantic_result["semantic_status"]
        )

    else:

        analysis["related_skills"] = []
        analysis["semantic_status"] = "not_needed"

    analysis["recommendations"] = generate_recommendations(
        analysis,
        user_skills
    )

    return analysis

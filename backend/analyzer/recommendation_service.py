
from .services import normalize_skill


def generate_recommendations(
    analysis: dict,
    user_skills: list[str]
):

    recommendations = []

    known_skills = {
        normalize_skill(skill)
        for skill in user_skills
    }

    related_lookup = {
        normalize_skill(item["required_skill"]): item
        for item in analysis.get("related_skills", [])
    }

    processed_skills = set()

    for skill in analysis.get("missing_skills", []):

        normalized = normalize_skill(skill)

        if normalized in processed_skills:
            continue

        processed_skills.add(normalized)

        related = related_lookup.get(normalized)

        if related:

            message = (
                f"Build on your existing knowledge of "
                f"{related['user_skill']} to learn {skill}. "
                f"Focus on the differences and build "
                f"a practical project."
            )

            learning_type = "skill_transition"

        else:

            message = (
                f"Learn the fundamentals of {skill}, "
                f"practice with hands-on exercises, "
                f"and build a small project."
            )

            learning_type = "new_skill"

        recommendations.append({
            "skill": skill,
            "priority": "HIGH",
            "learning_type": learning_type,
            "recommendation": message,
        })

    for skill in analysis.get("preferred_skills", []):

        normalized = normalize_skill(skill)

        if (
            normalized in known_skills
            or normalized in processed_skills
        ):
            continue

        processed_skills.add(normalized)

        recommendations.append({
            "skill": skill,
            "priority": "MEDIUM",
            "learning_type": "optional_skill",
            "recommendation": (
                f"Learn {skill} after completing "
                f"the required skill gaps to strengthen "
                f"your job alignment."
            ),
        })

    return recommendations

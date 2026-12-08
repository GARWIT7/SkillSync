from .skill_aliases import SKILL_ALIASES


def normalize_skill(skill):
    normalized = skill.strip().casefold()

    return SKILL_ALIASES.get(normalized, normalized)


def analyze_skill_gap(user_skills, required_skills):

    normalized_user_skills = {
        normalize_skill(skill)
        for skill in user_skills
        if skill.strip()
    }

    unique_required_skills = {}

    for skill in required_skills:
        normalized = normalize_skill(skill)

        if normalized:
            unique_required_skills.setdefault(
                normalized, skill.strip()
            )

    matched_skills = []
    missing_skills = []

    for normalized, skill in unique_required_skills.items():

        if normalized in normalized_user_skills:
            matched_skills.append(skill)
        else:
            missing_skills.append(skill)

    total_required = len(unique_required_skills)

    match_score = (
        round(
            len(matched_skills) / total_required * 100,
            2
        )
        if total_required > 0
        else 0
    )

    return {
        "required_skills": list(
            unique_required_skills.values()
        ),
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "match_score": match_score,
    }

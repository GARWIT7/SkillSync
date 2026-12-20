

from skills.models import Skill
from django.db import transaction

from analyzer.services import normalize_skill


MAX_SKILL_LENGTH = 100

PROFILE_FIELDS = (
    "full_name",
    "college",
    "graduation_year",
    "target_role",
)


def normalize_resume_skills(skills):
    unique_skills = {}

    for skill in skills:

        if not isinstance(skill, str):
            continue

        cleaned_skill = " ".join(skill.split())

        if not cleaned_skill:
            continue

        normalized = normalize_skill(cleaned_skill)

        if not normalized:
            continue

        if len(normalized) > MAX_SKILL_LENGTH:
            continue

        unique_skills.setdefault(
            normalized,
            normalized
        )

    return list(unique_skills.values())







@transaction.atomic
def import_resume_profile(
    user,
    profile_data,
    overwrite_fields=None
):
    updated_fields = []
    skipped_fields = []

    overwrite_fields = set(overwrite_fields or [])

    if not overwrite_fields.issubset(PROFILE_FIELDS):
        raise ValueError("Invalid profile overwrite fields.")

    user = type(user).objects.select_for_update().get(
        pk=user.pk
    )

    for field in PROFILE_FIELDS:

        new_value = profile_data.get(field)

        if isinstance(new_value, str):
            new_value = new_value.strip()

        if new_value is None or new_value == "":
            continue

        current_value = getattr(user, field)

        if current_value == new_value:
            skipped_fields.append(field)
            continue

        if (
            current_value not in (None, "")
            and field not in overwrite_fields
        ):
            skipped_fields.append(field)
            continue

        setattr(user, field, new_value)
        updated_fields.append(field)

    if updated_fields:
        user.full_clean()
        user.save(update_fields=updated_fields)

    return {
        "updated_fields": updated_fields,
        "skipped_fields": skipped_fields,
    }





@transaction.atomic
def import_resume_skills(user, skills):

    allowed_proficiencies = {
        "BEGINNER",
        "INTERMEDIATE",
        "ADVANCED",
    }

    validated_skills = {}

    # Validate user-confirmed skills
    for item in skills:

        if not isinstance(item, dict):
            raise ValueError("Invalid skill data.")

        skill_name = item.get("skill_name")
        proficiency = item.get("proficiency")

        if not isinstance(skill_name, str):
            raise ValueError("Invalid skill name.")

        normalized = normalize_resume_skills([skill_name])

        if not normalized:
            raise ValueError("Invalid or empty skill name.")

        if (
            not isinstance(proficiency, str)
            or proficiency not in allowed_proficiencies
        ):
            raise ValueError("Invalid skill proficiency.")

        skill = normalized[0]

        if skill in validated_skills:
            if validated_skills[skill] != proficiency:
                raise ValueError(
                    "Conflicting proficiency for duplicate skill."
                )

        validated_skills[skill] = proficiency

    # Lock user during import
    user = type(user).objects.select_for_update().get(
        pk=user.pk
    )

    # Retrieve existing skills
    existing_skills = Skill.objects.filter(
        user=user
    ).values_list("skill_name", flat=True)

    existing_normalized = set(
        normalize_resume_skills(existing_skills)
    )

    new_skills = []
    added_skills = []
    skipped_skills = []

    # Prepare new skill records
    for skill, proficiency in validated_skills.items():

        if skill in existing_normalized:
            skipped_skills.append(skill)
            continue

        new_skills.append(
            Skill(
                user=user,
                skill_name=skill,
                proficiency=proficiency,
            )
        )

        added_skills.append(skill)
        existing_normalized.add(skill)

    # Save all new skills
    if new_skills:
        Skill.objects.bulk_create(new_skills)

    return {
        "added_skills": added_skills,
        "skipped_skills": skipped_skills,
        "added_count": len(added_skills),
        "skipped_count": len(skipped_skills),
    }

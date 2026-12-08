
from django.db.models import Q

from .models import SkillKnowledge
from .services import normalize_skill
from .ai_context_service import generate_skill_context
from .knowledge_validator import validate_generated_knowledge
from .exceptions import AIServiceError


def find_skill_knowledge(skill: str):

    if not skill.strip():
        raise ValueError("Skill name cannot be empty.")

    raw_name = skill.strip().casefold()
    normalized_name = normalize_skill(skill)

    knowledge = SkillKnowledge.objects.filter(
        canonical_name=normalized_name
    ).first()

    if knowledge is None:
        knowledge = SkillKnowledge.objects.filter(
            Q(aliases__contains=[raw_name])
            | Q(aliases__contains=[normalized_name])
        ).first()

    return knowledge


def get_skill_context(skill: str):

    knowledge = find_skill_knowledge(skill)

    if knowledge is not None:
        if (
            knowledge.source == SkillKnowledge.Source.CURATED
            or knowledge.is_verified
        ):
            return knowledge.description

    return None


def resolve_skill_context(skill: str, allow_ai=False):

    context = get_skill_context(skill)

    if context is not None:
        return {
            "description": context,
            "status": "available",
            "candidate": None,
        }

    if not allow_ai:
        return {
            "description": None,
            "status": "unknown",
            "candidate": None,
        }

    try:
        generated_data = generate_skill_context(skill)

        candidate = validate_generated_knowledge(
            generated_data,
            skill
        )

    except AIServiceError:
        return {
            "description": None,
            "status": "ai_unavailable",
            "candidate": None,
        }

    return {
        "description": None,
        "status": (
            "review_required"
            if candidate is not None
            else "unknown"
        ),
        "candidate": candidate,
    }

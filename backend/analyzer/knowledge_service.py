
from django.db import transaction
from django.db.models import Q

from .models import SkillKnowledge
from .knowledge_validator import validate_generated_knowledge
from .exceptions import AIInvalidResponseError


@transaction.atomic
def store_generated_knowledge(data: dict, requested_skill: str):

    validated_data = validate_generated_knowledge(
        data,
        requested_skill
    )

    if validated_data is None:
        return None

    canonical_name = validated_data["canonical_name"]

    existing = SkillKnowledge.objects.filter(
        canonical_name=canonical_name
    ).first()

    if existing is not None:
        return existing

    names = [
        canonical_name,
        *validated_data["aliases"]
    ]

    for name in names:

        conflict = SkillKnowledge.objects.filter(
            Q(canonical_name=name)
            | Q(aliases__contains=[name])
        ).exists()

        if conflict:
            raise AIInvalidResponseError(
                f"Technology name or alias conflict: {name}"
            )

    knowledge, created = SkillKnowledge.objects.get_or_create(
        canonical_name=canonical_name,
        defaults={
            "name": validated_data["name"],
            "category": validated_data["category"],
            "description": validated_data["description"],
            "aliases": validated_data["aliases"],
            "source": SkillKnowledge.Source.AI_GENERATED,
            "is_verified": False,
        }
    )

    return knowledge

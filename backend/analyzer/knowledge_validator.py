
import re

from .schemas import SkillContextResponse
from .exceptions import AIInvalidResponseError
from .services import normalize_skill


def validate_generated_knowledge(data: dict, requested_skill: str):

    result = SkillContextResponse.model_validate(data)

    if not result.is_valid_skill:
        return None

    name = result.name.strip()
    canonical_name = normalize_skill(result.canonical_name)
    category = result.category.strip().casefold()
    description = result.description.strip()

    if not name or len(name) > 150:
        raise AIInvalidResponseError(
            "Invalid technology name."
        )

    if not canonical_name or len(canonical_name) > 150:
        raise AIInvalidResponseError(
            "Invalid canonical name."
        )

    if len(category) > 100 or not re.fullmatch(
        r"[a-z0-9]+(?:_[a-z0-9]+)*", category
    ):
        raise AIInvalidResponseError(
            "Invalid technology category."
        )

    if not 20 <= len(description) <= 500:
        raise AIInvalidResponseError(
            "Invalid technology description."
        )

    aliases = []

    for alias in result.aliases:

        normalized_alias = alias.strip().casefold()

        if not normalized_alias:
            continue

        if len(normalized_alias) > 150:
            raise AIInvalidResponseError(
                "Technology alias is too long."
            )

        if normalized_alias == canonical_name:
            continue

        if normalized_alias not in aliases:
            aliases.append(normalized_alias)

    recognized_names = {
        normalize_skill(name),
        canonical_name,
        *[normalize_skill(alias) for alias in aliases],
    }

    if normalize_skill(requested_skill) not in recognized_names:
        raise AIInvalidResponseError(
            "Generated technology does not match requested skill."
        )

    return {
        "name": name,
        "canonical_name": canonical_name,
        "category": category,
        "description": description,
        "aliases": aliases,
    }

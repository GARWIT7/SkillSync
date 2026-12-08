
import json
from pathlib import Path


DATASET_PATH = (
    Path(__file__).resolve().parent
    / "data"
    / "skill_contexts.json"
)


def validate_dataset(dataset_path=DATASET_PATH):

    with Path(dataset_path).open(encoding="utf-8") as file:
        data = json.load(file)

    if not isinstance(data, list) or not data:
        raise ValueError("Dataset must be a non-empty list.")

    required_fields = {
        "name",
        "canonical_name",
        "category",
        "description",
        "aliases",
    }

    canonical_names = set()
    registered_names = {}

    for index, skill in enumerate(data, start=1):

        if not isinstance(skill, dict):
            raise ValueError(f"Invalid record at position {index}")

        if not required_fields.issubset(skill):
            raise ValueError(f"Missing fields in record {index}")

        for field in required_fields - {"aliases"}:
            value = skill[field]

            if not isinstance(value, str) or not value.strip():
                raise ValueError(
                    f"Invalid {field} in record {index}"
                )

        canonical = skill["canonical_name"]

        if canonical != canonical.strip().casefold():
            raise ValueError(
                f"Non-normalized canonical name: {canonical}"
            )

        if canonical in canonical_names:
            raise ValueError(
                f"Duplicate canonical name: {canonical}"
            )

        canonical_names.add(canonical)

        aliases = skill["aliases"]

        if not isinstance(aliases, list):
            raise ValueError(f"Invalid aliases for {canonical}")

        for name in [canonical, *aliases]:

            if not isinstance(name, str) or not name.strip():
                raise ValueError(f"Invalid alias for {canonical}")

            normalized = name.strip().casefold()

            if normalized in registered_names:
                raise ValueError(
                    f"Duplicate name or alias: {normalized}"
                )

            registered_names[normalized] = canonical

    return {
        "total_skills": len(data),
        "total_categories": len({
            skill["category"] for skill in data
        }),
        "total_aliases": sum(
            len(skill["aliases"]) for skill in data
        ),
        "status": "valid",
    }

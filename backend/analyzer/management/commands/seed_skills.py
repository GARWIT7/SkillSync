
import json

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from analyzer.models import SkillKnowledge
from analyzer.dataset_validator import (
    DATASET_PATH,
    validate_dataset,
)


class Command(BaseCommand):

    help = "Seed the technology knowledge base."

    def handle(self, *args, **options):

        try:
            validate_dataset()

            with DATASET_PATH.open(encoding="utf-8") as file:
                data = json.load(file)

        except (ValueError, OSError) as exc:
            raise CommandError(
                f"Dataset validation failed: {exc}"
            ) from exc

        created_count = 0
        existing_count = 0

        with transaction.atomic():

            for skill in data:

                obj, created = SkillKnowledge.objects.get_or_create(
                    canonical_name=skill["canonical_name"],
                    defaults={
                        "name": skill["name"],
                        "category": skill["category"],
                        "description": skill["description"],
                        "aliases": skill["aliases"],
                        "source": SkillKnowledge.Source.CURATED,
                        "is_verified": False,
                    },
                )

                if created:
                    created_count += 1
                else:
                    existing_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                "Knowledge base seeded successfully."
            )
        )

        self.stdout.write(
            f"Created: {created_count}"
        )

        self.stdout.write(
            f"Already existing: {existing_count}"
        )

        self.stdout.write(
            f"Total skills: {SkillKnowledge.objects.count()}"
        )

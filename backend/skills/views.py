
from django.db import IntegrityError, transaction

from rest_framework import viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated

from .models import Skill
from .serializers import SkillSerializer


class SkillViewSet(viewsets.ModelViewSet):

    serializer_class = SkillSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Skill.objects.filter(
            user=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):

        try:
            with transaction.atomic():

                serializer.save(
                    user=self.request.user
                )

        except IntegrityError as exc:

            constraint = getattr(
                getattr(exc.__cause__, "diag", None),
                "constraint_name",
                None,
            )

            if constraint == "unique_skill_per_user_ci":
                raise ValidationError({
                    "skill_name": [
                        "This skill already exists."
                    ]
                }) from exc

            raise

    def perform_update(self, serializer):

        try:
            with transaction.atomic():

                serializer.save()

        except IntegrityError as exc:

            constraint = getattr(
                getattr(exc.__cause__, "diag", None),
                "constraint_name",
                None,
            )

            if constraint == "unique_skill_per_user_ci":
                raise ValidationError({
                    "skill_name": [
                        "This skill already exists."
                    ]
                }) from exc

            raise

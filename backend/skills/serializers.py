
from rest_framework import serializers

from .models import Skill


class SkillSerializer(serializers.ModelSerializer):

    class Meta:
        model = Skill

        fields = [
            'id',
            'skill_name',
            'proficiency',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
        ]

    def validate_skill_name(self, value):

        # Normalize unnecessary whitespace
        cleaned_name = " ".join(value.split())

        if not cleaned_name:
            raise serializers.ValidationError(
                "Skill name cannot be empty."
            )

        user = self.context["request"].user

        # Check case-insensitive duplicates
        existing_skills = Skill.objects.filter(
            user=user,
            skill_name__iexact=cleaned_name,
        )

        # Exclude the current record during updates
        if self.instance is not None:
            existing_skills = existing_skills.exclude(
                pk=self.instance.pk
            )

        if existing_skills.exists():
            raise serializers.ValidationError(
                "This skill already exists."
            )

        return cleaned_name

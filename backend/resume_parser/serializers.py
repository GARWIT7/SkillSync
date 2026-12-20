
from rest_framework import serializers

from .extractors import (
    validate_resume_file,
    ResumeExtractionError,
)

from .services import (
    normalize_resume_skills,
    PROFILE_FIELDS,
)


class ResumeUploadSerializer(serializers.Serializer):

    resume = serializers.FileField(
        allow_empty_file=False
    )

    consent = serializers.BooleanField(
        required=True
    )

    def validate_resume(self, value):

        try:
            validate_resume_file(value)

        except ResumeExtractionError as exc:
            raise serializers.ValidationError(
                str(exc)
            ) from exc

        return value

    def validate_consent(self, value):

        if not value:
            raise serializers.ValidationError(
                "Consent is required for AI resume processing."
            )

        return value


class ResumeProfileSerializer(serializers.Serializer):

    full_name = serializers.CharField(
        max_length=150,
        required=False,
        allow_blank=True,
    )

    college = serializers.CharField(
        max_length=150,
        required=False,
        allow_blank=True,
    )

    graduation_year = serializers.IntegerField(
        min_value=1900,
        max_value=2100,
        required=False,
        allow_null=True,
    )

    target_role = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True,
    )


class ResumeSkillSerializer(serializers.Serializer):

    skill_name = serializers.CharField(
        max_length=100,
        allow_blank=False,
    )

    proficiency = serializers.ChoiceField(
        choices=[
            "BEGINNER",
            "INTERMEDIATE",
            "ADVANCED",
        ]
    )

    def validate_skill_name(self, value):

        normalized = normalize_resume_skills([value])

        if not normalized:
            raise serializers.ValidationError(
                "Invalid skill name."
            )

        return normalized[0]



class ResumeImportSerializer(serializers.Serializer):

    profile = ResumeProfileSerializer(
        required=False
    )

    skills = ResumeSkillSerializer(
        many=True,
        required=False,
        max_length=100
    )

    overwrite_fields = serializers.ListField(
        child=serializers.ChoiceField(
            choices=PROFILE_FIELDS
        ),
        required=False,
        default=list,
        max_length=len(PROFILE_FIELDS)
    )

    confirmed = serializers.BooleanField(
        required=True
    )


    def validate_confirmed(self, value):

        if not value:
            raise serializers.ValidationError(
                "Please confirm the resume import."
            )

        return value


    def validate_overwrite_fields(self, value):

        return list(dict.fromkeys(value))


    def validate_skills(self, value):

        unique_skills = {}

        for item in value:

            name = item["skill_name"]
            proficiency = item["proficiency"]

            if name in unique_skills:

                if (
                    unique_skills[name]["proficiency"]
                    != proficiency
                ):
                    raise serializers.ValidationError(
                        f"Conflicting proficiency for {name}."
                    )

            else:

                unique_skills[name] = item

        return list(unique_skills.values())


    def validate(self, attrs):

        profile = attrs.get("profile", {})
        skills = attrs.get("skills", [])
        overwrite_fields = attrs.get(
            "overwrite_fields", []
        )

        has_profile_data = any(
            value not in (None, "")
            for value in profile.values()
        )

        if not has_profile_data and not skills:

            raise serializers.ValidationError(
                "No profile information or skills to import."
            )

        for field in overwrite_fields:

            if profile.get(field) in (None, ""):

                raise serializers.ValidationError({
                    "overwrite_fields": (
                        f"A valid profile value is required "
                        f"to replace {field}."
                    )
                })

        return attrs


    profile = ResumeProfileSerializer(
        required=False
    )

    skills = ResumeSkillSerializer(
        many=True,
        required=False,
        max_length=100,
    )

    confirmed = serializers.BooleanField(
        required=True
    )

    def validate_confirmed(self, value):

        if not value:
            raise serializers.ValidationError(
                "Please confirm the resume import."
            )

        return value

    def validate_skills(self, value):

        unique_skills = {}

        for item in value:

            name = item["skill_name"]
            proficiency = item["proficiency"]

            if name in unique_skills:

                if (
                    unique_skills[name]["proficiency"]
                    != proficiency
                ):
                    raise serializers.ValidationError(
                        f"Conflicting proficiency for {name}."
                    )

            else:
                unique_skills[name] = item

        return list(unique_skills.values())

    def validate(self, attrs):

        profile = attrs.get("profile", {})
        skills = attrs.get("skills", [])

        has_profile_data = any(
            value not in (None, "")
            for value in profile.values()
        )

        if not has_profile_data and not skills:
            raise serializers.ValidationError(
                "No profile information or skills to import."
            )

        return attrs

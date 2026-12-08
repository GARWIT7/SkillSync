
from rest_framework import serializers

from .models import SkillGapAnalysis


class SkillGapAnalysisRequestSerializer(serializers.Serializer):

    job_title = serializers.CharField(
        max_length=150,
        min_length=2,
        trim_whitespace=True
    )

    job_description = serializers.CharField(
        min_length=20,
        max_length=15000,
        trim_whitespace=True
    )


class SkillGapAnalysisSerializer(serializers.ModelSerializer):

    class Meta:

        model = SkillGapAnalysis

        fields = [
            "id",
            "job_title",
            "job_description",
            "required_skills",
            "preferred_skills",
            "matched_skills",
            "missing_skills",
            "related_skills",
            "match_score",
            "semantic_status",
            "recommendations",
            "created_at",
        ]

        read_only_fields = fields

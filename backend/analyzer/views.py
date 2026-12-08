
import logging
from .throttles import AnalyzerRateThrottle
from rest_framework import mixins, status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from skills.models import Skill

from .models import SkillGapAnalysis
from .serializers import (
    SkillGapAnalysisSerializer,
    SkillGapAnalysisRequestSerializer,
)
from .analysis_service import generate_skill_gap_analysis
from .exceptions import (
    AIServiceError,
    AIRateLimitError,
    AIServiceUnavailableError,
    AIConfigurationError,
    AIInvalidResponseError,
)


logger = logging.getLogger(__name__)


class SkillGapAnalysisViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet
):

    permission_classes = [IsAuthenticated]

    serializer_class = SkillGapAnalysisSerializer

    def get_throttles(self):

        if self.action == "create":
            return [AnalyzerRateThrottle()]

        return super().get_throttles()

    def get_queryset(self):

        return SkillGapAnalysis.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    def get_serializer_class(self):

        if self.action == "create":
            return SkillGapAnalysisRequestSerializer

        return SkillGapAnalysisSerializer

    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        job_title = serializer.validated_data["job_title"]

        job_description = serializer.validated_data[
            "job_description"
        ]

        user_skills = list(
            Skill.objects.filter(
                user=request.user
            ).values_list("skill_name", flat=True)
        )

        try:

            analysis = generate_skill_gap_analysis(
                job_description,
                user_skills
            )

        except AIRateLimitError:

            return Response(
                {
                    "detail": "AI usage limit reached. "
                              "Please try again later."
                },
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )

        except AIServiceUnavailableError:

            return Response(
                {
                    "detail": "AI service is temporarily "
                              "unavailable. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        except AIConfigurationError:

            logger.error("AI configuration error.")

            return Response(
                {"detail": "AI service configuration error."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        except AIInvalidResponseError:

            return Response(
                {"detail": "AI returned an invalid response."},
                status=status.HTTP_502_BAD_GATEWAY
            )

        except AIServiceError:

            return Response(
                {"detail": "AI analysis could not be completed."},
                status=status.HTTP_502_BAD_GATEWAY
            )

        except ValueError:

            return Response(
                {"detail": "Unable to analyze the supplied data."},
                status=status.HTTP_400_BAD_REQUEST
            )

        saved_analysis = SkillGapAnalysis.objects.create(
            user=request.user,
            job_title=job_title,
            job_description=job_description,
            required_skills=analysis["required_skills"],
            preferred_skills=analysis["preferred_skills"],
            matched_skills=analysis["matched_skills"],
            missing_skills=analysis["missing_skills"],
            related_skills=analysis["related_skills"],
            match_score=analysis["match_score"],
            semantic_status=analysis["semantic_status"],
            recommendations=analysis["recommendations"],
        )

        response_serializer = SkillGapAnalysisSerializer(
            saved_analysis
        )

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED
        )

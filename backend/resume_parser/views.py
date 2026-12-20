
import logging
from time import perf_counter

from django.core.exceptions import ValidationError
from django.db import transaction, IntegrityError

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, JSONParser
from rest_framework.throttling import UserRateThrottle
from rest_framework import status

from analyzer.exceptions import (
    AIServiceError,
    AIServiceUnavailableError,
    AIRateLimitError,
    AIInvalidResponseError,
    AIConfigurationError,
)

from skills.models import Skill

from .serializers import (
    ResumeUploadSerializer,
    ResumeImportSerializer,
)

from .extractors import (
    extract_resume_text,
    ResumeExtractionError,
)

from .ai_service import extract_resume_information

from .services import (
    normalize_resume_skills,
    import_resume_profile,
    import_resume_skills,
)


logger = logging.getLogger(__name__)


# Centralized exception handling
class ResumeAPIView(APIView):

    def handle_exception(self, exc):

        try:
            response = super().handle_exception(exc)

        except Exception as unexpected_exc:

            logger.error(
                "resume_unexpected_error "
                "exception_type=%s",
                type(unexpected_exc).__name__,
            )

            # Ensure active transactions are rolled back
            connection = transaction.get_connection()

            if connection.in_atomic_block:
                transaction.set_rollback(True)

            response = Response(
                {
                    "detail": (
                        "An unexpected error occurred. "
                        "Please try again later."
                    )
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

            response.exception = True

            return response

        logger.warning(
            "resume_request_rejected status_code=%d",
            response.status_code,
        )

        return response


# Resume API rate limiting
class ResumeParseThrottle(UserRateThrottle):
    scope = "resume_parse"
    rate = "3/min"


class ResumeImportThrottle(UserRateThrottle):
    scope = "resume_import"
    rate = "10/min"


# Resume parsing endpoint
class ResumeParseView(ResumeAPIView):

    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser]
    throttle_classes = [ResumeParseThrottle]

    def post(self, request):

        start_time = perf_counter()

        logger.info("resume_parse_started")

        serializer = ResumeUploadSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        uploaded_file = serializer.validated_data["resume"]

        try:

            resume_text = extract_resume_text(
                uploaded_file
            )

            extracted_data = extract_resume_information(
                resume_text
            )

        except ResumeExtractionError:

            logger.warning(
                "resume_parse_extraction_failed"
            )

            return Response(
                {
                    "detail": (
                        "Unable to extract resume content."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        except AIRateLimitError:

            logger.warning(
                "resume_parse_ai_rate_limited"
            )

            return Response(
                {"detail": "AI usage limit exceeded."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        except (
            AIConfigurationError,
            AIServiceUnavailableError,
        ):

            logger.error(
                "resume_parse_ai_unavailable"
            )

            return Response(
                {
                    "detail": (
                        "AI service is temporarily unavailable."
                    )
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        except (AIInvalidResponseError, AIServiceError):

            logger.error(
                "resume_parse_ai_failed"
            )

            return Response(
                {
                    "detail": (
                        "Unable to process resume using AI."
                    )
                },
                status=status.HTTP_502_BAD_GATEWAY,
            )

        normalized_skills = normalize_resume_skills(
            extracted_data["skills"]
        )

        existing_skills = Skill.objects.filter(
            user=request.user
        ).values_list("skill_name", "proficiency")

        existing_skill_map = {}

        for skill_name, proficiency in existing_skills:

            normalized = normalize_resume_skills(
                [skill_name]
            )

            if normalized:

                existing_skill_map.setdefault(
                    normalized[0],
                    proficiency,
                )

        preview_skills = []

        for skill in normalized_skills:

            already_exists = skill in existing_skill_map

            preview_skills.append({
                "skill_name": skill,
                "proficiency": existing_skill_map.get(
                    skill,
                    "BEGINNER",
                ),
                "already_exists": already_exists,
                "selected": not already_exists,
            })

        profile = {
            "full_name": extracted_data["full_name"],
            "college": extracted_data["college"],
            "graduation_year": extracted_data["graduation_year"],
            "target_role": extracted_data["target_role"],
        }

        current_profile = {
            "full_name": request.user.full_name,
            "college": request.user.college,
            "graduation_year": request.user.graduation_year,
            "target_role": request.user.target_role,
        }

        logger.info(
            "resume_parse_completed "
            "skill_count=%d duration_ms=%.2f",
            len(preview_skills),
            (perf_counter() - start_time) * 1000,
        )

        return Response(
            {
                "profile": profile,
                "current_profile": current_profile,
                "skills": preview_skills,
                "message": (
                    "Resume parsed successfully. "
                    "Review and confirm before importing."
                ),
            },
            status=status.HTTP_200_OK,
        )


# Resume import endpoint
class ResumeImportView(ResumeAPIView):

    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser]
    throttle_classes = [ResumeImportThrottle]

    def post(self, request):

        start_time = perf_counter()

        logger.info("resume_import_started")

        serializer = ResumeImportSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        profile_data = serializer.validated_data.get(
            "profile", {}
        )

        skills_data = serializer.validated_data.get(
            "skills", []
        )

        overwrite_fields = serializer.validated_data.get(
            "overwrite_fields", []
        )

        try:

            with transaction.atomic():

                profile_result = import_resume_profile(
                    request.user,
                    profile_data,
                    overwrite_fields=overwrite_fields,
                )

                skills_result = import_resume_skills(
                    request.user,
                    skills_data,
                )

        except (ValidationError, ValueError):

            logger.warning(
                "resume_import_invalid_data"
            )

            return Response(
                {"detail": "Invalid resume import data."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        except IntegrityError:

            logger.warning(
                "resume_import_database_conflict"
            )

            return Response(
                {
                    "detail": (
                        "A database conflict occurred. "
                        "Please refresh and try again."
                    )
                },
                status=status.HTTP_409_CONFLICT,
            )

        logger.info(
            "resume_import_completed "
            "added_count=%d skipped_count=%d "
            "updated_profile_count=%d duration_ms=%.2f",
            skills_result["added_count"],
            skills_result["skipped_count"],
            len(profile_result["updated_fields"]),
            (perf_counter() - start_time) * 1000,
        )

        return Response(
            {
                "message": "Resume imported successfully.",
                "profile": profile_result,
                "skills": skills_result,
            },
            status=status.HTTP_200_OK,
        )

from django.test import TestCase

# Create your tests here.

from django.test import SimpleTestCase
from unittest.mock import patch
from google.genai import errors

from .ai_service import extract_job_skills
from .exceptions import (
    AIConfigurationError,
    AIInvalidResponseError,
    AIRateLimitError,
    AIServiceUnavailableError,
)


class AISkillExtractionTests(SimpleTestCase):

    def test_empty_job_description(self):
        with self.assertRaises(ValueError):
            extract_job_skills("")

    @patch("analyzer.ai_service.get_gemini_client")
    def test_missing_api_key(self, mock_client):
        mock_client.side_effect = ValueError("Missing API key")

        with self.assertRaises(AIConfigurationError):
            extract_job_skills("Python is required.")

    @patch("analyzer.ai_service.get_gemini_model")
    @patch("analyzer.ai_service.get_gemini_client")
    def test_invalid_json(self, mock_client, mock_model):
        mock_model.return_value = "test-model"

        mock_client.return_value.models.generate_content.return_value.text = (
            "Invalid JSON"
        )

        with self.assertRaises(AIInvalidResponseError):
            extract_job_skills("Python is required.")

    @patch("analyzer.ai_service.get_gemini_model")
    @patch("analyzer.ai_service.get_gemini_client")
    def test_successful_extraction(self, mock_client, mock_model):
        mock_model.return_value = "test-model"

        mock_client.return_value.models.generate_content.return_value.text = (
            '{"required_skills": ["Python", "Django"], '
            '"preferred_skills": ["Docker"]}'
        )

        result = extract_job_skills(
            "Python and Django are required. Docker is preferred."
        )

        self.assertEqual(
            result["required_skills"],
            ["Python", "Django"]
        )

        self.assertEqual(
            result["preferred_skills"],
            ["Docker"]
        )

    @patch("analyzer.ai_service.get_gemini_model")
    @patch("analyzer.ai_service.get_gemini_client")
    def test_rate_limit_error(self, mock_client, mock_model):
        mock_model.return_value = "test-model"

        mock_client.return_value.models.generate_content.side_effect = (
            errors.ClientError(
                429,
                {"error": {
                    "code": 429,
                    "message": "Rate limit exceeded",
                    "status": "RESOURCE_EXHAUSTED"
                }}
            )
        )

        with self.assertRaises(AIRateLimitError):
            extract_job_skills("Python is required.")

    @patch("analyzer.ai_service.get_gemini_model")
    @patch("analyzer.ai_service.get_gemini_client")
    def test_service_unavailable(self, mock_client, mock_model):
        mock_model.return_value = "test-model"

        mock_client.return_value.models.generate_content.side_effect = (
            errors.ServerError(
                503,
                {"error": {
                    "code": 503,
                    "message": "Service unavailable",
                    "status": "UNAVAILABLE"
                }}
            )
        )

        with self.assertRaises(AIServiceUnavailableError):
            extract_job_skills("Python is required.")

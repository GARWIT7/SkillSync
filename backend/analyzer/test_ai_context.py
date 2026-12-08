
import json

from unittest.mock import patch, Mock
from django.test import SimpleTestCase
from google.genai import errors

from .ai_context_service import generate_skill_context
from .exceptions import (
    AIInvalidResponseError,
    AIServiceUnavailableError,
    AIRateLimitError,
)


class SkillContextTests(SimpleTestCase):

    @patch("analyzer.ai_context_service.get_gemini_model")
    @patch("analyzer.ai_context_service.get_gemini_client")
    def test_valid_technology(self, mock_client, mock_model):

        mock_model.return_value = "test-model"

        response = Mock()

        response.text = json.dumps({
            "is_valid_skill": True,
            "name": "Apache Iceberg",
            "canonical_name": "apache iceberg",
            "category": "data_engineering",
            "description": "An open table format for analytical datasets.",
            "aliases": ["Iceberg"]
        })

        mock_client.return_value.models.generate_content.return_value = response

        result = generate_skill_context("Apache Iceberg")

        self.assertTrue(result["is_valid_skill"])
        self.assertEqual(result["canonical_name"], "apache iceberg")


    @patch("analyzer.ai_context_service.get_gemini_model")
    @patch("analyzer.ai_context_service.get_gemini_client")
    def test_unknown_technology(self, mock_client, mock_model):

        mock_model.return_value = "test-model"

        response = Mock()

        response.text = json.dumps({
            "is_valid_skill": False,
            "name": "",
            "canonical_name": "",
            "category": "",
            "description": "",
            "aliases": []
        })

        mock_client.return_value.models.generate_content.return_value = response

        result = generate_skill_context("UnknownTechnology123")

        self.assertFalse(result["is_valid_skill"])


    @patch("analyzer.ai_context_service.get_gemini_client")
    def test_empty_input(self, mock_client):

        with self.assertRaises(ValueError):
            generate_skill_context("")

        mock_client.assert_not_called()


    @patch("analyzer.ai_context_service.get_gemini_client")
    def test_long_input(self, mock_client):

        with self.assertRaises(ValueError):
            generate_skill_context("a" * 151)

        mock_client.assert_not_called()


    @patch("analyzer.ai_context_service.get_gemini_model")
    @patch("analyzer.ai_context_service.get_gemini_client")
    def test_invalid_json(self, mock_client, mock_model):

        mock_model.return_value = "test-model"

        response = Mock()
        response.text = "Invalid JSON response"

        mock_client.return_value.models.generate_content.return_value = response

        with self.assertRaises(AIInvalidResponseError):
            generate_skill_context("Docker")


    @patch("analyzer.ai_context_service.get_gemini_model")
    @patch("analyzer.ai_context_service.get_gemini_client")
    def test_service_unavailable(self, mock_client, mock_model):

        mock_model.return_value = "test-model"

        mock_client.return_value.models.generate_content.side_effect = (
            errors.ServerError(
                503,
                {"error": {"message": "Service unavailable"}}
            )
        )

        with self.assertRaises(AIServiceUnavailableError):
            generate_skill_context("Docker")


    @patch("analyzer.ai_context_service.get_gemini_model")
    @patch("analyzer.ai_context_service.get_gemini_client")
    def test_rate_limit(self, mock_client, mock_model):

        mock_model.return_value = "test-model"

        mock_client.return_value.models.generate_content.side_effect = (
            errors.ClientError(
                429,
                {"error": {"message": "Rate limit exceeded"}}
            )
        )

        with self.assertRaises(AIRateLimitError):
            generate_skill_context("Docker")

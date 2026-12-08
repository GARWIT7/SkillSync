
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from skills.models import Skill

from .models import SkillGapAnalysis
from .exceptions import AIServiceUnavailableError


User = get_user_model()


class SkillGapAnalysisAPITests(APITestCase):

    def setUp(self):

        cache.clear()
        self.addCleanup(cache.clear)

        self.user = User.objects.create_user(
            username="analyzer_user",
            password="TestPassword123!"
        )

        self.other_user = User.objects.create_user(
            username="other_user",
            password="TestPassword456!"
        )

        Skill.objects.create(
            user=self.user,
            skill_name="Python",
            proficiency="INTERMEDIATE"
        )

        self.list_url = reverse(
            "skill-gap-analysis-list"
        )

        self.payload = {
            "job_title": "Backend Developer",
            "job_description": (
                "Python and Django experience is required."
            )
        }

        self.mock_analysis = {
            "required_skills": ["Python", "Django"],
            "preferred_skills": [],
            "matched_skills": ["Python"],
            "missing_skills": ["Django"],
            "related_skills": [],
            "match_score": 50.0,
            "semantic_status": "completed",
            "recommendations": []
        }

        self.other_analysis = SkillGapAnalysis.objects.create(
            user=self.other_user,
            job_title="Private Analysis",
            job_description="Private job description."
        )

    def authenticate(self):

        self.client.force_authenticate(user=self.user)

    def test_unauthenticated_access(self):

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    @patch("analyzer.views.generate_skill_gap_analysis")
    def test_create_analysis(self, mock_generate):

        self.authenticate()

        mock_generate.return_value = self.mock_analysis

        response = self.client.post(
            self.list_url,
            self.payload,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(response.data["match_score"], 50.0)

        saved = SkillGapAnalysis.objects.get(
            id=response.data["id"]
        )

        self.assertEqual(saved.user, self.user)

        mock_generate.assert_called_once_with(
            self.payload["job_description"],
            ["Python"]
        )

    @patch("analyzer.views.generate_skill_gap_analysis")
    def test_invalid_input(self, mock_generate):

        self.authenticate()

        response = self.client.post(
            self.list_url,
            {
                "job_title": "",
                "job_description": ""
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        mock_generate.assert_not_called()

    @patch("analyzer.views.generate_skill_gap_analysis")
    def test_score_and_ownership_manipulation(
        self, mock_generate
    ):

        self.authenticate()

        mock_generate.return_value = self.mock_analysis

        payload = {
            **self.payload,
            "match_score": 100,
            "user": self.other_user.id
        }

        response = self.client.post(
            self.list_url,
            payload,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        saved = SkillGapAnalysis.objects.get(
            id=response.data["id"]
        )

        self.assertEqual(saved.match_score, 50.0)
        self.assertEqual(saved.user, self.user)

    def test_analysis_history_isolation(self):

        self.authenticate()

        own_analysis = SkillGapAnalysis.objects.create(
            user=self.user,
            job_title="My Analysis",
            job_description="My job description."
        )

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        records = response.data

        if isinstance(records, dict):
            records = records["results"]

        ids = [item["id"] for item in records]

        self.assertIn(own_analysis.id, ids)
        self.assertNotIn(self.other_analysis.id, ids)

    def test_unauthorized_retrieve(self):

        self.authenticate()

        url = reverse(
            "skill-gap-analysis-detail",
            args=[self.other_analysis.id]
        )

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_unauthorized_delete(self):

        self.authenticate()

        url = reverse(
            "skill-gap-analysis-detail",
            args=[self.other_analysis.id]
        )

        response = self.client.delete(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

        self.assertTrue(
            SkillGapAnalysis.objects.filter(
                id=self.other_analysis.id
            ).exists()
        )

    def test_authorized_delete(self):

        self.authenticate()

        analysis = SkillGapAnalysis.objects.create(
            user=self.user,
            job_title="Delete Test",
            job_description="Temporary analysis."
        )

        url = reverse(
            "skill-gap-analysis-detail",
            args=[analysis.id]
        )

        response = self.client.delete(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

        self.assertFalse(
            SkillGapAnalysis.objects.filter(
                id=analysis.id
            ).exists()
        )

    @patch("analyzer.views.generate_skill_gap_analysis")
    def test_ai_service_unavailable(self, mock_generate):

        self.authenticate()

        mock_generate.side_effect = (
            AIServiceUnavailableError(
                "Temporary AI failure."
            )
        )

        response = self.client.post(
            self.list_url,
            self.payload,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_503_SERVICE_UNAVAILABLE
        )

        self.assertFalse(
            SkillGapAnalysis.objects.filter(
                user=self.user
            ).exists()
        )

    @patch("analyzer.views.generate_skill_gap_analysis")
    def test_rate_limiting(self, mock_generate):

        self.authenticate()

        mock_generate.return_value = self.mock_analysis

        for _ in range(5):

            response = self.client.post(
                self.list_url,
                self.payload,
                format="json"
            )

            self.assertEqual(
                response.status_code,
                status.HTTP_201_CREATED
            )

        response = self.client.post(
            self.list_url,
            self.payload,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_429_TOO_MANY_REQUESTS
        )

        self.assertEqual(mock_generate.call_count, 5)

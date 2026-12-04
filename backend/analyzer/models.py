
from django.db import models
from django.conf import settings
from django.core.validators import (
    MinValueValidator,
    MaxValueValidator,
)


class SkillGapAnalysis(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='skill_gap_analyses'
    )

    job_title = models.CharField(max_length=150)

    job_description = models.TextField()

    required_skills = models.JSONField(default=list)

    matched_skills = models.JSONField(default=list)

    missing_skills = models.JSONField(default=list)

    related_skills = models.JSONField(default=list)

    match_score = models.FloatField(
        default=0,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(100)
        ]
    )

    recommendations = models.JSONField(default=list)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.job_title}"
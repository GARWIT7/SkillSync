
from django.db import models
from django.conf import settings
from django.core.validators import (
    MinValueValidator,
    MaxValueValidator,
)





class SkillGapAnalysis(models.Model):

    class SemanticStatus(models.TextChoices):
        COMPLETED = "completed", "Completed"
        UNAVAILABLE = "unavailable", "Unavailable"
        NOT_NEEDED = "not_needed", "Not Needed"
        NOT_RUN = "not_run", "Not Run"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="skill_gap_analyses"
    )

    job_title = models.CharField(max_length=150)

    job_description = models.TextField()

    required_skills = models.JSONField(default=list)

    preferred_skills = models.JSONField(default=list)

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

    semantic_status = models.CharField(
        max_length=20,
        choices=SemanticStatus.choices,
        default=SemanticStatus.NOT_RUN
    )

    recommendations = models.JSONField(default=list)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.username} - {self.job_title}"









class SkillKnowledge(models.Model):

    class Source(models.TextChoices):
        CURATED = "CURATED", "Curated Dataset"
        AI_GENERATED = "AI_GENERATED", "AI Generated"

    name = models.CharField(max_length=150)

    canonical_name = models.CharField(
        max_length=150,
        unique=True,
    )

    category = models.CharField(
        max_length=100,
        db_index=True,
    )

    description = models.TextField()

    aliases = models.JSONField(
        default=list,
        blank=True,
    )

    source = models.CharField(
        max_length=20,
        choices=Source.choices,
        default=Source.CURATED,
    )

    is_verified = models.BooleanField(
        default=False,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name





class SkillEmbedding(models.Model):

    content_hash = models.CharField(
        max_length=64
    )

    model_name = models.CharField(
        max_length=150
    )

    embedding = models.JSONField()

    dimensions = models.PositiveIntegerField()

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["content_hash", "model_name"],
                name="unique_skill_embedding"
            )
        ]

    def __str__(self):
        return f"{self.model_name} - {self.content_hash[:12]}"

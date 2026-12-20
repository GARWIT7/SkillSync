
from django.db import models
from django.conf import settings
from django.db.models.functions import Lower


class Skill(models.Model):

    PROFICIENCY_CHOICES = [
        ('BEGINNER', 'Beginner'),
        ('INTERMEDIATE', 'Intermediate'),
        ('ADVANCED', 'Advanced'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='skills'
    )

    skill_name = models.CharField(max_length=100)

    proficiency = models.CharField(
        max_length=20,
        choices=PROFICIENCY_CHOICES,
        default='BEGINNER'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                Lower('skill_name'),
                'user',
                name='unique_skill_per_user_ci'
            ),
            models.CheckConstraint(
                condition=models.Q(
                    proficiency__in=[
                        'BEGINNER',
                        'INTERMEDIATE',
                        'ADVANCED',
                    ]
                ),
                name='valid_skill_proficiency'
            ),
        ]

    def __str__(self):
        return f"{self.skill_name} - {self.proficiency}"

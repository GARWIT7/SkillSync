from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import SkillGapAnalysisViewSet


router = DefaultRouter()

router.register(
    r"",
    SkillGapAnalysisViewSet,
    basename="skill-gap-analysis"
)

urlpatterns = [
    path("", include(router.urls)),
]

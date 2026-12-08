
from google.genai import errors
from httpx2 import RequestError

from .context_service import get_skill_context
from .embedding_cache import get_cached_embedding
from .similarity import cosine_similarity
from .services import normalize_skill
from .exceptions import AIServiceError


SIMILARITY_THRESHOLD = 0.75
MAX_SKILLS = 20


def find_related_skills(
    user_skills: list[str],
    missing_skills: list[str]
):

    related_skills = []
    user_embeddings = {}

    try:
        for skill in user_skills[:MAX_SKILLS]:

            normalized = normalize_skill(skill)

            if normalized in user_embeddings:
                continue

            context = get_skill_context(skill)

            if context is None:
                continue

            user_embeddings[normalized] = {
                "skill": skill,
                "embedding": get_cached_embedding(context),
            }

        for required_skill in missing_skills[:MAX_SKILLS]:

            context = get_skill_context(required_skill)

            if context is None:
                continue

            required_embedding = get_cached_embedding(context)

            best_match = None
            best_similarity = SIMILARITY_THRESHOLD

            for item in user_embeddings.values():

                similarity = cosine_similarity(
                    required_embedding,
                    item["embedding"]
                )

                if similarity >= best_similarity:

                    best_similarity = similarity
                    best_match = item["skill"]

            if best_match is not None:

                related_skills.append({
                    "required_skill": required_skill,
                    "user_skill": best_match,
                    "similarity": round(best_similarity, 4),
                })

    except (AIServiceError, errors.APIError, RequestError):
        return {
            "related_skills": related_skills,
            "semantic_status": "unavailable",
        }

    return {
        "related_skills": related_skills,
        "semantic_status": "completed",
    }

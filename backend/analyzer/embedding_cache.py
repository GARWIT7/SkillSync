
import hashlib
import os
import math

from .models import SkillEmbedding
from .embedding_service import generate_embedding
from .exceptions import (
    AIConfigurationError,
    AIInvalidResponseError,
)


def generate_content_hash(text: str) -> str:

    return hashlib.sha256(
        text.encode("utf-8")
    ).hexdigest()


def get_cached_embedding(text: str) -> list[float]:

    text = text.strip()

    if not text:
        raise ValueError("Embedding text cannot be empty.")

    model_name = os.getenv("GEMINI_EMBEDDING_MODEL")

    if not model_name:
        raise AIConfigurationError(
            "Embedding model is not configured."
        )

    content_hash = generate_content_hash(text)

    cached = SkillEmbedding.objects.filter(
        content_hash=content_hash,
        model_name=model_name,
    ).first()

    if cached is not None:
        return cached.embedding

    embedding = generate_embedding(text)

    if (
        not embedding
        or not all(math.isfinite(value) for value in embedding)
        or not any(value != 0 for value in embedding)
    ):
        raise AIInvalidResponseError(
            "Invalid embedding vector."
        )

    cached, created = SkillEmbedding.objects.get_or_create(
        content_hash=content_hash,
        model_name=model_name,
        defaults={
            "embedding": embedding,
            "dimensions": len(embedding),
        }
    )

    return cached.embedding

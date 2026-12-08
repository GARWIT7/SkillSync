
import os

from .gemini_client import get_gemini_client
from .exceptions import (
    AIConfigurationError,
    AIInvalidResponseError,
)


def generate_embedding(text: str) -> list[float]:

    if not text.strip():
        raise ValueError("Embedding text cannot be empty.")

    model = os.getenv("GEMINI_EMBEDDING_MODEL")

    if not model:
        raise AIConfigurationError(
            "Embedding model is not configured."
        )

    client = get_gemini_client()

    response = client.models.embed_content(
        model=model,
        contents=text,
    )

    if not response.embeddings:
        raise AIInvalidResponseError(
            "AI returned no embeddings."
        )

    values = response.embeddings[0].values

    if not values:
        raise AIInvalidResponseError(
            "AI returned an empty embedding."
        )

    return values

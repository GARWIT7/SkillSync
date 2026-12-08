
import math


def cosine_similarity(
    vector_a: list[float],
    vector_b: list[float]
) -> float:

    if not vector_a or not vector_b:
        raise ValueError("Vectors cannot be empty.")

    if len(vector_a) != len(vector_b):
        raise ValueError("Vectors must have equal dimensions.")

    # Calculate dot product
    dot_product = sum(
        a * b for a, b in zip(vector_a, vector_b)
    )

    # Calculate vector magnitudes
    magnitude_a = math.sqrt(
        sum(a * a for a in vector_a)
    )

    magnitude_b = math.sqrt(
        sum(b * b for b in vector_b)
    )

    if magnitude_a == 0 or magnitude_b == 0:
        raise ValueError("Vector magnitude cannot be zero.")

    # Calculate cosine similarity
    similarity = dot_product / (
        magnitude_a * magnitude_b
    )

    return max(-1.0, min(1.0, similarity))

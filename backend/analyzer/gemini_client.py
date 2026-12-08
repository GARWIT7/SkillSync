
import os
from google import genai
from google.genai import types


def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError("GEMINI_API_KEY is not configured.")

    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            timeout=30000,
            retry_options=types.HttpRetryOptions(
                attempts=3,
                initial_delay=1.0,
                max_delay=5.0,
                exp_base=2.0,
                jitter=0.5,
                http_status_codes=[500, 502, 503, 504],
            ),
        ),
    )


def get_gemini_model():
    model = os.getenv("GEMINI_MODEL")

    if not model:
        raise ValueError("GEMINI_MODEL is not configured.")

    return model

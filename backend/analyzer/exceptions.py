class AIServiceError(Exception):
    """Base exception for AI service failures."""
    pass


class AIServiceUnavailableError(AIServiceError):
    """Raised when the AI provider is unavailable."""
    pass


class AIRateLimitError(AIServiceError):
    """Raised when the AI provider rate limit is exceeded."""
    pass


class AIInvalidResponseError(AIServiceError):
    """Raised when the AI response cannot be validated."""
    pass


class AIConfigurationError(AIServiceError):
    """Raised when AI configuration is invalid."""
    pass

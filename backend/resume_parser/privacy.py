
import re


# Email addresses
EMAIL_PATTERN = re.compile(
    r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"
)


# Website and social profile URLs
URL_PATTERN = re.compile(
    r"(?:https?://|www\.)[^\s<>]+"
    r"|\b(?:github\.com|linkedin\.com|gitlab\.com|"
    r"bitbucket\.org|leetcode\.com)/[^\s<>]+",
    re.IGNORECASE,
)


# Indian PAN number format
PAN_PATTERN = re.compile(
    r"\b[A-Z]{5}[0-9]{4}[A-Z]\b",
    re.IGNORECASE,
)


# Aadhaar-like 12-digit identifiers
AADHAAR_PATTERN = re.compile(
    r"(?<!\d)[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}(?!\d)"
)


# Common Indian mobile number formats
PHONE_PATTERN = re.compile(
    r"(?<!\w)"
    r"(?:\+91[ -]?|0)?"
    r"[6-9]\d{4}[ -]?\d{5}"
    r"(?!\w)"
)


# Explicitly labelled phone numbers
LABELLED_PHONE_PATTERN = re.compile(
    r"(?im)"
    r"(\b(?:phone|mobile|telephone|contact number|"
    r"whatsapp)\s*[:\-]\s*)"
    r"(\+?\d[\d ().\-]{6,20}\d)"
)


# Explicitly labelled address lines
ADDRESS_PATTERN = re.compile(
    r"(?im)"
    r"^([ \t]*(?:home address|permanent address|"
    r"residential address|postal address|address)"
    r"[ \t]*:[ \t]*)[^\r\n]+"
)


def redact_resume_pii(resume_text: str) -> str:
    """
    Redact unnecessary personal information from resume text
    before sending it to an external AI service.

    Preserve names, education, technical skills, projects,
    experience and other information required by SkillSync.
    """

    if not isinstance(resume_text, str):
        raise ValueError("Resume text must be a string.")

    if not resume_text.strip():
        raise ValueError("Resume text cannot be empty.")

    redacted_text = resume_text

    # Remove email addresses
    redacted_text = EMAIL_PATTERN.sub(
        "[EMAIL REDACTED]",
        redacted_text,
    )

    # Remove website and social profile URLs
    redacted_text = URL_PATTERN.sub(
        "[URL REDACTED]",
        redacted_text,
    )

    # Remove PAN-like identifiers
    redacted_text = PAN_PATTERN.sub(
        "[PAN REDACTED]",
        redacted_text,
    )

    # Remove Aadhaar-like identifiers
    redacted_text = AADHAAR_PATTERN.sub(
        "[AADHAAR REDACTED]",
        redacted_text,
    )

    # Remove explicitly labelled phone numbers
    redacted_text = LABELLED_PHONE_PATTERN.sub(
        r"\1[PHONE REDACTED]",
        redacted_text,
    )

    # Remove common Indian mobile numbers
    redacted_text = PHONE_PATTERN.sub(
        "[PHONE REDACTED]",
        redacted_text,
    )

    # Remove explicitly labelled address lines
    redacted_text = ADDRESS_PATTERN.sub(
        r"\1[ADDRESS REDACTED]",
        redacted_text,
    )

    return redacted_text

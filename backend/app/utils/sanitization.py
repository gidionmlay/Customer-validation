from __future__ import annotations

import re

FORMULA_TRIGGER_CHARS = ("=", "+", "-", "@", "\t", "\r")
EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
PHONE_REGEX = re.compile(r"^\+?[0-9\s\-()]{7,20}$")


def normalize_plain_text(value: str, *, max_length: int | None = None) -> str:
    """Trim outer whitespace while preserving internal spacing, line breaks, and Unicode."""
    cleaned = value.strip()
    if max_length is not None and len(cleaned) > max_length:
        raise ValueError(f"Text exceeds maximum length of {max_length} characters.")
    return cleaned


def escape_spreadsheet_formula(value: str) -> str:
    """Neutralize spreadsheet formula injection for user-entered text cells.

    Prefixes any string whose first non-empty character (or leading control char)
    could trigger formula evaluation in Google Sheets (=, +, -, @, tab, CR) with
    a leading single quote.
    """
    if not value:
        return value
    stripped_leading = value.lstrip(" ")
    if value.startswith(FORMULA_TRIGGER_CHARS) or (
        stripped_leading and stripped_leading[0] in FORMULA_TRIGGER_CHARS
    ):
        return f"'{value}"
    return value


def classify_contact(contact: str) -> str:
    """Classify a validated contact string as email, phone, or other."""
    trimmed = contact.strip()
    if EMAIL_REGEX.match(trimmed):
        return "email"
    digits = re.sub(r"\D", "", trimmed)
    if PHONE_REGEX.match(trimmed) and len(digits) >= 7:
        return "phone"
    return "other"


def is_valid_contact(contact: str) -> bool:
    """Validate that contact is a plausible email address or phone number."""
    trimmed = contact.strip()
    if not trimmed or len(trimmed) > 120:
        return False
    return classify_contact(trimmed) in {"email", "phone"}

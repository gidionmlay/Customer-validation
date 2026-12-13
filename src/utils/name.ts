export const PREFERRED_NAME_MAX_LENGTH = 60;

export interface NameValidationResult {
  valid: boolean;
  cleaned: string;
  errorKey?: string;
}

/**
 * Cleans a preferred name while preserving Unicode characters,
 * internal spaces, apostrophes, hyphens, and original capitalization.
 */
export function sanitizePreferredName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/**
 * Validates an optional preferred name.
 * Empty values are valid because name collection is optional.
 */
export function validatePreferredName(raw: string): NameValidationResult {
  const cleaned = sanitizePreferredName(raw);

  if (cleaned.length > PREFERRED_NAME_MAX_LENGTH) {
    return {
      valid: false,
      cleaned,
      errorKey: 'onboarding.name.errors.tooLong',
    };
  }

  return {
    valid: true,
    cleaned,
  };
}

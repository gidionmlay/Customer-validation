export interface PersonalizedCopyOptions {
  preferredName?: string;
  named: string;
  fallback: string;
}

/**
 * Returns personalized copy when a preferred name is present,
 * or a calm generic fallback when omitted.
 */
export function getPersonalizedCopy({
  preferredName,
  named,
  fallback,
}: PersonalizedCopyOptions): string {
  const trimmed = preferredName?.trim();
  if (!trimmed) {
    return fallback;
  }

  return named.replace(/\{\{\s*name\s*\}\}/g, trimmed);
}

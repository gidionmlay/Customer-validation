export type OnboardingAnalyticsEvent =
  | 'onboarding_started'
  | 'language_selected'
  | 'research_consent_given'
  | 'preferred_name_added'
  | 'preferred_name_skipped'
  | 'onboarding_completed';

export interface AnalyticsEventPayload {
  event: OnboardingAnalyticsEvent;
  timestamp: string;
  metadata?: Record<string, string | boolean | number>;
}

const DISALLOWED_KEYS = new Set(['preferredName', 'name', 'email', 'phone']);

/**
 * Lightweight internal event abstraction for future analytics.
 * No external analytics services are connected in Phase 03.
 * Never logs or forwards preferredName or personally identifiable information.
 */
export function trackOnboardingEvent(
  event: OnboardingAnalyticsEvent,
  metadata?: Record<string, string | boolean | number>,
): AnalyticsEventPayload {
  const safeMetadata = metadata
    ? Object.fromEntries(Object.entries(metadata).filter(([key]) => !DISALLOWED_KEYS.has(key)))
    : undefined;

  return {
    event,
    timestamp: new Date().toISOString(),
    ...(safeMetadata && Object.keys(safeMetadata).length > 0 ? { metadata: safeMetadata } : {}),
  };
}

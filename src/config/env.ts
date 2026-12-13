import type { SurveyLanguage } from '@/types/survey';

/**
 * Public frontend environment configuration.
 * All VITE_* values are embedded into the client bundle and must never contain secrets.
 */
export interface PublicAppConfig {
  appName: string;
  surveyVersion: string;
  defaultLanguage: SurveyLanguage;
  appsScriptUrl: string;
}

function resolveDefaultLanguage(raw: string | undefined): SurveyLanguage {
  return raw === 'sw' ? 'sw' : 'en';
}

export const appConfig: PublicAppConfig = {
  appName: import.meta.env.VITE_APP_NAME || 'My Steward',
  surveyVersion: import.meta.env.VITE_SURVEY_VERSION || '2.0.0',
  defaultLanguage: resolveDefaultLanguage(import.meta.env.VITE_DEFAULT_LANGUAGE),
  appsScriptUrl: import.meta.env.VITE_APPS_SCRIPT_URL || '',
};

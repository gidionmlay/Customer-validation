import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { appConfig } from '@/config/env';
import enCommon from '@/locales/en/common.json';
import enSurvey from '@/locales/en/survey.json';
import swCommon from '@/locales/sw/common.json';
import swSurvey from '@/locales/sw/survey.json';

export const SUPPORTED_LANGUAGES = ['en', 'sw'] as const;

export const i18nResources = {
  en: {
    common: {
      ...enCommon,
      ...enSurvey,
    },
  },
  sw: {
    common: {
      ...swCommon,
      ...swSurvey,
    },
  },
} as const;

function humanizeMissingKey(key: string): string {
  const segment = key.split('.').pop() ?? key;
  return segment
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^\w/, (c) => c.toUpperCase());
}

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: i18nResources,
    lng: appConfig.defaultLanguage,
    fallbackLng: 'en',
    defaultNS: 'common',
    ns: ['common'],
    saveMissing: import.meta.env.DEV,
    missingKeyHandler: (lngs, ns, key) => {
      if (import.meta.env.DEV) {
        console.warn(
          `[My Steward i18n] Missing translation key "${ns}:${key}" for [${lngs.join(', ')}]`,
        );
      }
    },
    parseMissingKeyHandler: (key) => humanizeMissingKey(key),
    interpolation: {
      escapeValue: false,
    },
  });
}

export default i18n;

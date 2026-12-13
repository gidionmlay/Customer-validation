import { useEffect, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { MotionProvider } from '@/components/motion/MotionProvider';
import i18n from '@/config/i18n';
import { useSurveyStore } from '@/stores/surveyStore';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const language = useSurveyStore((state) => state.language);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  return (
    <I18nextProvider i18n={i18n}>
      <MotionProvider>{children}</MotionProvider>
    </I18nextProvider>
  );
}

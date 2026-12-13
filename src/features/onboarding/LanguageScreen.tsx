import { useTranslation } from 'react-i18next';
import { BalancedSurveyLayout, SurveyNavigation } from '@/components/layout';
import { SelectionCard } from '@/components/ui';
import type { SurveyLanguage } from '@/types/survey';

export interface LanguageScreenProps {
  selectedLanguage: SurveyLanguage;
  onSelectLanguage: (language: SurveyLanguage) => void;
  onBack: () => void;
  onContinue: () => void;
}

const LANGUAGE_OPTIONS: SurveyLanguage[] = ['en', 'sw'];

export function LanguageScreen({
  selectedLanguage,
  onSelectLanguage,
  onBack,
  onContinue,
}: LanguageScreenProps) {
  const { t } = useTranslation('common');

  return (
    <BalancedSurveyLayout
      variant="single"
      accent="lavender"
      sectionLabel={t('onboarding.language.sectionLabel')}
      question={t('onboarding.language.title')}
      description={t('onboarding.language.description')}
      navigation={
        <SurveyNavigation
          onBack={onBack}
          onContinue={onContinue}
          backLabel={t('onboarding.nav.back')}
          continueLabel={t('onboarding.nav.continue')}
        />
      }
    >
      <div
        role="radiogroup"
        aria-label={t('onboarding.language.title')}
        className="flex flex-col gap-3.5"
      >
        {LANGUAGE_OPTIONS.map((code) => (
          <SelectionCard
            key={code}
            mode="single"
            title={t(`onboarding.language.options.${code}.title`)}
            description={t(`onboarding.language.options.${code}.description`)}
            selected={selectedLanguage === code}
            onSelect={() => onSelectLanguage(code)}
          />
        ))}
      </div>
    </BalancedSurveyLayout>
  );
}

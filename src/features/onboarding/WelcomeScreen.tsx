import { useState } from 'react';
import { ArrowRight, Clock, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BalancedSurveyLayout } from '@/components/layout';
import { ExpandableContent } from '@/components/motion/ExpandableContent';
import { Alert, Button } from '@/components/ui';

export interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const { t } = useTranslation('common');
  const [showMoreInfo, setShowMoreInfo] = useState(false);

  return (
    <BalancedSurveyLayout
      variant="welcome"
      accent="lavender"
      sectionLabel={t('onboarding.welcome.editorialLabel')}
      question={t('onboarding.welcome.title')}
      navigation={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            variant="primary"
            size="lg"
            onClick={onStart}
            trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
            className="w-full sm:w-auto"
          >
            {t('onboarding.welcome.primaryCta')}
          </Button>
          <Button
            variant="text"
            size="md"
            aria-expanded={showMoreInfo}
            onClick={() => setShowMoreInfo((prev) => !prev)}
            className="w-full sm:w-auto"
          >
            {t('onboarding.welcome.secondaryCta')}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 text-body-large text-[var(--color-text-secondary)]">
        <p>{t('onboarding.welcome.body1')}</p>
        <p>{t('onboarding.welcome.body2')}</p>
        <p className="font-medium text-[var(--color-text-primary)]">
          {t('onboarding.welcome.body3')}
        </p>

        <div className="mt-2 flex flex-wrap gap-4 text-body-small text-[var(--color-text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            {t('onboarding.welcome.duration')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            {t('onboarding.welcome.languagesAvailable')}
          </span>
        </div>

        <ExpandableContent open={showMoreInfo}>
          {showMoreInfo ? (
            <Alert variant="info" title={t('onboarding.welcome.moreInfoTitle')} className="mt-2">
              {t('onboarding.welcome.moreInfoBody')}
            </Alert>
          ) : null}
        </ExpandableContent>
      </div>
    </BalancedSurveyLayout>
  );
}

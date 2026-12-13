import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BalancedSurveyLayout, SurveyNavigation } from '@/components/layout';
import { ExpandableContent } from '@/components/motion/ExpandableContent';
import { Alert, Button, Checkbox, Surface } from '@/components/ui';

export interface PrivacyConsentScreenProps {
  consentGiven: boolean;
  onConsentChange: (accepted: boolean) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function PrivacyConsentScreen({
  consentGiven,
  onConsentChange,
  onBack,
  onContinue,
}: PrivacyConsentScreenProps) {
  const { t } = useTranslation('common');
  const [showFullInfo, setShowFullInfo] = useState(false);

  const privacyPoints = [
    t('onboarding.privacy.points.voluntary'),
    t('onboarding.privacy.points.skippable'),
    t('onboarding.privacy.points.researchOnly'),
    t('onboarding.privacy.points.noSensitive'),
    t('onboarding.privacy.points.contactOptional'),
  ];

  return (
    <BalancedSurveyLayout
      variant="single"
      accent="lavender"
      sectionLabel={t('onboarding.privacy.sectionLabel')}
      question={t('onboarding.privacy.title')}
      description={t('onboarding.privacy.description')}
      navigation={
        <SurveyNavigation
          onBack={onBack}
          onContinue={onContinue}
          continueDisabled={!consentGiven}
          backLabel={t('onboarding.nav.back')}
          continueLabel={t('onboarding.nav.continue')}
        />
      }
    >
      <div className="flex flex-col gap-5">
        <Surface variant="flat" className="p-5 sm:p-6">
          <ul className="flex flex-col gap-2.5 text-body-small text-[var(--color-text-secondary)]">
            {privacyPoints.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-action-primary)]"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4">
            <Button
              variant="text"
              size="sm"
              aria-expanded={showFullInfo}
              onClick={() => setShowFullInfo((prev) => !prev)}
              className="px-0"
            >
              {showFullInfo ? t('onboarding.privacy.hideMore') : t('onboarding.privacy.readMore')}
            </Button>
          </div>

          <ExpandableContent open={showFullInfo}>
            {showFullInfo ? (
              <Alert variant="info" title={t('onboarding.privacy.fullInfoTitle')} className="mt-3">
                {t('onboarding.privacy.fullInfoBody')}
              </Alert>
            ) : null}
          </ExpandableContent>
        </Surface>

        <div className="rounded-[var(--card-radius)] border border-[var(--color-border-default)] bg-[var(--color-surface-primary)] p-4">
          <Checkbox
            label={t('onboarding.privacy.consentLabel')}
            checked={consentGiven}
            onChange={(e) => onConsentChange(e.target.checked)}
          />
          {!consentGiven ? (
            <p className="mt-1 pl-8 text-caption text-[var(--color-text-muted)]">
              {t('onboarding.privacy.consentRequiredHint')}
            </p>
          ) : null}
        </div>
      </div>
    </BalancedSurveyLayout>
  );
}

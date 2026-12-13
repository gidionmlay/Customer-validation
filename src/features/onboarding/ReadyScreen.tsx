import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SectionTransitionLayout } from '@/components/layout';
import { Button } from '@/components/ui';
import { getPersonalizedCopy } from '@/utils/personalization';

export interface ReadyScreenProps {
  preferredName: string;
  onBack: () => void;
  onBegin: () => void;
}

export function ReadyScreen({ preferredName, onBack, onBegin }: ReadyScreenProps) {
  const { t } = useTranslation('common');

  const greeting = getPersonalizedCopy({
    preferredName,
    named: t('onboarding.ready.greetingNamed', { name: '{{name}}' }),
    fallback: t('onboarding.ready.greetingFallback'),
  });

  return (
    <div className="mx-auto flex w-full max-w-[var(--content-default)] flex-col gap-6">
      <div>
        <p className="text-heading-3 text-[var(--color-action-primary)]">{greeting}</p>
        <p className="mt-2 text-body-large text-[var(--color-text-secondary)]">
          {t('onboarding.ready.reassurance')}
        </p>
      </div>

      <SectionTransitionLayout
        sectionNumber={t('onboarding.ready.sectionLabel')}
        statement={t('onboarding.ready.statement')}
        supportingLine={t('onboarding.ready.supportingLine')}
        navigation={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              variant="primary"
              size="lg"
              onClick={onBegin}
              trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
              className="w-full sm:w-auto"
            >
              {t('onboarding.ready.cta')}
            </Button>
            <Button
              variant="ghost"
              size="md"
              onClick={onBack}
              leadingIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
              className="w-full sm:w-auto"
            >
              {t('onboarding.nav.back')}
            </Button>
          </div>
        }
      />
    </div>
  );
}

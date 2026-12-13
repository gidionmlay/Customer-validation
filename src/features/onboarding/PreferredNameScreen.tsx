import { useState, type FormEvent } from 'react';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BalancedSurveyLayout, SurveyNavigation } from '@/components/layout';
import { TextInput } from '@/components/ui';
import { validatePreferredName } from '@/utils/name';

export interface PreferredNameScreenProps {
  initialName: string;
  onSaveName: (cleanedName: string) => void;
  onSkip: () => void;
  onBack: () => void;
}

export function PreferredNameScreen({
  initialName,
  onSaveName,
  onSkip,
  onBack,
}: PreferredNameScreenProps) {
  const { t } = useTranslation('common');
  const [draftName, setDraftName] = useState(initialName);
  const [errorKey, setErrorKey] = useState<string | undefined>(undefined);

  const handleSubmit = (event?: FormEvent) => {
    event?.preventDefault();
    const result = validatePreferredName(draftName);
    if (!result.valid) {
      setErrorKey(result.errorKey);
      return;
    }
    setErrorKey(undefined);
    onSaveName(result.cleaned);
  };

  return (
    <BalancedSurveyLayout
      variant="reflective"
      accent="mint"
      sectionLabel={t('onboarding.name.sectionLabel')}
      question={t('onboarding.name.title')}
      description={t('onboarding.name.description')}
      reassurance={t('onboarding.name.panelContext')}
      navigation={
        <SurveyNavigation
          onBack={onBack}
          onContinue={() => handleSubmit()}
          onSkip={onSkip}
          backLabel={t('onboarding.nav.back')}
          continueLabel={t('onboarding.nav.continue')}
          skipLabel={t('onboarding.name.skipCta')}
        />
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <TextInput
          label={t('onboarding.name.inputLabel')}
          placeholder={t('onboarding.name.placeholder')}
          value={draftName}
          onChange={(e) => {
            setDraftName(e.target.value);
            if (errorKey) {
              const check = validatePreferredName(e.target.value);
              if (check.valid) setErrorKey(undefined);
            }
          }}
          error={errorKey ? t(errorKey) : undefined}
          leadingIcon={<Sparkles className="h-4 w-4" strokeWidth={1.5} />}
          autoComplete="given-name"
        />
      </form>
    </BalancedSurveyLayout>
  );
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExpandableContent } from '@/components/motion/ExpandableContent';
import { Alert, Button, Checkbox } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface ConsentQuestionProps {
  consentLabel: string;
  checked: boolean;
  onChange: (checked: boolean, consentedAt?: string) => void;
  fullInfoTitle?: string;
  fullInfoBody?: string;
  disabled?: boolean;
  className?: string;
}

export function ConsentQuestion({
  consentLabel,
  checked,
  onChange,
  fullInfoTitle,
  fullInfoBody,
  disabled = false,
  className,
}: ConsentQuestionProps) {
  const { t } = useTranslation('common');
  const [showFullInfo, setShowFullInfo] = useState(false);

  const handleToggle = (nextChecked: boolean) => {
    onChange(nextChecked, nextChecked ? new Date().toISOString() : undefined);
  };

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="rounded-[var(--card-radius)] border border-[var(--color-border-default)] bg-[var(--color-surface-primary)] p-4">
        <Checkbox
          label={consentLabel}
          checked={checked}
          disabled={disabled}
          onChange={(e) => handleToggle(e.target.checked)}
        />
      </div>

      {fullInfoBody ? (
        <div>
          <Button
            variant="text"
            size="sm"
            aria-expanded={showFullInfo}
            onClick={() => setShowFullInfo((prev) => !prev)}
            className="px-0"
          >
            {showFullInfo ? t('onboarding.privacy.hideMore') : t('onboarding.privacy.readMore')}
          </Button>

          <ExpandableContent open={showFullInfo}>
            {showFullInfo ? (
              <Alert variant="info" title={fullInfoTitle} className="mt-2">
                {fullInfoBody}
              </Alert>
            ) : null}
          </ExpandableContent>
        </div>
      ) : null}
    </div>
  );
}

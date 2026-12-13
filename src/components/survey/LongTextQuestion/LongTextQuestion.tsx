import { useTranslation } from 'react-i18next';
import { Button, Textarea } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface LongTextQuestionProps {
  label: string;
  description?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  showCharacterCount?: boolean;
  autoResize?: boolean;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  onSkip?: () => void;
  skipLabel?: string;
  className?: string;
}

export function LongTextQuestion({
  label,
  description,
  placeholder,
  value,
  onChange,
  maxLength,
  showCharacterCount = false,
  autoResize = true,
  required = false,
  disabled = false,
  error,
  onSkip,
  skipLabel,
  className,
}: LongTextQuestionProps) {
  const { t } = useTranslation('common');

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <Textarea
        label={label}
        description={description}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={maxLength}
        showCharacterCount={showCharacterCount}
        autoResize={autoResize}
        minHeight={144}
        required={required}
        disabled={disabled}
        error={error}
      />

      {onSkip ? (
        <div>
          <Button variant="text" size="sm" onClick={onSkip} disabled={disabled} className="px-0">
            {skipLabel ?? t('onboarding.nav.skip')}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

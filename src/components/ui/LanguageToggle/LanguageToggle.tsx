import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSurveyStore } from '@/stores/surveyStore';
import type { SurveyLanguage } from '@/types/survey';
import { cn } from '@/utils/cn';

export interface LanguageToggleProps {
  value?: SurveyLanguage;
  onChange?: (language: SurveyLanguage) => void;
  className?: string;
}

const LANGUAGES: Array<{ code: SurveyLanguage }> = [{ code: 'en' }, { code: 'sw' }];

export function LanguageToggle({ value, onChange, className }: LanguageToggleProps) {
  const { t, i18n } = useTranslation('common');
  const storeLanguage = useSurveyStore((state) => state.language);
  const setStoreLanguage = useSurveyStore((state) => state.setLanguage);

  const activeLanguage = value ?? storeLanguage;

  const handleSelect = (next: SurveyLanguage) => {
    if (onChange) {
      onChange(next);
    } else {
      setStoreLanguage(next);
    }
    void i18n.changeLanguage(next);
  };

  return (
    <div
      role="group"
      aria-label={t('app.languageLabel')}
      className={cn(
        'inline-flex items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-border-default)] bg-[var(--color-surface-primary)] p-1',
        className,
      )}
    >
      <Globe
        className="ml-2 h-4 w-4 text-[var(--color-text-muted)]"
        strokeWidth={1.5}
        aria-hidden="true"
      />
      {LANGUAGES.map((lang) => {
        const isActive = activeLanguage === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            aria-pressed={isActive}
            onClick={() => handleSelect(lang.code)}
            className={cn(
              'min-h-[36px] min-w-[40px] rounded-[var(--radius-sm)] px-2.5 py-1 text-caption font-semibold uppercase transition-colors duration-[var(--duration-fast)] cursor-pointer',
              isActive
                ? 'bg-[var(--color-action-primary)] text-[var(--color-text-inverse)]'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-selected-surface)]/50 hover:text-[var(--color-text-primary)]',
            )}
          >
            {lang.code}
          </button>
        );
      })}
    </div>
  );
}

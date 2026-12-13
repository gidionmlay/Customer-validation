import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface SurveyNavigationProps {
  onBack?: () => void;
  onContinue?: () => void;
  onSkip?: () => void;
  onFinish?: () => void;
  backLabel?: string;
  continueLabel?: string;
  skipLabel?: string;
  finishLabel?: string;
  backDisabled?: boolean;
  continueDisabled?: boolean;
  loading?: boolean;
  className?: string;
}

/**
 * Consistent survey navigation.
 * Mobile places the primary action first for one-handed reachability;
 * Desktop uses a calm left/right editorial balance.
 */
export function SurveyNavigation({
  onBack,
  onContinue,
  onSkip,
  onFinish,
  backLabel = 'Back',
  continueLabel = 'Continue',
  skipLabel = 'Skip for now',
  finishLabel = 'Complete survey',
  backDisabled = false,
  continueDisabled = false,
  loading = false,
  className,
}: SurveyNavigationProps) {
  const primaryHandler = onFinish ?? onContinue;
  const primaryLabel = onFinish ? finishLabel : continueLabel;
  const primaryIcon = onFinish ? (
    <Check className="h-4 w-4" strokeWidth={1.75} />
  ) : (
    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
  );

  return (
    <nav
      aria-label="Survey navigation"
      className={cn(
        'flex w-full flex-col gap-3 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      {/* Primary action first in DOM for mobile ergonomics, aligned right on desktop */}
      <div className="flex flex-col gap-2 sm:order-2 sm:flex-row sm:items-center sm:gap-3">
        {primaryHandler ? (
          <Button
            variant="primary"
            size="lg"
            onClick={primaryHandler}
            disabled={continueDisabled}
            loading={loading}
            trailingIcon={primaryIcon}
            className="w-full sm:w-auto"
          >
            {primaryLabel}
          </Button>
        ) : null}

        {onSkip ? (
          <Button
            variant="text"
            size="md"
            onClick={onSkip}
            disabled={loading}
            className="w-full sm:order-first sm:w-auto"
          >
            {skipLabel}
          </Button>
        ) : null}
      </div>

      <div className="sm:order-1">
        {onBack ? (
          <Button
            variant="ghost"
            size="md"
            onClick={onBack}
            disabled={backDisabled || loading}
            leadingIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
            className="w-full sm:w-auto"
          >
            {backLabel}
          </Button>
        ) : null}
      </div>
    </nav>
  );
}

import { ArrowLeft, ArrowRight } from 'lucide-react';

interface StepNavigationFooterProps {
  onBack?: () => void;
  backLabel?: string;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  helperText?: string;
}

export function StepNavigationFooter({
  onBack,
  backLabel = 'Previous Step',
  onNext,
  nextLabel = 'Continue',
  nextDisabled = false,
  helperText,
}: StepNavigationFooterProps) {
  return (
    <div className="mt-10 pt-5 border-t border-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 no-print">
      <div className="flex items-center gap-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 py-2.5 px-4 rounded-md border border-line bg-surface text-sm font-medium text-ink hover:bg-canvas cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            {backLabel}
          </button>
        )}
        {helperText && (
          <p className="text-xs text-ink-subtle">{helperText}</p>
        )}
      </div>
      {onNext && (
        <button
          type="button"
          onClick={onNext}
          disabled={nextDisabled}
          className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
        >
          {nextLabel}
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      )}
    </div>
  );
}

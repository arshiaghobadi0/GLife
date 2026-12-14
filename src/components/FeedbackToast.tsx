import { Award, CheckCircle2, Info, Sparkles, AlertTriangle, X } from 'lucide-react';
import { ActionFeedback, Language } from '../types/glife';

interface FeedbackToastProps {
  feedback: ActionFeedback | null;
  lang: Language;
  onDismiss: () => void;
}

export function FeedbackToast({ feedback, lang, onDismiss }: FeedbackToastProps) {
  if (!feedback) return null;

  const message = lang === 'fa' ? feedback.messageFa : feedback.messageEn;
  const detail = lang === 'fa' ? feedback.detailFa : feedback.detailEn;

  const icon =
    feedback.kind === 'levelup' ? (
      <Sparkles className="w-5 h-5 shrink-0 text-[var(--gl-coin)]" />
    ) : feedback.kind === 'badge' ? (
      <Award className="w-5 h-5 shrink-0 text-[var(--gl-coin)]" />
    ) : feedback.kind === 'warning' ? (
      <AlertTriangle className="w-5 h-5 shrink-0 text-[var(--gl-hp)]" />
    ) : feedback.kind === 'info' ? (
      <Info className="w-5 h-5 shrink-0 text-[var(--gl-energy)]" />
    ) : (
      <CheckCircle2 className="w-5 h-5 shrink-0 text-[var(--gl-accent)]" />
    );

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[132px] lg:bottom-7 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100vw-2rem)] gl-sidebar-card rounded-2xl px-4 py-3.5 flex items-start gap-3 transition-all duration-200"
      style={{
        borderColor:
          feedback.kind === 'levelup'
            ? 'var(--gl-coin)'
            : feedback.kind === 'warning'
              ? 'var(--gl-hp)'
              : 'var(--gl-border)',
      }}
    >
      <div className="mt-0.5">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[var(--gl-text)] leading-snug">{message}</p>
        {detail && (
          <p className="text-xs text-[var(--gl-text-secondary)] mt-0.5 leading-relaxed">{detail}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={lang === 'fa' ? 'بستن اعلان' : 'Dismiss notification'}
        className="p-1.5 -m-1 rounded-lg text-[var(--gl-text-muted)] hover:text-[var(--gl-text)] transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

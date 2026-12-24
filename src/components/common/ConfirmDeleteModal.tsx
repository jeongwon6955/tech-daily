import { AlertTriangle } from 'lucide-react';
import { useEffect } from 'react';

interface ConfirmDeleteModalProps {
  open: boolean;
  title: string;
  articleTitle?: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDeleteModal({
  open,
  title,
  articleTitle,
  description,
  confirmLabel = '삭제하기',
  cancelLabel = '취소',
  onConfirm,
  onCancel,
}: ConfirmDeleteModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6 py-8 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md border border-rule-strong bg-surface p-6 shadow-xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
            <AlertTriangle className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="confirm-delete-title"
              className="font-serif text-[1.15rem] font-bold leading-snug text-ink"
            >
              {title}
            </h2>
            {articleTitle && (
              <p className="mt-3 line-clamp-2 break-words border-l-2 border-rule pl-3 text-[13px] font-medium leading-relaxed text-ink-secondary [overflow-wrap:anywhere]">
                {articleTitle}
              </p>
            )}
            <p className="mt-3 break-words text-[13.5px] leading-relaxed text-ink-secondary">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-7 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-sm border border-rule bg-paper px-5 py-2.5 text-[13.5px] font-medium text-ink transition hover:border-rule-strong"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-sm bg-accent px-5 py-2.5 text-[13.5px] font-semibold text-white transition hover:opacity-90"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

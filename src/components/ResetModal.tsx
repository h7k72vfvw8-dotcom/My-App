import { X } from 'lucide-react';

interface ResetModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ResetModal({ isOpen, onConfirm, onCancel }: ResetModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-brand-100 bg-white p-6 shadow-xl dark:border-brand-800 dark:bg-forest-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="reset-modal-title"
            className="font-display text-lg font-bold text-brand-700 dark:text-brand-100"
          >
            إعادة تعيين جميع الإجابات؟
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink/50 transition-colors hover:bg-sand-100 dark:text-slate-300 dark:hover:bg-forest-850"
            aria-label="إغلاق"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-ink/75 dark:text-slate-300">
          سيتم مسح جميع إجابات الاختيار من متعدد وصح أم خطأ، بالإضافة إلى الأسئلة المحفوظة والمقالية التي تم تحديدها كمراجعة.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-10 rounded-xl border border-sand-200 bg-white px-4 text-sm font-bold text-ink/80 transition-colors hover:bg-sand-100 dark:border-forest-850 dark:bg-forest-850 dark:text-slate-200"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-10 rounded-xl bg-red-600 px-4 text-sm font-bold text-white transition-colors hover:bg-red-700"
          >
            تأكيد المسح
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShareModal({ isOpen, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const shareUrl =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://ais-pre-4bbk5ghhkfrbidrthuhedi-1057139764591.europe-west2.run.app';

  const message = `مراجعة شاملة لمادة مبادئ التسويق (الفرقة الثانية نظم المعلومات قطامية — د/ سامح رجب)
أسئلة اختيار من متعدد، صح أم خطأ مع التصحيح الفوري، والأسئلة المقالية بجداول مقارنة منظمة:
${shareUrl}
من إعداد أدهم ومصطفى.`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(message)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md space-y-4 rounded-2xl border border-brand-100 bg-white p-6 shadow-xl dark:border-brand-800 dark:bg-forest-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="share-modal-title" className="font-display text-xl font-bold text-brand-700 dark:text-brand-100">
            شارك المراجعة مع زملائك
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-ink/60 transition-colors hover:bg-sand-100 dark:text-slate-300 dark:hover:bg-forest-850"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <blockquote className="rounded-xl bg-brand-50 p-4 text-center text-base font-bold text-brand-700 dark:bg-brand-900/40 dark:text-brand-100">
          «من دلَّ على خير فله مثل أجر فاعله»
          <footer className="mt-1 text-xs font-medium text-brand-600/80 dark:text-brand-200/80">
            رواه مسلم
          </footer>
        </blockquote>

        <p className="whitespace-pre-line rounded-xl border border-sand-200 bg-sand-50 p-3.5 text-xs leading-6 text-ink/85 dark:border-forest-850 dark:bg-forest-950 dark:text-slate-300">
          {message}
        </p>

        <div className="grid gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-700"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'تم نسخ رسالة الدعوة' : 'نسخ رسالة الدعوة'}</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-center rounded-xl border border-brand-600 text-sm font-bold text-brand-700 transition-colors hover:bg-brand-50 dark:border-brand-500 dark:text-brand-200 dark:hover:bg-forest-850"
            >
              واتساب
            </a>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-center rounded-xl border border-brand-600 text-sm font-bold text-brand-700 transition-colors hover:bg-brand-50 dark:border-brand-500 dark:text-brand-200 dark:hover:bg-forest-850"
            >
              تليجرام
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

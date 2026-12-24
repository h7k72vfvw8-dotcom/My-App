import { ArrowLeft, Share2 } from 'lucide-react';
import { ESSAY_DATA, MCQ_DATA, TF_DATA } from '../data/questions';

interface AboutViewProps {
  onEnterSubject: () => void;
  onOpenShare: () => void;
}

export function AboutView({ onEnterSubject, onOpenShare }: AboutViewProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-2xl border border-brand-100 bg-white p-6 sm:p-8 dark:border-brand-800 dark:bg-forest-900">
        <p className="text-xs font-bold text-gold-700 dark:text-gold-200">
          الفرقة الثانية · نظم المعلومات الإدارية · قطامية
        </p>
        <h1 className="font-display mt-2 text-2xl font-bold text-brand-700 sm:text-3xl dark:text-brand-100">
          عن منصة مراجعة مبادئ التسويق
        </h1>
        <p className="mt-3 text-sm leading-8 text-ink/80 sm:text-base dark:text-slate-300">
          تم تصميم هذه المنصة لمساعدة طلاب الفرقة الثانية (نظم المعلومات الإدارية — قطامية) على مراجعة مادة{' '}
          <strong className="text-brand-700 dark:text-brand-200">مبادئ التسويق</strong> (د/ سامح رجب) بطريقة تفاعلية مريحة وسريعة، تعمل على الجوال والكمبيوتر وتحفظ تقدمك تلقائياً دون أي تسجيل دخول.
        </p>

        <div className="mt-6 grid grid-cols-3 divide-x divide-x-reverse divide-brand-100 overflow-hidden rounded-xl border border-brand-100 bg-sand-50 text-center dark:divide-brand-900 dark:border-brand-800 dark:bg-forest-950">
          <div className="p-4">
            <div className="font-mono tabular-nums text-2xl font-semibold text-brand-700 dark:text-brand-200">
              {MCQ_DATA.length}
            </div>
            <div className="mt-0.5 text-xs font-bold text-ink/65 dark:text-slate-400">اختيار من متعدد</div>
          </div>
          <div className="p-4">
            <div className="font-mono tabular-nums text-2xl font-semibold text-brand-700 dark:text-brand-200">
              {TF_DATA.length}
            </div>
            <div className="mt-0.5 text-xs font-bold text-ink/65 dark:text-slate-400">صح أم خطأ</div>
          </div>
          <div className="p-4">
            <div className="font-mono tabular-nums text-2xl font-semibold text-brand-700 dark:text-brand-200">
              {ESSAY_DATA.length}
            </div>
            <div className="mt-0.5 text-xs font-bold text-ink/65 dark:text-slate-400">أسئلة مقالية</div>
          </div>
        </div>

        <div className="mt-6 space-y-2 border-t border-brand-100 pt-5 text-sm text-ink/80 dark:border-brand-900 dark:text-slate-300">
          <p>
            <strong className="text-brand-700 dark:text-brand-200">المادة العلمية:</strong> د/ سامح رجب
          </p>
          <p>
            <strong className="text-brand-700 dark:text-brand-200">إعداد وتجميع الأسئلة:</strong> أدهم ومصطفى
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onEnterSubject}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-700"
          >
            <span>ابدأ مراجعة مبادئ التسويق</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenShare}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-brand-200 bg-white px-4 text-sm font-bold text-brand-700 transition-colors hover:bg-brand-50 dark:border-brand-700 dark:bg-forest-850 dark:text-brand-100 dark:hover:bg-brand-900/50"
          >
            <Share2 className="h-4 w-4" />
            <span>شارك المنصة</span>
          </button>
        </div>
      </section>
    </div>
  );
}

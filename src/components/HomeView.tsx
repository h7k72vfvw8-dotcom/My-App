import { useState } from 'react';
import { ArrowLeft, BookOpen, ChevronDown, TrendingUp } from 'lucide-react';
import type { StudyTab } from '../types';

interface HomeViewProps {
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  mcqCount: number;
  tfCount: number;
  essayCount: number;
  masteredEssays: number;
  onEnterSubject: (initialTab?: StudyTab) => void;
}

const DAILY_BENEFIT = {
  quote: '«إنَّما الأعمالُ بالنِّيَّاتِ، وإنَّما لكلِّ امرئٍ ما نوى»',
  note: 'جدّد نيتك في طلب العلم؛ فكل دقيقة مراجعة صادقة هي استثمار في مستقبلك وباب لنفع غيرك.',
};

export function HomeView({
  totalQuestions,
  answeredCount,
  correctCount,
  mcqCount,
  tfCount,
  essayCount,
  masteredEssays,
  onEnterSubject,
}: HomeViewProps) {
  const [benefitOpen, setBenefitOpen] = useState(false);
  const progressPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const sections: { tab: StudyTab; title: string; meta: string }[] = [
    { tab: 'mcq', title: 'اختيار من متعدد', meta: `${mcqCount} سؤالاً` },
    { tab: 'tf', title: 'صح أم خطأ', meta: `${tfCount} سؤالاً` },
    { tab: 'essay', title: 'الأسئلة المقالية', meta: `${essayCount} أسئلة` },
    { tab: 'exam', title: 'محاكاة الاختبار', meta: 'اختبار بمؤقت' },
  ];

  return (
    <div className="space-y-6">
      {/* Emerald Hero Banner */}
      <section
        aria-labelledby="home-hero-title"
        className="relative isolate overflow-hidden rounded-2xl bg-brand-800 shadow-xs"
      >
        <img
          src="/src/assets/images/hero_academic_emerald_1798073952402.jpg"
          alt="خلفية زخرفية خضراء هادئة بنقوش هندسية ذهبية"
          referrerPolicy="no-referrer"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-left"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-l from-brand-900/95 via-brand-800/80 to-brand-900/35"
        />

        <div className="flex min-h-48 flex-col justify-center px-6 py-8 sm:min-h-56 sm:px-9">
          <div className="max-w-lg">
            <p className="text-xs font-bold text-gold-200 sm:text-sm">
              الفرقة الثانية · نظم المعلومات الإدارية · قطامية
            </p>
            <h1
              id="home-hero-title"
              className="font-display mt-2 text-2xl font-bold leading-tight text-white sm:text-4xl"
            >
              أهلًا بك في مراجعة مبادئ التسويق
            </h1>
            <p className="mt-2.5 text-sm leading-7 text-white/90 sm:text-base">
              راجع دروس د/ سامح رجب واختبر فهمك بأسئلة تفاعلية بتصحيح فوري، مع جداول مقارنة منظمة للأسئلة المقالية.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onEnterSubject('mcq')}
                className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand-700 transition-colors hover:bg-sand-50 active:scale-[0.99]"
              >
                <span>ابدأ المراجعة الآن</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => onEnterSubject('exam')}
                className="inline-flex min-h-11 items-center whitespace-nowrap rounded-xl border border-white/35 bg-white/10 px-4 py-2.5 text-sm font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                اختبار سريع
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Active Subject Section */}
      <section aria-labelledby="home-subjects-title" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="home-subjects-title"
            className="font-display flex items-center gap-2 text-lg font-bold text-brand-700 sm:text-xl dark:text-brand-100"
          >
            <BookOpen className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            <span>المادة الدراسية</span>
          </h2>
          <span className="text-xs font-bold text-ink/65 dark:text-slate-400">
            د/ سامح رجب
          </span>
        </div>

        <article className="space-y-5 rounded-2xl border border-brand-200 bg-white p-5 sm:p-6 dark:border-brand-800 dark:bg-forest-900">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/50 dark:text-brand-200"
              >
                <TrendingUp className="h-7 w-7" />
              </span>
              <div>
                <div className="text-xs font-bold text-brand-600 dark:text-brand-300">
                  متاح الآن · مراجعة شاملة للمنهج
                </div>
                <h3 className="font-display mt-0.5 text-xl font-bold leading-snug text-brand-700 dark:text-white">
                  مبادئ التسويق
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-ink/65 dark:text-slate-400 tabular-nums">
                  {mcqCount} اختيار من متعدد · {tfCount} صح أم خطأ · {essayCount} أسئلة مقالية
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onEnterSubject('mcq')}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand-600 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-700"
            >
              <span>افتح المادة</span>
              <ArrowLeft className="h-4 w-4 shrink-0" />
            </button>
          </div>

          <div className="space-y-2 border-t border-brand-100/80 pt-4 dark:border-brand-900/70">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-ink/75 dark:text-slate-300 tabular-nums">
              <span>
                التقدم: {answeredCount}/{totalQuestions} ({progressPct}%)
                {answeredCount > 0 ? ` · دقة ${accuracy}%` : ''}
              </span>
              <span>المقالي المراجَع: {masteredEssays}/{essayCount}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-brand-50 dark:bg-forest-850">
              <div
                className="h-full origin-right bg-brand-600 transition-transform duration-300 dark:bg-brand-500"
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {sections.map((sec) => (
              <button
                key={sec.tab}
                type="button"
                onClick={() => onEnterSubject(sec.tab)}
                className="flex flex-col items-start gap-1 rounded-xl border border-sand-200 bg-sand-50/75 p-3.5 text-right transition-colors hover:border-brand-500 hover:bg-brand-50 dark:border-forest-850 dark:bg-forest-950/60 dark:hover:border-brand-500 dark:hover:bg-brand-900/35"
              >
                <span className="text-sm font-bold text-brand-700 dark:text-brand-100">
                  {sec.title}
                </span>
                <span className="text-xs font-semibold text-ink/60 dark:text-slate-400 tabular-nums">
                  {sec.meta}
                </span>
              </button>
            ))}
          </div>
        </article>
      </section>

      {/* Daily Benefit Strip */}
      <section
        aria-labelledby="daily-benefit-title"
        className="overflow-hidden rounded-2xl border border-gold-200/80 bg-gold-50/70 dark:border-gold-700/40 dark:bg-gold-700/10"
      >
        <button
          type="button"
          onClick={() => setBenefitOpen((prev) => !prev)}
          aria-expanded={benefitOpen}
          className="flex min-h-13 w-full items-center justify-between gap-3 px-5 py-3 text-right transition-colors hover:bg-gold-100/40 dark:hover:bg-gold-700/20"
        >
          <p className="min-w-0 truncate text-xs leading-6 text-ink/85 sm:text-sm dark:text-slate-200">
            <span id="daily-benefit-title" className="ml-2 font-extrabold text-gold-700 dark:text-gold-200">
              فائدة اليوم:
            </span>
            <span className="font-semibold text-brand-700 dark:text-brand-100">
              {DAILY_BENEFIT.quote}
            </span>
          </p>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-gold-700 transition-transform duration-200 dark:text-gold-200 ${
              benefitOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
        {benefitOpen && (
          <div className="border-t border-gold-200/60 px-5 py-3 text-sm leading-relaxed text-ink/80 dark:border-gold-700/30 dark:text-slate-300">
            {DAILY_BENEFIT.note}
          </div>
        )}
      </section>
    </div>
  );
}

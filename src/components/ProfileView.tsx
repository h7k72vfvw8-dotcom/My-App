import { ArrowLeft, Bookmark, Moon, RotateCcw, Sun } from 'lucide-react';
import { ESSAY_DATA, MCQ_DATA, MCQ_TOPICS, TF_DATA, TF_TOPICS } from '../data/questions';
import type { StudyProgress, StudyTab } from '../types';

interface ProfileViewProps {
  progress: StudyProgress;
  correctCount: number;
  wrongCount: number;
  onToggleDarkMode: () => void;
  onRequestReset: () => void;
  onJumpToTab: (tab: StudyTab) => void;
}

export function ProfileView({
  progress,
  correctCount,
  wrongCount,
  onToggleDarkMode,
  onRequestReset,
  onJumpToTab,
}: ProfileViewProps) {
  const totalQuestions = MCQ_DATA.length + TF_DATA.length;
  const answeredCount = correctCount + wrongCount;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const totalBookmarks = progress.bookmarkedMcq.length + progress.bookmarkedTf.length;

  const mcqTopicStats = MCQ_TOPICS.map((topic) => {
    const items = MCQ_DATA.filter((q) => q.topic === topic);
    const done = items.filter((q) => progress.mcqAnswers[q.id] !== undefined).length;
    const ok = items.filter((q) => progress.mcqAnswers[q.id] === q.a).length;
    return { topic, total: items.length, done, ok, pct: Math.round((done / items.length) * 100) };
  });

  const tfTopicStats = TF_TOPICS.map((topic) => {
    const items = TF_DATA.filter((q) => q.topic === topic);
    const done = items.filter((q) => progress.tfAnswers[q.id] !== undefined).length;
    const ok = items.filter((q) => progress.tfAnswers[q.id] === q.a).length;
    return { topic, total: items.length, done, ok, pct: Math.round((done / items.length) * 100) };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-100 bg-white p-6 sm:flex-row sm:items-center sm:justify-between dark:border-brand-800 dark:bg-forest-900">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-700 dark:text-brand-100">
            ملفي وتقدمي الدراسي
          </h1>
          <p className="mt-1 text-sm text-ink/70 dark:text-slate-400">
            يُحفظ تقدمك وإجاباتك والمحفوظات تلقائياً داخل هذا المتصفح بدون الحاجة إلى تسجيل دخول.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-sand-200 bg-sand-50 px-3.5 text-sm font-bold text-ink transition-colors hover:bg-sand-100 dark:border-forest-850 dark:bg-forest-850 dark:text-slate-200 dark:hover:bg-brand-900/50"
          >
            {progress.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>{progress.darkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-red-200 bg-red-50/70 px-3.5 text-sm font-bold text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
          >
            <RotateCcw className="h-4 w-4" />
            <span>إعادة التقدم</span>
          </button>
        </div>
      </div>

      {/* Overview strip */}
      <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-brand-100 bg-white sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-brand-100 dark:border-brand-800 dark:bg-forest-900 dark:sm:divide-brand-900">
        <div className="border-b border-brand-100 p-5 sm:border-b-0 dark:border-brand-900">
          <div className="text-xs font-bold text-ink/60 dark:text-slate-400">نسبة الدقة</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-brand-700 dark:text-brand-200">
            {accuracy}%
          </div>
        </div>
        <div className="border-b border-brand-100 p-5 sm:border-b-0 dark:border-brand-900">
          <div className="text-xs font-bold text-ink/60 dark:text-slate-400">إجمالي المحلول</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-ink dark:text-white">
            {answeredCount}/{totalQuestions}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-bold text-ink/60 dark:text-slate-400">الأسئلة المحفوظة</div>
          <div className="mt-1 flex items-center gap-1.5 font-mono tabular-nums text-2xl font-semibold text-gold-700 dark:text-gold-200">
            <Bookmark className="h-5 w-5" />
            <span>{totalBookmarks}</span>
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-bold text-ink/60 dark:text-slate-400">المقالي المراجَع</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-emerald-700 dark:text-emerald-400">
            {progress.masteredEssays.length}/{ESSAY_DATA.length}
          </div>
        </div>
      </div>

      {/* Topic breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-brand-100 bg-white p-5 dark:border-brand-800 dark:bg-forest-900">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-brand-700 dark:text-brand-100">
              التقدم في الاختيار من متعدد
            </h2>
            <button
              type="button"
              onClick={() => onJumpToTab('mcq')}
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline dark:text-brand-300"
            >
              <span>متابعة</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {mcqTopicStats.map((row) => (
              <div key={row.topic}>
                <div className="flex items-center justify-between text-xs font-bold text-ink/80 dark:text-slate-200">
                  <span>{row.topic}</span>
                  <span className="font-mono tabular-nums text-ink/60 dark:text-slate-400">
                    {row.done}/{row.total} (صحيح {row.ok})
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-brand-50 dark:bg-forest-850">
                  <div
                    className="h-full origin-right bg-brand-600 transition-transform duration-300 dark:bg-brand-500"
                    style={{ transform: `scaleX(${row.pct / 100})` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-brand-100 bg-white p-5 dark:border-brand-800 dark:bg-forest-900">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-brand-700 dark:text-brand-100">
              التقدم في الصح والخطأ
            </h2>
            <button
              type="button"
              onClick={() => onJumpToTab('tf')}
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline dark:text-brand-300"
            >
              <span>متابعة</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {tfTopicStats.map((row) => (
              <div key={row.topic}>
                <div className="flex items-center justify-between text-xs font-bold text-ink/80 dark:text-slate-200">
                  <span>{row.topic}</span>
                  <span className="font-mono tabular-nums text-ink/60 dark:text-slate-400">
                    {row.done}/{row.total} (صحيح {row.ok})
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-brand-50 dark:bg-forest-850">
                  <div
                    className="h-full origin-right bg-brand-600 transition-transform duration-300 dark:bg-brand-500"
                    style={{ transform: `scaleX(${row.pct / 100})` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {wrongCount > 0 && (
            <div className="mt-6 border-t border-brand-100 pt-4 dark:border-brand-900">
              <button
                type="button"
                onClick={() => onJumpToTab('exam')}
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-700"
              >
                <span>مراجعة أخطائك السابقة ({wrongCount} سؤال)</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

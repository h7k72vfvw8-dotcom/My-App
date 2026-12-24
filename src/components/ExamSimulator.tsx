import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Play, RotateCcw, XCircle } from 'lucide-react';
import { MCQ_DATA, TF_DATA } from '../data/questions';
import type { ExamQuestionItem, ExamScope } from '../types';

interface ExamSimulatorProps {
  wrongMcqIds: number[];
  wrongTfIds: number[];
  autoStartTrigger: number;
}

type ExamPhase = 'setup' | 'running' | 'summary';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ExamSimulator({ wrongMcqIds, wrongTfIds, autoStartTrigger }: ExamSimulatorProps) {
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [scope, setScope] = useState<ExamScope>('mixed');
  const [questionLimit, setQuestionLimit] = useState<number>(20);
  const [items, setItems] = useState<ExamQuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, number | boolean>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [reviewWrongOnly, setReviewWrongOnly] = useState<boolean>(false);

  const wrongPool = useMemo<ExamQuestionItem[]>(() => {
    const mcqs: ExamQuestionItem[] = MCQ_DATA.filter((q) => wrongMcqIds.includes(q.id)).map((data) => ({
      kind: 'mcq',
      data,
    }));
    const tfs: ExamQuestionItem[] = TF_DATA.filter((q) => wrongTfIds.includes(q.id)).map((data) => ({
      kind: 'tf',
      data,
    }));
    return [...mcqs, ...tfs];
  }, [wrongMcqIds, wrongTfIds]);

  const buildPool = (targetScope: ExamScope): ExamQuestionItem[] => {
    if (targetScope === 'mcq') return MCQ_DATA.map((data) => ({ kind: 'mcq', data }));
    if (targetScope === 'tf') return TF_DATA.map((data) => ({ kind: 'tf', data }));
    if (targetScope === 'wrong') return wrongPool;
    return [
      ...MCQ_DATA.map((data): ExamQuestionItem => ({ kind: 'mcq', data })),
      ...TF_DATA.map((data): ExamQuestionItem => ({ kind: 'tf', data })),
    ];
  };

  const startExam = (chosenScope: ExamScope = scope, chosenLimit: number = questionLimit) => {
    const pool = shuffleArray(buildPool(chosenScope));
    if (pool.length === 0) return;
    const sliced = chosenLimit === 0 ? pool : pool.slice(0, Math.min(chosenLimit, pool.length));
    setItems(sliced);
    setAnswers({});
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setReviewWrongOnly(false);
    setPhase('running');
  };

  useEffect(() => {
    if (autoStartTrigger > 0) {
      startExam('mixed', 15);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartTrigger]);

  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const currentItem = items[currentIndex];
  const currentAnswer = answers[currentIndex];
  const isCurrentAnswered = currentAnswer !== undefined;

  const isAnswerCorrect = (item: ExamQuestionItem, ans: number | boolean | undefined): boolean => {
    if (ans === undefined) return false;
    return item.kind === 'mcq' ? ans === item.data.a : ans === item.data.a;
  };

  const selectAnswer = (val: number | boolean) => {
    if (isCurrentAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: val }));
  };

  const goNext = () => {
    if (currentIndex < items.length - 1) setCurrentIndex((prev) => prev + 1);
    else setPhase('summary');
  };

  const goPrev = () => {
    if (currentIndex > 0) setCurrentIndex((prev) => prev - 1);
  };

  useEffect(() => {
    if (phase !== 'running' || !currentItem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Enter' && isCurrentAnswered) {
        goNext();
        return;
      }
      if (isCurrentAnswered) return;
      if (currentItem.kind === 'mcq') {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < 4) selectAnswer(idx);
      } else {
        if (e.key === '1') selectAnswer(true);
        if (e.key === '2') selectAnswer(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  if (phase === 'setup') {
    const scopeOptions: { id: ExamScope; label: string; count: number }[] = [
      { id: 'mixed', label: 'مزيج شامل', count: MCQ_DATA.length + TF_DATA.length },
      { id: 'mcq', label: 'اختيار من متعدد فقط', count: MCQ_DATA.length },
      { id: 'tf', label: 'صح أم خطأ فقط', count: TF_DATA.length },
      { id: 'wrong', label: 'مراجعة أخطائي السابقة', count: wrongPool.length },
    ];

    const limits = [
      { value: 10, label: '10 أسئلة' },
      { value: 20, label: '20 سؤالاً' },
      { value: 30, label: '30 سؤالاً' },
      { value: 0, label: 'جميع الأسئلة' },
    ];

    const selectedPoolCount = buildPool(scope).length;

    return (
      <div className="rounded-2xl border border-brand-100 bg-white p-6 sm:p-8 dark:border-brand-800/80 dark:bg-forest-900">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-brand-700 dark:text-brand-100">
            محاكاة اختبار سريع
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/70 dark:text-slate-400">
            اختر نطاق الأسئلة وعددها لتبدأ جلسة اختبار مركزة سؤالاً بسؤال مع مؤقت زمني وملخص شامل للإجابات في النهاية.
          </p>
        </div>

        <div className="mt-6 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-ink dark:text-slate-100">نطاق الاختبار</h3>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {scopeOptions.map((opt) => {
                const isDisabled = opt.id === 'wrong' && opt.count === 0;
                const isSelected = scope === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => setScope(opt.id)}
                    className={`flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 py-3 text-right text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-900/40 dark:text-brand-100'
                        : 'border-sand-200 bg-sand-50/75 text-ink/85 hover:border-brand-200 dark:border-forest-850 dark:bg-forest-950/60 dark:text-slate-200 dark:hover:border-brand-700'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="font-mono tabular-nums text-xs opacity-70">{opt.count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink dark:text-slate-100">عدد الأسئلة</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {limits.map((lim) => {
                const isSelected = questionLimit === lim.value;
                return (
                  <button
                    key={lim.value}
                    type="button"
                    onClick={() => setQuestionLimit(lim.value)}
                    className={`min-h-10 whitespace-nowrap rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${
                      isSelected
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-sand-200 bg-white text-ink/80 hover:bg-brand-50 hover:text-brand-700 dark:border-forest-850 dark:bg-forest-850 dark:text-slate-200 dark:hover:bg-brand-900/40'
                    }`}
                  >
                    {lim.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-brand-100 pt-6 dark:border-brand-900/70">
            <button
              type="button"
              disabled={selectedPoolCount === 0}
              onClick={() => startExam()}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="h-4 w-4 shrink-0" />
              <span>بدء الاختبار الآن</span>
            </button>
            <span className="text-xs font-semibold text-ink/55 dark:text-slate-400">
              اختصار لوحة المفاتيح: الأرقام (1-4) للإجابة و Enter للسؤال التالي
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const correctTotal = items.filter((item, idx) => isAnswerCorrect(item, answers[idx])).length;
    const wrongTotal = items.length - correctTotal;
    const scorePct = items.length > 0 ? Math.round((correctTotal / items.length) * 100) : 0;

    const displayedResults = items
      .map((item, idx) => ({ item, idx, ok: isAnswerCorrect(item, answers[idx]) }))
      .filter((entry) => (!reviewWrongOnly ? true : !entry.ok));

    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-brand-100 bg-white p-6 sm:p-8 dark:border-brand-800/80 dark:bg-forest-900">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-brand-700 dark:text-brand-100">
                نتيجة الاختبار
              </h2>
              <p className="mt-1.5 text-sm text-ink/70 dark:text-slate-400">
                {scorePct >= 85
                  ? 'أداء ممتاز — استيعابك لمفاهيم التسويق قوي جداً.'
                  : scorePct >= 65
                    ? 'مستوى جيد — راجع الأسئلة الخاطئة لتصل للدرجة الكاملة.'
                    : 'بداية جيدة — يُنصح بإعادة مراجعة الأسئلة الخاطئة والأسئلة المقالية.'}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => startExam()}
                className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-xl bg-brand-600 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-700"
              >
                <RotateCcw className="h-4 w-4 shrink-0" />
                <span>اختبار جديد</span>
              </button>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="min-h-10 whitespace-nowrap rounded-xl border border-brand-200 bg-white px-4 text-sm font-bold text-brand-700 transition-colors hover:bg-brand-50 dark:border-brand-800 dark:bg-forest-850 dark:text-brand-100 dark:hover:bg-brand-900/50"
              >
                تعديل الإعدادات
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 divide-y divide-brand-100 overflow-hidden rounded-xl border border-brand-100 bg-sand-50/70 sm:grid-cols-4 sm:divide-x sm:divide-y-0 sm:divide-x-reverse dark:divide-brand-900 dark:border-brand-800 dark:bg-forest-950/60">
            <div className="px-4 py-3.5">
              <div className="text-xs font-bold text-ink/60 dark:text-slate-400">النسبة النهائية</div>
              <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-brand-700 dark:text-brand-200">
                {scorePct}%
              </div>
            </div>
            <div className="px-4 py-3.5">
              <div className="text-xs font-bold text-ink/60 dark:text-slate-400">إجابات صحيحة</div>
              <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-emerald-700 dark:text-emerald-400">
                {correctTotal}
              </div>
            </div>
            <div className="px-4 py-3.5">
              <div className="text-xs font-bold text-ink/60 dark:text-slate-400">إجابات خاطئة</div>
              <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-red-700 dark:text-red-400">
                {wrongTotal}
              </div>
            </div>
            <div className="px-4 py-3.5">
              <div className="text-xs font-bold text-ink/60 dark:text-slate-400">الزمن المستغرق</div>
              <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-ink dark:text-white">
                {formatSeconds(elapsedSeconds)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-brand-700 dark:text-brand-100">
            مراجعة الإجابات
          </h3>
          {wrongTotal > 0 && (
            <button
              type="button"
              onClick={() => setReviewWrongOnly((prev) => !prev)}
              className="min-h-9 rounded-xl border border-brand-200 bg-white px-3.5 text-xs font-bold text-brand-700 transition-colors hover:bg-brand-50 dark:border-brand-800 dark:bg-forest-900 dark:text-brand-200"
            >
              {reviewWrongOnly ? 'عرض جميع الأسئلة' : `عرض الأخطاء فقط (${wrongTotal})`}
            </button>
          )}
        </div>

        <div className="space-y-3">
          {displayedResults.map(({ item, idx, ok }) => {
            const correctText =
              item.kind === 'mcq' ? item.data.opts[item.data.a] : item.data.a ? 'صح' : 'خطأ';
            return (
              <div
                key={idx}
                className="rounded-2xl border border-brand-100 bg-white p-4 dark:border-brand-800/80 dark:bg-forest-900"
              >
                <div className="flex items-start gap-3">
                  {ok ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-300" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700 dark:text-red-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold leading-relaxed text-ink dark:text-slate-100">
                      <span className="ml-2 font-mono tabular-nums text-xs text-ink/50 dark:text-slate-400">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                      {item.data.q}
                    </p>
                    <p className="mt-1.5 text-xs font-bold text-ink/65 dark:text-slate-400">
                      الإجابة الصحيحة:{' '}
                      <span className="text-brand-700 dark:text-brand-300">{correctText}</span>
                      {item.kind === 'tf' && item.data.fix && ` (${item.data.fix})`}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (!currentItem) return null;
  const progressPct = Math.round(((currentIndex + 1) / items.length) * 100);
  const currentIsCorrect = isAnswerCorrect(currentItem, currentAnswer);

  return (
    <div className="overflow-hidden rounded-2xl border border-brand-100 bg-white dark:border-brand-800/80 dark:bg-forest-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-100 px-5 py-3.5 dark:border-brand-900/70">
        <div className="flex items-center gap-2 text-xs font-bold text-ink/65 dark:text-slate-400">
          <span className="font-mono tabular-nums text-brand-700 dark:text-brand-300">
            سؤال {currentIndex + 1} من {items.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>{currentItem.kind === 'mcq' ? 'اختيار من متعدد' : 'صح أم خطأ'}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="inline-flex items-center gap-1.5 font-mono tabular-nums text-xs font-semibold text-ink/70 dark:text-slate-300">
            <Clock className="h-3.5 w-3.5" />
            <span>{formatSeconds(elapsedSeconds)}</span>
          </div>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="text-xs font-bold text-ink/55 transition-colors hover:text-red-700 dark:text-slate-400 dark:hover:text-red-400"
          >
            إنهاء الجلسة
          </button>
        </div>
      </div>

      <div className="h-1.5 w-full bg-brand-50 dark:bg-forest-850">
        <div
          className="h-full origin-right bg-brand-600 transition-transform duration-300 dark:bg-brand-500"
          style={{ transform: `scaleX(${progressPct / 100})` }}
        />
      </div>

      <div className="p-6 sm:p-8">
        <div className="text-xs font-semibold text-ink/55 dark:text-slate-400">
          {currentItem.data.topic}
        </div>
        <h3 className="font-display mt-2 text-xl font-bold leading-relaxed text-ink dark:text-slate-100">
          {currentItem.data.q}
        </h3>

        {currentItem.kind === 'mcq' ? (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {currentItem.data.opts.map((opt, idx) => {
              const isThisCorrect = idx === currentItem.data.a;
              const isThisSelected = currentAnswer === idx;
              const showCorrect = isCurrentAnswered && isThisCorrect;
              const showWrong = isCurrentAnswered && isThisSelected && !isThisCorrect;

              let stateClass =
                'border-sand-200 bg-sand-50/75 text-ink hover:border-brand-500 hover:bg-brand-50 dark:border-forest-850 dark:bg-forest-950/60 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:bg-brand-900/35';
              if (showCorrect) {
                stateClass =
                  'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-900/50 dark:text-brand-100';
              } else if (showWrong) {
                stateClass =
                  'border-red-600 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/50 dark:text-red-200';
              } else if (isCurrentAnswered) {
                stateClass =
                  'border-sand-100 bg-sand-50/40 text-ink/50 dark:border-forest-850 dark:bg-forest-950/30 dark:text-slate-500';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isCurrentAnswered}
                  onClick={() => selectAnswer(idx)}
                  className={`flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 py-3 text-right text-sm font-bold transition-colors disabled:cursor-default ${stateClass}`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="font-mono tabular-nums text-xs opacity-60">{idx + 1}.</span>
                    <span>{opt}</span>
                  </span>
                  {showCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-300" />}
                  {showWrong && <XCircle className="h-4 w-4 shrink-0 text-red-700 dark:text-red-400" />}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:max-w-md">
            {[
              { val: true, label: 'صح', key: '1' },
              { val: false, label: 'خطأ', key: '2' },
            ].map((choice) => {
              const isThisCorrect = choice.val === currentItem.data.a;
              const isThisSelected = currentAnswer === choice.val;
              const showCorrect = isCurrentAnswered && isThisCorrect;
              const showWrong = isCurrentAnswered && isThisSelected && !isThisCorrect;

              let stateClass =
                'border-sand-200 bg-sand-50/75 text-ink hover:border-brand-500 hover:bg-brand-50 dark:border-forest-850 dark:bg-forest-950/60 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:bg-brand-900/35';
              if (showCorrect) {
                stateClass =
                  'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-900/50 dark:text-brand-100';
              } else if (showWrong) {
                stateClass =
                  'border-red-600 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/50 dark:text-red-200';
              } else if (isCurrentAnswered) {
                stateClass =
                  'border-sand-100 bg-sand-50/40 text-ink/50 dark:border-forest-850 dark:bg-forest-950/30 dark:text-slate-500';
              }

              return (
                <button
                  key={choice.key}
                  type="button"
                  disabled={isCurrentAnswered}
                  onClick={() => selectAnswer(choice.val)}
                  className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition-colors disabled:cursor-default ${stateClass}`}
                >
                  {choice.val ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  <span>{choice.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {isCurrentAnswered && (
          <div
            className={`mt-5 flex flex-wrap items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${
              currentIsCorrect
                ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200'
                : 'bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300'
            }`}
          >
            {currentIsCorrect ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0" />
            )}
            <span>
              {currentIsCorrect
                ? 'إجابة صحيحة!'
                : currentItem.kind === 'mcq'
                  ? `إجابة خاطئة — الإجابة الصحيحة: ${currentItem.data.opts[currentItem.data.a]}`
                  : `إجابة خاطئة — العبارة ${currentItem.data.a ? 'صحيحة' : 'خاطئة'}.`}
            </span>
            {currentItem.kind === 'tf' && currentItem.data.fix && (
              <span className="font-semibold">({currentItem.data.fix})</span>
            )}
          </div>
        )}

        <div className="mt-7 flex items-center justify-between gap-4 border-t border-brand-100 pt-5 dark:border-brand-900/70">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={goPrev}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-sand-200 bg-white px-4 text-sm font-bold text-ink/80 transition-colors hover:bg-sand-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-forest-850 dark:bg-forest-850 dark:text-slate-200"
          >
            <ArrowRight className="h-4 w-4" />
            <span>السابق</span>
          </button>

          <button
            type="button"
            onClick={goNext}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-700"
          >
            <span>{currentIndex === items.length - 1 ? 'عرض النتيجة' : 'السؤال التالي'}</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

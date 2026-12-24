import { Bookmark, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { McqQuestion, TfQuestion } from '../types';

interface McqCardProps {
  question: McqQuestion;
  displayNumber: number;
  selectedOption?: number;
  isBookmarked: boolean;
  revealAnswers: boolean;
  onAnswer: (questionId: number, optionIndex: number) => void;
  onClearAnswer: (questionId: number) => void;
  onToggleBookmark: (questionId: number) => void;
}

export function McqCard({
  question,
  displayNumber,
  selectedOption,
  isBookmarked,
  revealAnswers,
  onAnswer,
  onClearAnswer,
  onToggleBookmark,
}: McqCardProps) {
  const isAnswered = selectedOption !== undefined;
  const isCorrect = isAnswered && selectedOption === question.a;

  return (
    <article className="rounded-2xl border border-brand-100 bg-white p-5 transition-colors dark:border-brand-800/80 dark:bg-forest-900">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-ink/60 dark:text-slate-400">
          <span className="font-mono tabular-nums font-semibold text-brand-700 dark:text-brand-300">
            #{String(displayNumber).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{question.topic}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {isAnswered && (
            <button
              type="button"
              onClick={() => onClearAnswer(question.id)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink/45 transition-colors hover:bg-sand-100 hover:text-brand-700 dark:text-slate-400 dark:hover:bg-forest-850 dark:hover:text-brand-200"
              title="إعادة محاولة هذا السؤال"
              aria-label="إعادة محاولة هذا السؤال"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleBookmark(question.id)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
              isBookmarked
                ? 'text-gold-700 hover:bg-gold-50 dark:text-gold-200 dark:hover:bg-gold-700/20'
                : 'text-ink/45 hover:bg-sand-100 hover:text-brand-700 dark:text-slate-400 dark:hover:bg-forest-850 dark:hover:text-brand-200'
            }`}
            title={isBookmarked ? 'إزالة من المحفوظات' : 'حفظ للمراجعة لاحقاً'}
            aria-label={isBookmarked ? 'إزالة من المحفوظات' : 'حفظ للمراجعة لاحقاً'}
            aria-pressed={isBookmarked}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <h3 className="mt-2.5 text-base font-bold leading-relaxed text-ink dark:text-slate-100">
        {question.q}
      </h3>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {question.opts.map((opt, idx) => {
          const isThisCorrect = idx === question.a;
          const isThisSelected = selectedOption === idx;
          const showCorrectState = (isAnswered || revealAnswers) && isThisCorrect;
          const showWrongState = isAnswered && isThisSelected && !isThisCorrect;

          let stateClass =
            'border-sand-200 bg-sand-50/75 text-ink hover:border-brand-500 hover:bg-brand-50 dark:border-forest-850 dark:bg-forest-950/60 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:bg-brand-900/35';

          if (showCorrectState) {
            stateClass =
              'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-900/50 dark:text-brand-100';
          } else if (showWrongState) {
            stateClass =
              'border-red-600 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/50 dark:text-red-200';
          } else if (isAnswered) {
            stateClass =
              'border-sand-100 bg-sand-50/40 text-ink/50 dark:border-forest-850 dark:bg-forest-950/30 dark:text-slate-500';
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => onAnswer(question.id, idx)}
              className={`flex min-h-11 items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-right text-sm font-bold transition-colors duration-150 disabled:cursor-default ${stateClass}`}
            >
              <span>{opt}</span>
              {showCorrectState && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-300" aria-hidden="true" />
              )}
              {showWrongState && (
                <XCircle className="h-4 w-4 shrink-0 text-red-700 dark:text-red-400" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div
          className={`mt-3.5 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold ${
            isCorrect
              ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200'
              : 'bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300'
          }`}
        >
          {isCorrect ? (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>إجابة صحيحة — أحسنت!</span>
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 shrink-0" />
              <span>إجابة خاطئة — الإجابة الصحيحة هي: {question.opts[question.a]}</span>
            </>
          )}
        </div>
      )}

      {!isAnswered && revealAnswers && (
        <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-sand-100 px-4 py-2 text-xs font-bold text-brand-700 dark:bg-forest-850 dark:text-brand-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
          <span>الإجابة الصحيحة: {question.opts[question.a]}</span>
        </div>
      )}
    </article>
  );
}

interface TfCardProps {
  question: TfQuestion;
  displayNumber: number;
  selectedValue?: boolean;
  isBookmarked: boolean;
  revealAnswers: boolean;
  onAnswer: (questionId: number, value: boolean) => void;
  onClearAnswer: (questionId: number) => void;
  onToggleBookmark: (questionId: number) => void;
}

export function TfCard({
  question,
  displayNumber,
  selectedValue,
  isBookmarked,
  revealAnswers,
  onAnswer,
  onClearAnswer,
  onToggleBookmark,
}: TfCardProps) {
  const isAnswered = selectedValue !== undefined;
  const isCorrect = isAnswered && selectedValue === question.a;

  const choices: { value: boolean; label: string }[] = [
    { value: true, label: 'صح' },
    { value: false, label: 'خطأ' },
  ];

  return (
    <article className="rounded-2xl border border-brand-100 bg-white p-5 transition-colors dark:border-brand-800/80 dark:bg-forest-900">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-ink/60 dark:text-slate-400">
          <span className="font-mono tabular-nums font-semibold text-brand-700 dark:text-brand-300">
            #{String(displayNumber).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span>{question.topic}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {isAnswered && (
            <button
              type="button"
              onClick={() => onClearAnswer(question.id)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink/45 transition-colors hover:bg-sand-100 hover:text-brand-700 dark:text-slate-400 dark:hover:bg-forest-850 dark:hover:text-brand-200"
              title="إعادة محاولة هذا السؤال"
              aria-label="إعادة محاولة هذا السؤال"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleBookmark(question.id)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
              isBookmarked
                ? 'text-gold-700 hover:bg-gold-50 dark:text-gold-200 dark:hover:bg-gold-700/20'
                : 'text-ink/45 hover:bg-sand-100 hover:text-brand-700 dark:text-slate-400 dark:hover:bg-forest-850 dark:hover:text-brand-200'
            }`}
            title={isBookmarked ? 'إزالة من المحفوظات' : 'حفظ للمراجعة لاحقاً'}
            aria-label={isBookmarked ? 'إزالة من المحفوظات' : 'حفظ للمراجعة لاحقاً'}
            aria-pressed={isBookmarked}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <h3 className="mt-2.5 text-base font-bold leading-relaxed text-ink dark:text-slate-100">
        {question.q}
      </h3>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:max-w-md">
        {choices.map((choice) => {
          const isThisCorrect = choice.value === question.a;
          const isThisSelected = selectedValue === choice.value;
          const showCorrectState = (isAnswered || revealAnswers) && isThisCorrect;
          const showWrongState = isAnswered && isThisSelected && !isThisCorrect;

          let stateClass =
            'border-sand-200 bg-sand-50/75 text-ink hover:border-brand-500 hover:bg-brand-50 dark:border-forest-850 dark:bg-forest-950/60 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:bg-brand-900/35';

          if (showCorrectState) {
            stateClass =
              'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-900/50 dark:text-brand-100';
          } else if (showWrongState) {
            stateClass =
              'border-red-600 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/50 dark:text-red-200';
          } else if (isAnswered) {
            stateClass =
              'border-sand-100 bg-sand-50/40 text-ink/50 dark:border-forest-850 dark:bg-forest-950/30 dark:text-slate-500';
          }

          return (
            <button
              key={String(choice.value)}
              type="button"
              disabled={isAnswered}
              onClick={() => onAnswer(question.id, choice.value)}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors duration-150 disabled:cursor-default ${stateClass}`}
            >
              {choice.value ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{choice.label}</span>
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div
          className={`mt-3.5 flex flex-wrap items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold ${
            isCorrect
              ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200'
              : 'bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300'
          }`}
        >
          {isCorrect ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{isCorrect ? 'إجابة صحيحة!' : `إجابة خاطئة — العبارة ${question.a ? 'صحيحة' : 'خاطئة'}.`}</span>
          {question.fix && <span className="font-semibold">({question.fix})</span>}
        </div>
      )}

      {!isAnswered && revealAnswers && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 rounded-xl bg-sand-100 px-4 py-2 text-xs font-bold text-brand-700 dark:bg-forest-850 dark:text-brand-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
          <span>الإجابة: {question.a ? 'صح' : 'خطأ'}</span>
          {question.fix && <span className="font-semibold">({question.fix})</span>}
        </div>
      )}
    </article>
  );
}

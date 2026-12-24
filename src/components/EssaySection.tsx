import { useState } from 'react';
import { CheckCircle2, ChevronDown, Circle } from 'lucide-react';
import type { EssayQuestion } from '../types';

interface EssaySectionProps {
  essays: EssayQuestion[];
  masteredIds: number[];
  onToggleMastered: (id: number) => void;
}

export function EssaySection({ essays, masteredIds, onToggleMastered }: EssaySectionProps) {
  const [openIds, setOpenIds] = useState<number[]>([essays[0]?.id ?? 1]);

  const toggleOpen = (id: number) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const allOpen = openIds.length === essays.length;

  const handleExpandToggle = () => {
    setOpenIds(allOpen ? [] : essays.map((e) => e.id));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink/70 dark:text-slate-300 tabular-nums">
          تمت مراجعة {masteredIds.length} من أصل {essays.length} أسئلة مقالية
        </p>
        <button
          type="button"
          onClick={handleExpandToggle}
          className="min-h-10 whitespace-nowrap rounded-xl border border-brand-200 bg-white px-4 py-2 text-sm font-bold text-brand-700 transition-colors hover:bg-brand-50 dark:border-brand-800 dark:bg-forest-900 dark:text-brand-200 dark:hover:bg-forest-850"
        >
          {allOpen ? 'طي جميع الأسئلة' : 'عرض جميع الإجابات'}
        </button>
      </div>

      {essays.map((essay) => {
        const isOpen = openIds.includes(essay.id);
        const isMastered = masteredIds.includes(essay.id);

        return (
          <article
            key={essay.id}
            className="overflow-hidden rounded-2xl border border-brand-100 bg-white dark:border-brand-800/80 dark:bg-forest-900"
          >
            <div className="flex items-start gap-3 p-5">
              <button
                type="button"
                onClick={() => onToggleMastered(essay.id)}
                className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  isMastered
                    ? 'text-brand-600 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-900/40'
                    : 'text-ink/35 hover:bg-sand-100 hover:text-brand-700 dark:text-slate-500 dark:hover:bg-forest-850 dark:hover:text-brand-200'
                }`}
                aria-label={isMastered ? 'إلغاء تحديد السؤال كمراجع' : 'تحديد السؤال كمراجع'}
                aria-pressed={isMastered}
                title={isMastered ? 'تمت المراجعة' : 'تحديد كمراجع'}
              >
                {isMastered ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <Circle className="h-5 w-5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleOpen(essay.id)}
                aria-expanded={isOpen}
                className="flex flex-1 items-start justify-between gap-4 text-right"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink/60 dark:text-slate-400">
                    <span className="font-bold text-brand-700 dark:text-brand-300">
                      {essay.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{essay.topic}</span>
                    {isMastered && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-brand-600 dark:text-brand-300">
                          تمت المراجعة
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-base font-bold leading-relaxed text-ink dark:text-slate-100">
                    {essay.title}
                  </h3>
                </div>
                <ChevronDown
                  className={`mt-1 h-5 w-5 shrink-0 text-ink/40 transition-transform duration-200 dark:text-slate-400 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {isOpen && (
              <div className="border-t border-brand-100 bg-sand-50/75 px-5 py-5 sm:pr-17 dark:border-brand-900/70 dark:bg-forest-950/60">
                <div className="space-y-4">
                  {essay.details.map((detail) => (
                    <div key={detail.label}>
                      <h4 className="text-sm font-bold text-brand-700 dark:text-brand-200">
                        {detail.label}
                      </h4>
                      <p className="mt-1 text-sm leading-7 text-ink/85 dark:text-slate-300">
                        {detail.text}
                      </p>
                    </div>
                  ))}

                  {essay.bullets && essay.bullets.length > 0 && (
                    <ol className="space-y-2.5">
                      {essay.bullets.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 rounded-xl border border-brand-100/80 bg-white px-4 py-3 text-sm leading-7 text-ink/85 dark:border-brand-900/70 dark:bg-forest-900 dark:text-slate-200"
                        >
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-50 font-mono tabular-nums text-xs font-semibold text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            {item.title && (
                              <span className="ml-1.5 font-extrabold text-brand-700 dark:text-brand-200">
                                {item.title}:
                              </span>
                            )}
                            <span>{item.text}</span>
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}

                  {essay.table && (
                    <div className="overflow-x-auto rounded-xl border border-brand-100 bg-white dark:border-brand-800 dark:bg-forest-900">
                      <table className="w-full min-w-[440px] border-collapse text-right text-sm">
                        <thead>
                          <tr className="border-b border-brand-100 bg-brand-50 dark:border-brand-800 dark:bg-brand-900/40">
                            {essay.table.headers.map((header) => (
                              <th
                                key={header}
                                className="px-4 py-3 font-bold text-brand-700 dark:text-brand-100"
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-100/70 dark:divide-brand-900/60">
                          {essay.table.rows.map((row, rowIndex) => (
                            <tr
                              key={rowIndex}
                              className="transition-colors hover:bg-sand-50 dark:hover:bg-forest-850/50"
                            >
                              {row.map((cell, cellIndex) => (
                                <td
                                  key={cellIndex}
                                  className={`px-4 py-3 leading-relaxed ${
                                    cellIndex === 0 && essay.table!.headers.length === 3
                                      ? 'font-bold text-brand-700 dark:text-brand-200'
                                      : 'text-ink/85 dark:text-slate-300'
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

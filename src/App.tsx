import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Eye, EyeOff, Moon, RotateCcw, Search, Shuffle, Sun } from 'lucide-react';
import { AboutView } from './components/AboutView';
import { EssaySection } from './components/EssaySection';
import { ExamSimulator } from './components/ExamSimulator';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ProfileView } from './components/ProfileView';
import { McqCard, TfCard } from './components/QuestionCard';
import { ResetModal } from './components/ResetModal';
import { ShareModal } from './components/ShareModal';
import { ESSAY_DATA, MCQ_DATA, MCQ_TOPICS, TF_DATA, TF_TOPICS } from './data/questions';
import type { AppPage, QuestionStatusFilter, StudyProgress, StudyTab } from './types';

const STORAGE_KEY = 'qattamia_marketing_principles_v2';

const DEFAULT_PROGRESS: StudyProgress = {
  mcqAnswers: {},
  tfAnswers: {},
  bookmarkedMcq: [],
  bookmarkedTf: [],
  masteredEssays: [],
  darkMode: false,
};

function loadProgress(): StudyProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem('qattamia_marketing_principles_v1');
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      mcqAnswers: parsed.mcqAnswers ?? {},
      tfAnswers: parsed.tfAnswers ?? {},
      bookmarkedMcq: Array.isArray(parsed.bookmarkedMcq) ? parsed.bookmarkedMcq : [],
      bookmarkedTf: Array.isArray(parsed.bookmarkedTf) ? parsed.bookmarkedTf : [],
      masteredEssays: Array.isArray(parsed.masteredEssays)
        ? parsed.masteredEssays.filter((id) => ESSAY_DATA.some((e) => e.id === id))
        : [],
      darkMode: Boolean(parsed.darkMode),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [progress, setProgress] = useState<StudyProgress>(loadProgress);
  const [activePage, setActivePage] = useState<AppPage>('home');
  const [activeTab, setActiveTab] = useState<StudyTab>('mcq');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<QuestionStatusFilter>('all');
  const [revealAnswers, setRevealAnswers] = useState<boolean>(false);
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [resetModalOpen, setResetModalOpen] = useState<boolean>(false);
  const [shareModalOpen, setShareModalOpen] = useState<boolean>(false);
  const [examAutoStart, setExamAutoStart] = useState<number>(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.darkMode);
  }, [progress.darkMode]);

  const handleEnterSubject = (initialTab: StudyTab = 'mcq') => {
    setActivePage('subject');
    setActiveTab(initialTab);
    setTopicFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    if (initialTab === 'exam') {
      setExamAutoStart((prev) => prev + 1);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: StudyTab) => {
    setActiveTab(tab);
    setTopicFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
  };

  const handleMcqAnswer = (id: number, optIdx: number) => {
    setProgress((prev) => ({
      ...prev,
      mcqAnswers: { ...prev.mcqAnswers, [id]: optIdx },
    }));
  };

  const handleClearMcqAnswer = (id: number) => {
    setProgress((prev) => {
      const next = { ...prev.mcqAnswers };
      delete next[id];
      return { ...prev, mcqAnswers: next };
    });
  };

  const handleTfAnswer = (id: number, val: boolean) => {
    setProgress((prev) => ({
      ...prev,
      tfAnswers: { ...prev.tfAnswers, [id]: val },
    }));
  };

  const handleClearTfAnswer = (id: number) => {
    setProgress((prev) => {
      const next = { ...prev.tfAnswers };
      delete next[id];
      return { ...prev, tfAnswers: next };
    });
  };

  const handleToggleBookmarkMcq = (id: number) => {
    setProgress((prev) => ({
      ...prev,
      bookmarkedMcq: prev.bookmarkedMcq.includes(id)
        ? prev.bookmarkedMcq.filter((item) => item !== id)
        : [...prev.bookmarkedMcq, id],
    }));
  };

  const handleToggleBookmarkTf = (id: number) => {
    setProgress((prev) => ({
      ...prev,
      bookmarkedTf: prev.bookmarkedTf.includes(id)
        ? prev.bookmarkedTf.filter((item) => item !== id)
        : [...prev.bookmarkedTf, id],
    }));
  };

  const handleToggleMasteredEssay = (id: number) => {
    setProgress((prev) => ({
      ...prev,
      masteredEssays: prev.masteredEssays.includes(id)
        ? prev.masteredEssays.filter((item) => item !== id)
        : [...prev.masteredEssays, id],
    }));
  };

  const handleConfirmReset = () => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      darkMode: prev.darkMode,
    }));
    setRevealAnswers(false);
    setResetModalOpen(false);
  };

  const { correctCount, wrongCount, wrongMcqIds, wrongTfIds } = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    const wMcq: number[] = [];
    const wTf: number[] = [];

    for (const q of MCQ_DATA) {
      const ans = progress.mcqAnswers[q.id];
      if (ans !== undefined) {
        if (ans === q.a) correct++;
        else {
          wrong++;
          wMcq.push(q.id);
        }
      }
    }

    for (const q of TF_DATA) {
      const ans = progress.tfAnswers[q.id];
      if (ans !== undefined) {
        if (ans === q.a) correct++;
        else {
          wrong++;
          wTf.push(q.id);
        }
      }
    }

    return { correctCount: correct, wrongCount: wrong, wrongMcqIds: wMcq, wrongTfIds: wTf };
  }, [progress.mcqAnswers, progress.tfAnswers]);

  const totalQuestions = MCQ_DATA.length + TF_DATA.length;
  const answeredCount = correctCount + wrongCount;
  const remainingCount = Math.max(0, totalQuestions - answeredCount);
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const progressPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const orderedMcq = useMemo(() => {
    if (shuffleSeed === 0) return MCQ_DATA;
    const copy = [...MCQ_DATA];
    for (let i = copy.length - 1; i > 0; i--) {
      const pseudo = Math.abs(Math.sin(shuffleSeed * 997 + i * 131));
      const j = Math.floor(pseudo * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [shuffleSeed]);

  const orderedTf = useMemo(() => {
    if (shuffleSeed === 0) return TF_DATA;
    const copy = [...TF_DATA];
    for (let i = copy.length - 1; i > 0; i--) {
      const pseudo = Math.abs(Math.sin(shuffleSeed * 881 + i * 173));
      const j = Math.floor(pseudo * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [shuffleSeed]);

  const filteredMcq = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orderedMcq.filter((q) => {
      if (topicFilter !== 'all' && q.topic !== topicFilter) return false;
      const ans = progress.mcqAnswers[q.id];
      if (statusFilter === 'unanswered' && ans !== undefined) return false;
      if (statusFilter === 'wrong' && (ans === undefined || ans === q.a)) return false;
      if (statusFilter === 'bookmarked' && !progress.bookmarkedMcq.includes(q.id)) return false;
      if (!query) return true;
      return (
        q.q.toLowerCase().includes(query) ||
        q.opts.some((opt) => opt.toLowerCase().includes(query)) ||
        q.topic.toLowerCase().includes(query)
      );
    });
  }, [orderedMcq, topicFilter, statusFilter, searchQuery, progress.mcqAnswers, progress.bookmarkedMcq]);

  const filteredTf = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orderedTf.filter((q) => {
      if (topicFilter !== 'all' && q.topic !== topicFilter) return false;
      const ans = progress.tfAnswers[q.id];
      if (statusFilter === 'unanswered' && ans !== undefined) return false;
      if (statusFilter === 'wrong' && (ans === undefined || ans === q.a)) return false;
      if (statusFilter === 'bookmarked' && !progress.bookmarkedTf.includes(q.id)) return false;
      if (!query) return true;
      return (
        q.q.toLowerCase().includes(query) ||
        (q.fix && q.fix.toLowerCase().includes(query)) ||
        q.topic.toLowerCase().includes(query)
      );
    });
  }, [orderedTf, topicFilter, statusFilter, searchQuery, progress.tfAnswers, progress.bookmarkedTf]);

  const tabItems: { id: StudyTab; label: string; count?: number }[] = [
    { id: 'mcq', label: 'اختيار من متعدد', count: MCQ_DATA.length },
    { id: 'tf', label: 'صح أم خطأ', count: TF_DATA.length },
    { id: 'essay', label: 'الأسئلة المقالية', count: ESSAY_DATA.length },
    { id: 'exam', label: 'محاكاة الاختبار' },
  ];

  const statusFilters: { id: QuestionStatusFilter; label: string }[] = [
    { id: 'all', label: 'الكل' },
    { id: 'unanswered', label: 'لم يُحل' },
    { id: 'wrong', label: 'الخاطئة' },
    { id: 'bookmarked', label: 'المحفوظة' },
  ];

  const activeTopics = activeTab === 'mcq' ? MCQ_TOPICS : TF_TOPICS;
  const isQuizBankTab = activeTab === 'mcq' || activeTab === 'tf';

  return (
    <div className="flex min-h-screen flex-col bg-sand-50 text-ink dark:bg-forest-950 dark:text-slate-100">
      <Header
        activePage={activePage}
        onSelectPage={setActivePage}
        onOpenShare={() => setShareModalOpen(true)}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activePage === 'home' && (
          <HomeView
            totalQuestions={totalQuestions}
            answeredCount={answeredCount}
            correctCount={correctCount}
            mcqCount={MCQ_DATA.length}
            tfCount={TF_DATA.length}
            essayCount={ESSAY_DATA.length}
            masteredEssays={progress.masteredEssays.length}
            onEnterSubject={handleEnterSubject}
          />
        )}

        {activePage === 'subject' && (
          <div className="space-y-5">
            {/* Breadcrumb & Subject Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-ink/60 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => setActivePage('home')}
                    className="hover:text-brand-700 hover:underline dark:hover:text-brand-300"
                  >
                    الرئيسية
                  </button>
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="text-brand-700 dark:text-brand-300">مبادئ التسويق</span>
                </div>
                <h1 className="font-display mt-2 text-2xl font-bold text-brand-700 sm:text-3xl dark:text-brand-100">
                  مبادئ التسويق — د/ سامح رجب
                </h1>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setProgress((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-200 bg-white text-ink/75 transition-colors hover:bg-sand-100 dark:border-forest-850 dark:bg-forest-900 dark:text-slate-200 dark:hover:bg-forest-850"
                  aria-label={progress.darkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
                >
                  {progress.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setResetModalOpen(true)}
                  className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-sand-200 bg-white px-3.5 text-xs font-bold text-ink/80 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-forest-850 dark:bg-forest-900 dark:text-slate-200 dark:hover:border-red-900 dark:hover:bg-red-950/60 dark:hover:text-red-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>إعادة التقدم</span>
                </button>
              </div>
            </div>

            {/* Compact Progress Strip */}
            <div className="overflow-hidden rounded-2xl border border-brand-100 bg-white dark:border-brand-800/80 dark:bg-forest-900">
              <div className="grid grid-cols-2 divide-y divide-brand-100 sm:grid-cols-4 sm:divide-x sm:divide-y-0 sm:divide-x-reverse dark:divide-brand-900">
                <div className="px-4 py-3.5">
                  <div className="text-xs font-bold text-ink/55 dark:text-slate-400">نسبة الدقة</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="font-mono tabular-nums text-xl font-semibold text-brand-700 dark:text-brand-200">
                      {accuracy}%
                    </span>
                    <span className="font-mono tabular-nums text-xs text-ink/50 dark:text-slate-400">
                      ({answeredCount}/{totalQuestions})
                    </span>
                  </div>
                </div>
                <div className="px-4 py-3.5">
                  <div className="text-xs font-bold text-ink/55 dark:text-slate-400">صحيحة</div>
                  <div className="mt-0.5 font-mono tabular-nums text-xl font-semibold text-emerald-700 dark:text-emerald-400">
                    {correctCount}
                  </div>
                </div>
                <div className="px-4 py-3.5">
                  <div className="text-xs font-bold text-ink/55 dark:text-slate-400">خاطئة</div>
                  <div className="mt-0.5 font-mono tabular-nums text-xl font-semibold text-red-700 dark:text-red-400">
                    {wrongCount}
                  </div>
                </div>
                <div className="px-4 py-3.5">
                  <div className="text-xs font-bold text-ink/55 dark:text-slate-400">المتبقي</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="font-mono tabular-nums text-xl font-semibold text-ink dark:text-white">
                      {remainingCount}
                    </span>
                    <span className="text-xs text-ink/50 dark:text-slate-400 tabular-nums">
                      · مقالي {progress.masteredEssays.length}/{ESSAY_DATA.length}
                    </span>
                  </div>
                </div>
              </div>
              <div className="h-1.5 w-full bg-brand-50 dark:bg-forest-850">
                <div
                  className="h-full origin-right bg-brand-600 transition-transform duration-300 dark:bg-brand-500"
                  style={{ transform: `scaleX(${progressPct / 100})` }}
                />
              </div>
            </div>

            {/* Segmented Section Tabs */}
            <div
              className="flex gap-1 overflow-x-auto rounded-2xl border border-brand-100 bg-sand-100 p-1 dark:border-brand-900/70 dark:bg-forest-900"
              role="tablist"
              aria-label="أقسام مادة مبادئ التسويق"
            >
              {tabItems.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex min-h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition-all duration-150 ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-xs'
                        : 'text-ink/70 hover:text-brand-700 dark:text-slate-400 dark:hover:text-brand-200'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.count !== undefined && (
                      <span className="font-mono tabular-nums text-xs opacity-80">{tab.count}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Filter Toolbar for MCQ and TF */}
            {isQuizBankTab && (
              <div className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-white p-4 dark:border-brand-800/80 dark:bg-forest-900">
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40 dark:text-slate-500" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث داخل الأسئلة أو الإجابات..."
                      className="h-10 w-full rounded-xl border border-sand-200 bg-sand-50 pr-10 pl-3 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-brand-500 focus:bg-white dark:border-forest-850 dark:bg-forest-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-brand-500"
                    />
                  </div>

                  <select
                    value={topicFilter}
                    onChange={(e) => setTopicFilter(e.target.value)}
                    aria-label="تصفية حسب الموضوع"
                    className="h-10 rounded-xl border border-sand-200 bg-sand-50 px-3 text-sm font-bold text-ink/85 transition-colors focus:border-brand-500 dark:border-forest-850 dark:bg-forest-950 dark:text-slate-200"
                  >
                    <option value="all">جميع الموضوعات</option>
                    {activeTopics.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand-100 pt-3 dark:border-forest-850">
                  <div className="flex flex-wrap items-center gap-1 rounded-xl bg-sand-100 p-1 dark:bg-forest-950">
                    {statusFilters.map((f) => {
                      const isActive = statusFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setStatusFilter(f.id)}
                          className={`min-h-8 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                            isActive
                              ? 'bg-white text-brand-700 shadow-xs dark:bg-brand-900/60 dark:text-brand-100'
                              : 'text-ink/65 hover:text-brand-700 dark:text-slate-400 dark:hover:text-brand-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRevealAnswers((prev) => !prev)}
                      className={`inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                        revealAnswers
                          ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-900/40 dark:text-brand-200'
                          : 'border-sand-200 bg-white text-ink/75 hover:bg-sand-100 dark:border-forest-850 dark:bg-forest-850 dark:text-slate-200'
                      }`}
                    >
                      {revealAnswers ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      <span>{revealAnswers ? 'إخفاء الإجابات' : 'إظهار الإجابات'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShuffleSeed((prev) => prev + 1)}
                      className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border border-sand-200 bg-white px-3 py-1.5 text-xs font-bold text-ink/75 transition-colors hover:bg-sand-100 dark:border-forest-850 dark:bg-forest-850 dark:text-slate-200"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      <span>خلط الأسئلة</span>
                    </button>

                    {shuffleSeed > 0 && (
                      <button
                        type="button"
                        onClick={() => setShuffleSeed(0)}
                        className="text-xs font-bold text-brand-700 hover:underline dark:text-brand-300"
                      >
                        الترتيب الأصلي
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Active Study Content */}
            <div>
              {activeTab === 'mcq' &&
                (filteredMcq.length > 0 ? (
                  <div className="space-y-4">
                    {filteredMcq.map((q) => (
                      <McqCard
                        key={q.id}
                        question={q}
                        displayNumber={q.id}
                        selectedOption={progress.mcqAnswers[q.id]}
                        isBookmarked={progress.bookmarkedMcq.includes(q.id)}
                        revealAnswers={revealAnswers}
                        onAnswer={handleMcqAnswer}
                        onClearAnswer={handleClearMcqAnswer}
                        onToggleBookmark={handleToggleBookmarkMcq}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    onResetFilters={() => {
                      setSearchQuery('');
                      setTopicFilter('all');
                      setStatusFilter('all');
                    }}
                  />
                ))}

              {activeTab === 'tf' &&
                (filteredTf.length > 0 ? (
                  <div className="space-y-4">
                    {filteredTf.map((q) => (
                      <TfCard
                        key={q.id}
                        question={q}
                        displayNumber={q.id}
                        selectedValue={progress.tfAnswers[q.id]}
                        isBookmarked={progress.bookmarkedTf.includes(q.id)}
                        revealAnswers={revealAnswers}
                        onAnswer={handleTfAnswer}
                        onClearAnswer={handleClearTfAnswer}
                        onToggleBookmark={handleToggleBookmarkTf}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    onResetFilters={() => {
                      setSearchQuery('');
                      setTopicFilter('all');
                      setStatusFilter('all');
                    }}
                  />
                ))}

              {activeTab === 'essay' && (
                <EssaySection
                  essays={ESSAY_DATA}
                  masteredIds={progress.masteredEssays}
                  onToggleMastered={handleToggleMasteredEssay}
                />
              )}

              {activeTab === 'exam' && (
                <ExamSimulator
                  wrongMcqIds={wrongMcqIds}
                  wrongTfIds={wrongTfIds}
                  autoStartTrigger={examAutoStart}
                />
              )}
            </div>
          </div>
        )}

        {activePage === 'profile' && (
          <ProfileView
            progress={progress}
            correctCount={correctCount}
            wrongCount={wrongCount}
            onToggleDarkMode={() =>
              setProgress((prev) => ({ ...prev, darkMode: !prev.darkMode }))
            }
            onRequestReset={() => setResetModalOpen(true)}
            onJumpToTab={handleEnterSubject}
          />
        )}

        {activePage === 'about' && (
          <AboutView
            onEnterSubject={() => handleEnterSubject('mcq')}
            onOpenShare={() => setShareModalOpen(true)}
          />
        )}
      </main>

      <footer className="border-t border-brand-100 bg-sand-50 py-6 text-center dark:border-brand-900/70 dark:bg-forest-950">
        <div className="mx-auto max-w-5xl px-4 text-xs leading-6 text-ink/70 sm:text-sm dark:text-slate-400">
          <p>
            الفرقة الثانية نظم المعلومات الإدارية · قطامية — مادة مبادئ التسويق (د/ سامح رجب)
          </p>
          <p className="mt-0.5">
            إعداد وتصميم <span className="font-extrabold text-brand-700 dark:text-brand-300">أدهم ومصطفى</span> © 2026
          </p>
        </div>
      </footer>

      <ShareModal isOpen={shareModalOpen} onClose={() => setShareModalOpen(false)} />

      <ResetModal
        isOpen={resetModalOpen}
        onConfirm={handleConfirmReset}
        onCancel={() => setResetModalOpen(false)}
      />
    </div>
  );
}

function EmptyState({ onResetFilters }: { onResetFilters: () => void }) {
  return (
    <div className="rounded-2xl border border-brand-100 bg-white px-6 py-12 text-center dark:border-brand-800/80 dark:bg-forest-900">
      <p className="text-base font-bold text-ink dark:text-slate-100">
        لا توجد أسئلة مطابقة لخيارات البحث الحالية
      </p>
      <p className="mt-1.5 text-sm text-ink/65 dark:text-slate-400">
        جرّب مسح نص البحث أو اختيار «الكل» لعرض جميع الأسئلة.
      </p>
      <button
        type="button"
        onClick={onResetFilters}
        className="mt-5 min-h-10 rounded-xl bg-brand-600 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-700"
      >
        إعادة ضبط التصفية
      </button>
    </div>
  );
}

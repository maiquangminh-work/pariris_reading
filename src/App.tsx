import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  Eye,
  EyeOff,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { isAdminEmail } from './utils/auth';
import { HomeView } from './components/HomeView';
import { ParirisLogo } from './components/ParirisLogo';
import { PassagePane } from './components/PassagePane';
import { QuestionPane } from './components/QuestionPane';
import { SAMPLE_PASSAGES } from './data/samplePassages';
import {
  publishAnswersState,
  publishCustomPassages,
  subscribeSyncEvents,
} from './services/syncService';
import type { QuestionType, ReadingTest } from './types/ielts';

const ImportModal = lazy(() =>
  import('./components/ImportModal').then((m) => ({ default: m.ImportModal }))
);
const AccountModal = lazy(() =>
  import('./components/AccountModal').then((m) => ({ default: m.AccountModal }))
);

const STORAGE_KEY = 'ielts_reading_custom_passages_v1';
const USER_STORAGE_KEY = 'pariris_current_user_v1';
const ANSWERS_ENABLED_KEY = 'pariris_answers_enabled_v1';

export function App() {
  const [customPassages, setCustomPassages] = useState<ReadingTest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ReadingTest[]) : [];
    } catch {
      return [];
    }
  });

  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(USER_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const [showAnswers, setShowAnswers] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ANSWERS_ENABLED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const canToggleAnswers = isAdminEmail(currentUserEmail);

  const allPassages = [...SAMPLE_PASSAGES, ...customPassages];
  const [view, setView] = useState<'home' | 'reader'>('home');
  const [activeTestId, setActiveTestId] = useState<string>(allPassages[0].id);
  const [initialQuestionType, setInitialQuestionType] = useState<QuestionType | 'ALL'>('ALL');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [hoveredQuestionId, setHoveredQuestionId] = useState<string | null>(null);
  const [manualEvidenceId, setManualEvidenceId] = useState<string | null>(null);
  const [scrollTriggerKey, setScrollTriggerKey] = useState<number>(0);

  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [isImportOpen, setIsImportOpen] = useState<boolean>(false);
  const [isAccountOpen, setIsAccountOpen] = useState<boolean>(false);

  const [leftWidthPct, setLeftWidthPct] = useState<number>(50);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);

  // 20-minute / 60-minute IELTS timer
  const [timerMode, setTimerMode] = useState<20 | 60>(20);
  const [secondsLeft, setSecondsLeft] = useState<number>(20 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  useEffect(() => {
    publishCustomPassages(customPassages);
  }, [customPassages]);

  useEffect(() => {
    try {
      if (currentUserEmail) {
        localStorage.setItem(USER_STORAGE_KEY, currentUserEmail);
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentUserEmail]);

  useEffect(() => {
    void publishAnswersState(showAnswers);
  }, [showAnswers]);

  // Sync answer unlock state & imported passages across open tabs / cloud
  useEffect(() => {
    const unsubscribe = subscribeSyncEvents(
      (enabled) => {
        setShowAnswers(enabled);
        if (!enabled) {
          setManualEvidenceId(null);
          setHoveredQuestionId(null);
        }
      },
      (passages) => {
        setCustomPassages(passages);
      }
    );
    return unsubscribe;
  }, []);

  const activeTest =
    allPassages.find((p) => p.id === activeTestId) ?? allPassages[0];

  // Only show highlights if answers are unlocked by an authorized account
  const activeEvidenceId = showAnswers
    ? manualEvidenceId ?? hoveredQuestionId ?? selectedQuestionId
    : null;

  const handleOpenPassage = (id: string, filterType: QuestionType | 'ALL' = 'ALL') => {
    setActiveTestId(id);
    setInitialQuestionType(filterType);
    setSelectedQuestionId(null);
    setHoveredQuestionId(null);
    setManualEvidenceId(null);
    setView('reader');
  };

  const handleSelectQuestion = (questionId: string) => {
    setSelectedQuestionId(questionId);
    setManualEvidenceId(null);
    if (showAnswers) {
      setScrollTriggerKey((k) => k + 1);
    }
  };

  const handleRevealEvidence = (questionId: string) => {
    if (!showAnswers) return;
    setSelectedQuestionId(questionId);
    setManualEvidenceId(questionId);
    setScrollTriggerKey((k) => k + 1);
  };

  const handleToggleAnswers = () => {
    if (!canToggleAnswers) {
      setIsAccountOpen(true);
      return;
    }
    setShowAnswers((prev) => {
      const next = !prev;
      if (!next) {
        setManualEvidenceId(null);
        setHoveredQuestionId(null);
        setToastMessage(`Answers locked by ${currentUserEmail}`);
      } else {
        if (selectedQuestionId) {
          setScrollTriggerKey((k) => k + 1);
        }
        setToastMessage(`Answers unlocked by ${currentUserEmail}`);
      }
      return next;
    });
  };

  const handleImportTests = (newTests: ReadingTest[]) => {
    if (newTests.length === 0) return;
    setCustomPassages((prev) => [...newTests, ...prev]);
    setActiveTestId(newTests[0].id);
    setSelectedQuestionId(null);
    setManualEvidenceId(null);
    setView('reader');
  };

  const handleDeleteCustomTest = (id: string) => {
    setCustomPassages((prev) => prev.filter((p) => p.id !== id));
    if (activeTestId === id) {
      setActiveTestId(SAMPLE_PASSAGES[0].id);
      setSelectedQuestionId(null);
      setManualEvidenceId(null);
      if (view === 'reader') {
        setView('home');
      }
    }
  };

  const startResize = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  useEffect(() => {
    if (!isResizing) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (!splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftWidthPct(Math.min(70, Math.max(30, pct)));
    };

    const handlePointerUp = () => {
      setIsResizing(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isResizing]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const partPassages = [1, 2, 3]
    .map((num) => allPassages.find((p) => p.part === num))
    .filter((p): p is ReadingTest => Boolean(p));

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#F4F4F5] text-zinc-900">
      {/* Smart Prominent Editorial Header */}
      <header className="h-16 bg-white/95 backdrop-blur-sm border-b border-[#E4E4E7] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 z-20">
        {/* Left: Brand Wordmark + Back to Library */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setView('home')}
            className="flex items-center gap-2.5 min-w-0 text-left group"
            title="Back to Library"
          >
            <ParirisLogo className="w-9 h-9 shrink-0 shadow-xs group-hover:scale-105 transition-transform" />
            <div className="hidden sm:flex flex-col leading-none">
              <span className="font-passage text-lg font-bold text-zinc-900 tracking-tight group-hover:text-pink-700 transition-colors">
                Pariris
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                IELTS Reading
              </span>
            </div>
          </button>

          {view === 'reader' && (
            <button
              type="button"
              onClick={() => setView('home')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 border border-[#E4E4E7] transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Library</span>
            </button>
          )}
        </div>

        {/* Center: Contextual Smart Navigation */}
        {view === 'home' ? (
          <nav
            aria-label="Workspace sections"
            className="hidden lg:flex items-center gap-1 bg-zinc-100/90 p-1 rounded-xl border border-[#E4E4E7]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('section-passages')}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 hover:text-zinc-900 hover:bg-white transition"
            >
              Part 1–3 Passages
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-types')}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 hover:text-zinc-900 hover:bg-white transition"
            >
              11 Question Types
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-cambridge')}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 hover:text-zinc-900 hover:bg-white transition"
            >
              Cambridge Series
            </button>
          </nav>
        ) : (
          <div className="hidden lg:flex items-center gap-1 bg-zinc-100 p-1 rounded-xl border border-[#E4E4E7]">
            {partPassages.map((p) => {
              const isCurrent = activeTest.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleOpenPassage(p.id, 'ALL')}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isCurrent ? 'text-white' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {isCurrent && (
                    <motion.span
                      layoutId="activePartPill"
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-zinc-900"
                    />
                  )}
                  <span className="relative z-10">Part {p.part}</span>
                </button>
              );
            })}
            {activeTest.isCustom && (
              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-pink-600 text-white">
                Imported
              </span>
            )}
          </div>
        )}

        {/* Right: Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-end">
          {view === 'reader' && (
            <>
              <div className="flex items-center gap-1">
                <select
                  value={activeTest.id}
                  onChange={(e) => handleOpenPassage(e.target.value)}
                  className="max-w-[140px] sm:max-w-[200px] truncate text-xs font-medium bg-zinc-50 border border-[#E4E4E7] rounded-lg px-2.5 py-1.5 text-zinc-800 focus:outline-none focus:border-pink-600 transition"
                >
                  {allPassages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.isCustom
                        ? `[Imported] ${p.title}`
                        : p.part
                          ? `Part ${p.part}: ${p.title}`
                          : p.title}
                    </option>
                  ))}
                </select>

                {activeTest.isCustom && (
                  <button
                    onClick={() => handleDeleteCustomTest(activeTest.id)}
                    title="Delete imported passage"
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-zinc-100 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Compact 20m / 60m IELTS Timer */}
              <div className="hidden xl:flex items-center gap-1 px-2 py-1 rounded-lg bg-zinc-50 border border-[#E4E4E7] text-xs font-medium text-zinc-700 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-zinc-400" />
                <span className={secondsLeft <= 120 ? 'text-red-600 font-semibold' : ''}>
                  {formatTime(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const nextMode = timerMode === 20 ? 60 : 20;
                    setTimerMode(nextMode);
                    setTimerRunning(false);
                    setSecondsLeft(nextMode * 60);
                  }}
                  title="Switch between 20m (Single Passage) and 60m (Full Test)"
                  className="px-1 py-0.5 rounded bg-zinc-200/70 text-[10px] font-semibold text-zinc-600 hover:text-zinc-900 transition"
                >
                  {timerMode}m
                </button>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  title={timerRunning ? 'Pause timer' : `Start ${timerMode}-min timer`}
                  className="p-0.5 rounded hover:bg-zinc-200/70 text-zinc-500 hover:text-zinc-900 transition"
                >
                  {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(timerMode * 60);
                  }}
                  title="Reset timer"
                  className="p-0.5 rounded hover:bg-zinc-200/70 text-zinc-500 hover:text-zinc-900 transition"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>

              {/* Sliding Pill Font Size Selector */}
              <div className="hidden md:flex items-center bg-zinc-100 rounded-lg p-0.5 border border-[#E4E4E7]">
                {(['sm', 'base', 'lg'] as const).map((sz) => {
                  const active = fontSize === sz;
                  return (
                    <button
                      key={sz}
                      onClick={() => setFontSize(sz)}
                      className={`relative px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                        active ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-800'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="fontSizePill"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                          className="absolute inset-0 rounded-md bg-white shadow-2xs border border-[#E4E4E7]"
                        />
                      )}
                      <span className="relative z-10">
                        {sz === 'sm' ? 'Small' : sz === 'base' ? 'Medium' : 'Large'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Show/Hide Answers Toggle (Restricted to Authorized Accounts) */}
              <button
                onClick={handleToggleAnswers}
                title={
                  canToggleAnswers
                    ? 'Toggle answer visibility for all users'
                    : 'Only authorized instructors can toggle answers'
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  showAnswers
                    ? 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100/70'
                    : 'bg-white text-zinc-700 border-[#E4E4E7] hover:bg-zinc-50'
                } ${!canToggleAnswers ? 'opacity-85' : ''}`}
              >
                {canToggleAnswers ? (
                  showAnswers ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )
                ) : (
                  <Lock className="w-3.5 h-3.5 text-zinc-400" />
                )}
                <span className="hidden sm:inline">
                  {canToggleAnswers
                    ? showAnswers
                      ? 'Answers Visible'
                      : 'Answers Hidden'
                    : showAnswers
                      ? 'Answers Unlocked'
                      : 'Answers Locked'}
                </span>
              </button>
            </>
          )}

          {/* Account Button */}
          <button
            type="button"
            onClick={() => setIsAccountOpen(true)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
              canToggleAnswers
                ? 'bg-pink-50/70 text-pink-800 border-pink-200 hover:bg-pink-100/60'
                : 'bg-white text-zinc-700 border-[#E4E4E7] hover:bg-zinc-50'
            }`}
          >
            {canToggleAnswers ? (
              <ShieldCheck className="w-3.5 h-3.5 text-pink-600" />
            ) : (
              <User className="w-3.5 h-3.5 text-zinc-500" />
            )}
            <span className="hidden md:inline max-w-[140px] truncate">
              {currentUserEmail || 'Sign In'}
            </span>
          </button>

          {/* Import Button */}
          <button
            onClick={() => setIsImportOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-pink-600 text-white hover:bg-pink-700 transition"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import</span>
          </button>
        </div>
      </header>

      {/* Main Content: Home Library OR Split-Screen Reader with Smooth Transition */}
      <AnimatePresence mode="wait">
        {view === 'home' ? (
          <motion.div
            key="home-view"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <HomeView
              passages={allPassages}
              onSelectPassage={(id) => handleOpenPassage(id, 'ALL')}
              onPracticeQuestionType={(passageId, type) => handleOpenPassage(passageId, type)}
              onDeletePassage={handleDeleteCustomTest}
              onOpenImport={() => setIsImportOpen(true)}
            />
          </motion.div>
        ) : (
          <motion.main
            key="reader-view"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            ref={splitContainerRef}
            style={{ '--left-pane-w': `${leftWidthPct}%` } as React.CSSProperties}
            className={`flex-1 flex flex-col lg:flex-row lg:overflow-hidden lg:p-3 ${
              isResizing ? 'select-none cursor-col-resize' : ''
            }`}
          >
            {/* Left Pane: Warm Paper Passage */}
            <div className="h-[58vh] lg:h-full w-full lg:w-[var(--left-pane-w)] lg:shrink-0 lg:rounded-l-xl border-b lg:border border-[#E4E4E7] overflow-hidden">
              <PassagePane
                test={activeTest}
                activeEvidenceId={activeEvidenceId}
                scrollTriggerKey={scrollTriggerKey}
                onSelectQuestion={handleSelectQuestion}
                fontSize={fontSize}
              />
            </div>

            {/* Draggable Resize Handle (Desktop) */}
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize split panes"
              onPointerDown={startResize}
              className="hidden lg:flex w-2.5 shrink-0 items-center justify-center cursor-col-resize group"
            >
              <div
                className={`w-0.5 h-12 rounded-full transition-colors ${
                  isResizing
                    ? 'bg-pink-600 h-20'
                    : 'bg-zinc-300 group-hover:bg-pink-500/70'
                }`}
              />
            </div>

            {/* Right Pane: Clean White Questions */}
            <div className="h-[70vh] lg:h-full flex-1 min-w-0 lg:rounded-r-xl lg:border border-[#E4E4E7] overflow-hidden">
              <QuestionPane
                testId={activeTest.id}
                questions={activeTest.questions}
                selectedQuestionId={selectedQuestionId}
                activeEvidenceId={activeEvidenceId}
                initialQuestionType={initialQuestionType}
                onSelectQuestion={handleSelectQuestion}
                onHoverQuestion={setHoveredQuestionId}
                onRevealEvidence={handleRevealEvidence}
                showAnswers={showAnswers}
              />
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      {/* Subtle Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-zinc-900 text-white text-xs font-medium shadow-lg"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lazy-loaded Modals */}
      <Suspense fallback={null}>
        <ImportModal
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
          onImport={handleImportTests}
        />

        <AccountModal
          isOpen={isAccountOpen}
          currentEmail={currentUserEmail}
          onClose={() => setIsAccountOpen(false)}
          onSignIn={(email) => setCurrentUserEmail(email)}
          onSignOut={() => setCurrentUserEmail(null)}
        />
      </Suspense>
    </div>
  );
}

export default App;

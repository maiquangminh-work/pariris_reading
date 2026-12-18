import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Trash2,
  Upload,
} from 'lucide-react';
import { HomeView } from './components/HomeView';
import { ImportModal } from './components/ImportModal';
import { ParirisLogo } from './components/ParirisLogo';
import { PassagePane } from './components/PassagePane';
import { QuestionPane } from './components/QuestionPane';
import { SAMPLE_PASSAGES } from './data/samplePassages';
import type { ReadingTest } from './types/ielts';

const STORAGE_KEY = 'ielts_reading_custom_passages_v1';

export function App() {
  const [customPassages, setCustomPassages] = useState<ReadingTest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ReadingTest[]) : [];
    } catch {
      return [];
    }
  });

  const allPassages = [...SAMPLE_PASSAGES, ...customPassages];
  const [view, setView] = useState<'home' | 'reader'>('home');
  const [activeTestId, setActiveTestId] = useState<string>(allPassages[0].id);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [hoveredQuestionId, setHoveredQuestionId] = useState<string | null>(null);
  const [manualEvidenceId, setManualEvidenceId] = useState<string | null>(null);
  const [scrollTriggerKey, setScrollTriggerKey] = useState<number>(0);

  const [showAnswers, setShowAnswers] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [isImportOpen, setIsImportOpen] = useState<boolean>(false);

  const [leftWidthPct, setLeftWidthPct] = useState<number>(50);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customPassages));
    } catch {
      // Ignore storage quota errors
    }
  }, [customPassages]);

  const activeTest =
    allPassages.find((p) => p.id === activeTestId) ?? allPassages[0];

  const activeEvidenceId = showAnswers
    ? hoveredQuestionId ?? selectedQuestionId
    : manualEvidenceId;

  const handleOpenPassage = (id: string) => {
    setActiveTestId(id);
    setSelectedQuestionId(null);
    setHoveredQuestionId(null);
    setManualEvidenceId(null);
    setView('reader');
  };

  const handleSelectQuestion = (questionId: string) => {
    setSelectedQuestionId(questionId);
    if (showAnswers) {
      setScrollTriggerKey((k) => k + 1);
    }
  };

  const handleRevealEvidence = (questionId: string) => {
    setSelectedQuestionId(questionId);
    setManualEvidenceId(questionId);
    setScrollTriggerKey((k) => k + 1);
  };

  const handleToggleAnswers = () => {
    setShowAnswers((prev) => {
      const next = !prev;
      if (!next) {
        setManualEvidenceId(null);
        setHoveredQuestionId(null);
      } else if (selectedQuestionId) {
        setScrollTriggerKey((k) => k + 1);
      }
      return next;
    });
  };

  const handleImportTest = (newTest: ReadingTest) => {
    setCustomPassages((prev) => [newTest, ...prev]);
    setActiveTestId(newTest.id);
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

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#F4F4F5] text-zinc-900">
      {/* Minimalist Top Bar */}
      <header className="h-14 bg-white border-b border-[#E4E4E7] px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setView('home')}
            className="flex items-center gap-2.5 min-w-0 text-left group"
            title="Back to Library"
          >
            <ParirisLogo className="w-8 h-8 shrink-0 shadow-2xs group-hover:scale-105 transition-transform" />
            <div className="hidden sm:flex items-baseline gap-1.5 min-w-0">
              <span className="text-sm font-bold text-zinc-900 tracking-tight group-hover:text-pink-700 transition-colors">
                Pariris
              </span>
              <span className="text-xs font-medium text-zinc-500">
                IELTS Reading
              </span>
            </div>
          </button>

          {view === 'reader' && (
            <button
              type="button"
              onClick={() => setView('home')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 border border-[#E4E4E7] transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Library</span>
            </button>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-end">
          {view === 'reader' && (
            <>
              <div className="flex items-center gap-1">
                <select
                  value={activeTest.id}
                  onChange={(e) => handleOpenPassage(e.target.value)}
                  className="max-w-[160px] sm:max-w-[240px] truncate text-xs font-medium bg-zinc-50 border border-[#E4E4E7] rounded-lg px-2.5 py-1.5 text-zinc-800 focus:outline-none focus:border-pink-600 transition"
                >
                  {allPassages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.isCustom ? `[Imported] ${p.title}` : p.title}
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

              {/* Show/Hide Answers Toggle */}
              <button
                onClick={handleToggleAnswers}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  showAnswers
                    ? 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100/70'
                    : 'bg-white text-zinc-700 border-[#E4E4E7] hover:bg-zinc-50'
                }`}
              >
                {showAnswers ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">
                  {showAnswers ? 'Answers Visible' : 'Answers Hidden'}
                </span>
              </button>
            </>
          )}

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

      {/* Main Content: Home Library OR Split-Screen Reader */}
      {view === 'home' ? (
        <HomeView
          passages={allPassages}
          onSelectPassage={handleOpenPassage}
          onDeletePassage={handleDeleteCustomTest}
          onOpenImport={() => setIsImportOpen(true)}
        />
      ) : (
        <main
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
              questions={activeTest.questions}
              selectedQuestionId={selectedQuestionId}
              activeEvidenceId={activeEvidenceId}
              onSelectQuestion={handleSelectQuestion}
              onHoverQuestion={setHoveredQuestionId}
              onRevealEvidence={handleRevealEvidence}
              showAnswers={showAnswers}
            />
          </div>
        </main>
      )}

      {/* Multi-Format Import Modal */}
      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImportTest}
      />
    </div>
  );
}

export default App;

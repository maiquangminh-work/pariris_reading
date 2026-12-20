import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookmarkPlus, BookMarked, Eraser, Highlighter, X } from 'lucide-react';
import type { PassageParagraph, QuestionItem, ReadingTest } from '../types/ielts';

interface UserHighlight {
  id: string;
  paragraphId: string;
  text: string;
}

interface VocabItem {
  id: string;
  word: string;
  context: string;
  paragraphId: string;
}

interface PassagePaneProps {
  test: ReadingTest;
  activeEvidenceId: string | null;
  scrollTriggerKey: number;
  onSelectQuestion: (questionId: string) => void;
  fontSize: 'sm' | 'base' | 'lg';
}

interface TextSegment {
  text: string;
  isEvidence: boolean;
  isUserHighlight: boolean;
  userHighlightId?: string;
  startingQuestionId: string | null;
}

function buildParagraphSegments(
  paragraph: PassageParagraph,
  activeQuestion: QuestionItem | undefined,
  userHighlights: UserHighlight[]
): TextSegment[] {
  const lowerText = paragraph.text.toLowerCase();
  let evStart = -1;
  let evEnd = -1;

  if (
    activeQuestion &&
    activeQuestion.evidenceQuote &&
    activeQuestion.evidenceQuote.trim().length >= 3 &&
    (!activeQuestion.paragraphId || activeQuestion.paragraphId === paragraph.id)
  ) {
    const quote = activeQuestion.evidenceQuote.trim();
    const idx = lowerText.indexOf(quote.toLowerCase());
    if (idx !== -1) {
      evStart = idx;
      evEnd = idx + quote.length;
    }
  }

  const userRanges: { start: number; end: number; id: string }[] = [];
  for (const uh of userHighlights) {
    if (uh.paragraphId !== paragraph.id || uh.text.length < 2) continue;
    const idx = lowerText.indexOf(uh.text.toLowerCase());
    if (idx !== -1) {
      userRanges.push({ start: idx, end: idx + uh.text.length, id: uh.id });
    }
  }

  if (evStart === -1 && userRanges.length === 0) {
    return [
      {
        text: paragraph.text,
        isEvidence: false,
        isUserHighlight: false,
        startingQuestionId: null,
      },
    ];
  }

  const boundaries = new Set<number>([0, paragraph.text.length]);
  if (evStart !== -1) {
    boundaries.add(evStart);
    boundaries.add(evEnd);
  }
  for (const r of userRanges) {
    boundaries.add(r.start);
    boundaries.add(r.end);
  }

  const sorted = Array.from(boundaries).sort((a, b) => a - b);
  const segments: TextSegment[] = [];

  for (let i = 0; i < sorted.length - 1; i++) {
    const s = sorted[i];
    const e = sorted[i + 1];
    if (s === e) continue;

    const isEvidence = evStart !== -1 && s >= evStart && e <= evEnd;
    const matchingUser = userRanges.find((r) => s >= r.start && e <= r.end);

    segments.push({
      text: paragraph.text.slice(s, e),
      isEvidence,
      isUserHighlight: Boolean(matchingUser),
      userHighlightId: matchingUser?.id,
      startingQuestionId: isEvidence && s === evStart && activeQuestion ? activeQuestion.id : null,
    });
  }

  return segments;
}

export const PassagePane: React.FC<PassagePaneProps> = ({
  test,
  activeEvidenceId,
  scrollTriggerKey,
  onSelectQuestion,
  fontSize,
}) => {
  const evidenceRef = useRef<HTMLElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [userHighlights, setUserHighlights] = useState<UserHighlight[]>([]);
  const [savedVocab, setSavedVocab] = useState<VocabItem[]>([]);
  const [showVocabPanel, setShowVocabPanel] = useState(false);
  const [selectionPopup, setSelectionPopup] = useState<{
    text: string;
    paragraphId: string;
    x: number;
    y: number;
  } | null>(null);

  const totalWords = test.paragraphs.reduce(
    (sum, p) => sum + p.text.trim().split(/\s+/).length,
    0
  );
  const estReadMins = Math.max(1, Math.round(totalWords / 200));

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    setScrollProgress(maxScroll > 0 ? Math.min(100, (el.scrollTop / maxScroll) * 100) : 0);
  };

  const activeQuestion = activeEvidenceId
    ? test.questions.find((q) => q.id === activeEvidenceId)
    : undefined;

  // Load saved highlights and vocabulary for this passage
  useEffect(() => {
    try {
      const hRaw = localStorage.getItem(`pariris_highlights_${test.id}`);
      setUserHighlights(hRaw ? (JSON.parse(hRaw) as UserHighlight[]) : []);
    } catch {
      setUserHighlights([]);
    }
    try {
      const vRaw = localStorage.getItem(`pariris_vocab_${test.id}`);
      setSavedVocab(vRaw ? (JSON.parse(vRaw) as VocabItem[]) : []);
    } catch {
      setSavedVocab([]);
    }
    setSelectionPopup(null);
    setShowVocabPanel(false);
  }, [test.id]);

  useEffect(() => {
    try {
      localStorage.setItem(`pariris_highlights_${test.id}`, JSON.stringify(userHighlights));
    } catch {
      // Ignore storage errors
    }
  }, [test.id, userHighlights]);

  useEffect(() => {
    try {
      localStorage.setItem(`pariris_vocab_${test.id}`, JSON.stringify(savedVocab));
    } catch {
      // Ignore storage errors
    }
  }, [test.id, savedVocab]);

  useEffect(() => {
    if (!activeEvidenceId || scrollTriggerKey === 0) return;
    const timer = requestAnimationFrame(() => {
      if (evidenceRef.current) {
        evidenceRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    return () => cancelAnimationFrame(timer);
  }, [activeEvidenceId, scrollTriggerKey, test.id]);

  evidenceRef.current = null;

  const handleParagraphMouseUp = (paragraphId: string) => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      setSelectionPopup(null);
      return;
    }
    const text = sel.toString().trim();
    if (text.length < 2) {
      setSelectionPopup(null);
      return;
    }
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    setSelectionPopup({
      text,
      paragraphId,
      x: rect.left + rect.width / 2,
      y: rect.top - 8,
    });
  };

  const handleAddHighlight = () => {
    if (!selectionPopup) return;
    setUserHighlights((prev) => [
      ...prev,
      {
        id: `uh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        paragraphId: selectionPopup.paragraphId,
        text: selectionPopup.text,
      },
    ]);
    window.getSelection()?.removeAllRanges();
    setSelectionPopup(null);
  };

  const handleSaveVocab = () => {
    if (!selectionPopup) return;
    const para = test.paragraphs.find((p) => p.id === selectionPopup.paragraphId);
    const sentence =
      para?.text
        .split(/(?<=[.!?])\s+/)
        .find((s) => s.toLowerCase().includes(selectionPopup.text.toLowerCase())) ||
      para?.text.slice(0, 140) ||
      '';

    setSavedVocab((prev) => {
      if (prev.some((v) => v.word.toLowerCase() === selectionPopup.text.toLowerCase())) {
        return prev;
      }
      return [
        {
          id: `voc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          word: selectionPopup.text,
          context: sentence,
          paragraphId: selectionPopup.paragraphId,
        },
        ...prev,
      ];
    });
    window.getSelection()?.removeAllRanges();
    setSelectionPopup(null);
  };

  const fontSizeClass =
    fontSize === 'sm'
      ? 'text-[15.5px]'
      : fontSize === 'lg'
        ? 'text-[19.5px]'
        : 'text-[17.5px]';

  return (
    <section className="relative flex flex-col h-full bg-[#FCFBF7] overflow-hidden">
      {/* Razor-thin Reading Scroll Progress Bar */}
      <div className="h-[2px] w-full bg-zinc-200/60 shrink-0 overflow-hidden">
        <div
          style={{ width: `${scrollProgress}%` }}
          className="h-full bg-pink-600 transition-[width] duration-150 ease-out"
        />
      </div>

      {/* Floating Personal Highlight & Save Word Action */}
      {selectionPopup && (
        <div
          style={{
            left: `${selectionPopup.x}px`,
            top: `${selectionPopup.y}px`,
          }}
          className="fixed z-40 -translate-x-1/2 -translate-y-full flex items-center gap-1 p-1 rounded-lg bg-zinc-900 shadow-lg"
        >
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleAddHighlight();
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-white text-xs font-medium hover:bg-zinc-800 transition"
          >
            <Highlighter className="w-3 h-3 text-sky-300" />
            <span>Highlight</span>
          </button>
          <div className="w-px h-4 bg-zinc-700" />
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleSaveVocab();
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-white text-xs font-medium hover:bg-zinc-800 transition"
          >
            <BookmarkPlus className="w-3 h-3 text-pink-300" />
            <span>Save Word</span>
          </button>
        </div>
      )}

      {/* Scrollable Reading Surface */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto pane-scroll px-6 sm:px-10 lg:px-12 py-8 sm:py-10"
      >
        <div className="max-w-[64ch] mx-auto">
          {/* Authentic Exam Booklet Rubric & Offprint Masthead */}
          <header className="mb-8 pb-6 border-b border-[#E4E4E7] space-y-4">
            {test.questions.length > 0 && (
              <div className="px-3.5 py-2.5 rounded bg-white/85 border border-[#E4E4E7] flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-700">
                <p className="font-passage italic text-[13.5px] text-zinc-700">
                  {test.part
                    ? `Reading Passage ${test.part}: Spend about 20 minutes on Questions ${test.questions[0].number}–${test.questions[test.questions.length - 1].number}, based on the text below.`
                    : `Answer Questions ${test.questions[0].number}–${test.questions[test.questions.length - 1].number} based on the reading passage below.`}
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  {savedVocab.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowVocabPanel((v) => !v)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition ${
                        showVocabPanel
                          ? 'bg-pink-100 text-pink-800'
                          : 'bg-zinc-200/60 text-zinc-700 hover:bg-zinc-200'
                      }`}
                    >
                      <BookMarked className="w-3 h-3" />
                      <span>Vocabulary ({savedVocab.length})</span>
                    </button>
                  )}

                  {userHighlights.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setUserHighlights([])}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/60 transition"
                    >
                      <Eraser className="w-3 h-3" />
                      <span>Clear highlights ({userHighlights.length})</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-zinc-500">
                <span>
                  {test.topic || 'Academic Reading'}
                  {test.bandLevel ? `, ${test.bandLevel}` : ''}
                </span>
                <span className="tabular-nums text-zinc-400">
                  {totalWords} words (approx. {estReadMins} min)
                </span>
              </div>
              <h1 className="font-passage text-[26px] sm:text-[31px] font-semibold text-zinc-900 tracking-tight leading-[1.22]">
                {test.title}
              </h1>
              {test.subtitle && (
                <p className="font-passage italic text-[15.5px] text-zinc-600 leading-relaxed">
                  {test.subtitle}
                </p>
              )}
            </div>
          </header>

          {/* Paragraphs */}
          <div className="space-y-6">
            {test.paragraphs.map((paragraph) => {
              const segments = buildParagraphSegments(
                paragraph,
                activeQuestion,
                userHighlights
              );
              const hasActiveInParagraph = segments.some((s) => s.isEvidence);

              return (
                <article
                  key={paragraph.id}
                  onMouseUp={() => handleParagraphMouseUp(paragraph.id)}
                  className={`relative pl-7 sm:pl-8 transition-colors duration-300 ${
                    hasActiveInParagraph
                      ? 'border-l-2 border-pink-600'
                      : 'border-l border-transparent'
                  }`}
                >
                  <span
                    className={`font-passage absolute left-0 top-[2px] text-[15px] font-semibold select-none transition-colors ${
                      hasActiveInParagraph ? 'text-pink-700' : 'text-zinc-400'
                    }`}
                  >
                    {paragraph.id}
                  </span>

                  <p className={`font-passage text-zinc-800 ${fontSizeClass}`}>
                    {segments.map((seg, idx) => {
                      if (!seg.isEvidence && !seg.isUserHighlight) {
                        return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
                      }

                      if (seg.isEvidence) {
                        return (
                          <motion.mark
                            key={`${activeEvidenceId}-${scrollTriggerKey}-${idx}`}
                            ref={(el) => {
                              if (el) evidenceRef.current = el;
                            }}
                            initial={{ opacity: 0.35 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.28, ease: 'easeOut' }}
                            onClick={() =>
                              seg.startingQuestionId && onSelectQuestion(seg.startingQuestionId)
                            }
                            style={{ backgroundColor: '#fbcfe8' }}
                            className="rounded-[3px] px-0.5 text-zinc-900 cursor-pointer evidence-highlight-once"
                          >
                            {seg.startingQuestionId && (
                              <sup className="font-sans text-[10px] font-semibold text-pink-800 bg-pink-100/95 border border-pink-300/80 px-1 py-0 rounded-[3px] mr-1 select-none leading-none">
                                {seg.startingQuestionId}
                              </sup>
                            )}
                            {seg.text}
                          </motion.mark>
                        );
                      }

                      return (
                        <mark
                          key={`uh-${idx}`}
                          onClick={() =>
                            seg.userHighlightId &&
                            setUserHighlights((prev) =>
                              prev.filter((u) => u.id !== seg.userHighlightId)
                            )
                          }
                          title="Click to remove note highlight"
                          style={{ backgroundColor: 'rgba(186, 230, 253, 0.6)' }}
                          className="rounded-[3px] px-0.5 text-zinc-900 cursor-pointer hover:brightness-95 transition"
                        >
                          {seg.text}
                        </mark>
                      );
                    })}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Slide-over Vocabulary Drawer (does not push passage text) */}
      <AnimatePresence>
        {showVocabPanel && savedVocab.length > 0 && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setShowVocabPanel(false)}
              className="absolute inset-0 bg-zinc-950/20 backdrop-blur-[1px] z-20"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              className="absolute top-0 right-0 bottom-0 w-80 max-w-[85%] bg-white border-l border-[#E4E4E7] shadow-xl z-30 flex flex-col"
            >
              <div className="px-4 py-3.5 border-b border-[#E4E4E7] flex items-center justify-between bg-[#FAFAFA]">
                <div className="flex items-center gap-2">
                  <BookMarked className="w-4 h-4 text-pink-600" />
                  <span className="text-xs font-semibold text-zinc-800">
                    Saved vocabulary ({savedVocab.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowVocabPanel(false)}
                  className="p-1 rounded text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 transition"
                  aria-label="Close vocabulary drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto pane-scroll p-4 space-y-2.5">
                {savedVocab.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg bg-[#FCFBF7] border border-[#E4E4E7] space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-semibold text-pink-700">
                        {item.word}{' '}
                        <span className="text-[10px] font-medium text-zinc-400">
                          Para {item.paragraphId}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSavedVocab((prev) => prev.filter((v) => v.id !== item.id))
                        }
                        className="p-0.5 text-zinc-400 hover:text-red-600 transition shrink-0"
                        title="Remove word"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      {item.context}
                    </p>
                  </div>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </section>
  );
};

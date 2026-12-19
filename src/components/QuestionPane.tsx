import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Flag,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  IELTS_QUESTION_TYPES,
  QUESTION_TYPE_META,
  type QuestionItem,
  type QuestionType,
} from '../types/ielts';

interface QuestionPaneProps {
  testId: string;
  questions: QuestionItem[];
  selectedQuestionId: string | null;
  activeEvidenceId: string | null;
  initialQuestionType?: QuestionType | 'ALL';
  onSelectQuestion: (questionId: string) => void;
  onHoverQuestion: (questionId: string | null) => void;
  onRevealEvidence: (questionId: string) => void;
  showAnswers: boolean;
}

interface QuestionGroup {
  key: string;
  type: QuestionType;
  wordLimit?: string;
  startNum: number;
  endNum: number;
  items: QuestionItem[];
}

function getOfficialInstruction(type: QuestionType, wordLimit?: string): string {
  switch (type) {
    case 'True / False / Not Given':
      return 'Do the following statements agree with the information given in the passage? Choose TRUE, FALSE, or NOT GIVEN.';
    case 'Yes / No / Not Given':
      return 'Do the following statements agree with the views of the writer in the passage? Choose YES, NO, or NOT GIVEN.';
    case 'Multiple Choice':
      return 'Choose the correct letter, A, B, C, or D.';
    case 'Matching Headings':
      return 'Choose the correct heading for each paragraph from the list of headings below.';
    case 'Matching Information':
      return 'Which paragraph contains the following information? Choose the correct letter.';
    case 'Matching Features':
      return 'Match each statement with the correct person or institution.';
    case 'Matching Sentence Endings':
      return 'Complete each sentence with the correct ending.';
    case 'Summary Completion':
      return wordLimit
        ? `Complete the summary below. Write ${wordLimit} from the passage for each answer.`
        : 'Complete the summary below using words from the passage.';
    case 'Sentence Completion':
      return wordLimit
        ? `Complete the sentences below. Write ${wordLimit} from the passage for each answer.`
        : 'Complete the sentences below using words from the passage.';
    case 'Note / Flow-chart Completion':
      return wordLimit
        ? `Complete the notes/flow-chart below. Write ${wordLimit} from the passage for each answer.`
        : 'Complete the notes/flow-chart below using words from the passage.';
    case 'Short-answer Questions':
      return wordLimit
        ? `Answer the questions below. Write ${wordLimit} from the passage for each answer.`
        : 'Answer the questions below using words from the passage.';
  }
}

function groupQuestions(list: QuestionItem[]): QuestionGroup[] {
  const groups: QuestionGroup[] = [];
  for (const q of list) {
    const last = groups[groups.length - 1];
    if (
      last &&
      last.type === q.type &&
      (last.wordLimit || '') === (q.wordLimit || '') &&
      q.number === last.endNum + 1
    ) {
      last.items.push(q);
      last.endNum = q.number;
    } else {
      groups.push({
        key: `${q.type}-${q.wordLimit || 'none'}-${q.number}`,
        type: q.type,
        wordLimit: q.wordLimit,
        startNum: q.number,
        endNum: q.number,
        items: [q],
      });
    }
  }
  return groups;
}

function getMaxWords(wordLimit?: string): number | null {
  if (!wordLimit) return null;
  const upper = wordLimit.toUpperCase();
  if (upper.includes('ONE WORD')) return 1;
  if (upper.includes('TWO WORDS') || upper.includes('2 WORDS')) return 2;
  if (upper.includes('THREE WORDS') || upper.includes('3 WORDS')) return 3;
  if (upper.includes('FOUR WORDS') || upper.includes('4 WORDS')) return 4;
  return null;
}

function isAnswerMatch(userVal: string | undefined, correct: string): boolean {
  if (!userVal) return false;
  const u = userVal.trim().toLowerCase();
  const c = correct.trim().toLowerCase();
  if (!u) return false;
  if (u === c) return true;
  if (u.startsWith(`${c}.`) || u.startsWith(`${c} `)) return true;
  return false;
}

function estimateIeltsAcademicBand(correct: number, total: number): string {
  if (total === 0) return '0.0';
  const scaled40 = Math.round((correct / total) * 40);
  if (scaled40 >= 39) return '9.0';
  if (scaled40 >= 37) return '8.5';
  if (scaled40 >= 35) return '8.0';
  if (scaled40 >= 33) return '7.5';
  if (scaled40 >= 30) return '7.0';
  if (scaled40 >= 27) return '6.5';
  if (scaled40 >= 23) return '6.0';
  if (scaled40 >= 19) return '5.5';
  if (scaled40 >= 15) return '5.0';
  if (scaled40 >= 13) return '4.5';
  return '4.0';
}

function loadAttempt(testId: string): {
  answers: Record<string, string>;
  flagged: Record<string, boolean>;
} {
  try {
    const saved = localStorage.getItem(`pariris_attempt_${testId}`);
    if (saved) {
      const parsed = JSON.parse(saved) as {
        answers?: Record<string, string>;
        flagged?: Record<string, boolean>;
      };
      return {
        answers: parsed.answers || {},
        flagged: parsed.flagged || {},
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { answers: {}, flagged: {} };
}

export const QuestionPane: React.FC<QuestionPaneProps> = ({
  testId,
  questions,
  selectedQuestionId,
  activeEvidenceId,
  initialQuestionType = 'ALL',
  onSelectQuestion,
  onHoverQuestion,
  onRevealEvidence,
  showAnswers,
}) => {
  const [selectedType, setSelectedType] = useState<QuestionType | 'ALL'>(initialQuestionType);
  const [searchQuery, setSearchQuery] = useState('');
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>(
    () => loadAttempt(testId).answers
  );
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>(
    () => loadAttempt(testId).flagged
  );
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const loadedTestIdRef = useRef<string>(testId);

  useEffect(() => {
    if (loadedTestIdRef.current === testId) {
      setSelectedType(initialQuestionType);
      return;
    }
    const loaded = loadAttempt(testId);
    loadedTestIdRef.current = testId;
    setUserAnswers(loaded.answers);
    setFlaggedIds(loaded.flagged);
    setSelectedType(initialQuestionType);
    setSearchQuery('');
  }, [testId, initialQuestionType]);

  useEffect(() => {
    if (loadedTestIdRef.current !== testId) return;
    try {
      localStorage.setItem(
        `pariris_attempt_${testId}`,
        JSON.stringify({ answers: userAnswers, flagged: flaggedIds })
      );
    } catch {
      // Ignore storage errors
    }
  }, [testId, userAnswers, flaggedIds]);

  const countsByType = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of IELTS_QUESTION_TYPES) map[t] = 0;
    for (const q of questions) {
      map[q.type] = (map[q.type] || 0) + 1;
    }
    return map;
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchesType = selectedType === 'ALL' || q.type === selectedType;
      const qLower = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !qLower ||
        q.id.toLowerCase().includes(qLower) ||
        String(q.number).includes(qLower) ||
        q.prompt.toLowerCase().includes(qLower) ||
        (showAnswers &&
          (q.correctAnswer.toLowerCase().includes(qLower) ||
            q.explanationVi.toLowerCase().includes(qLower) ||
            q.distractorsVi.toLowerCase().includes(qLower)));
      return matchesType && matchesSearch;
    });
  }, [questions, selectedType, searchQuery, showAnswers]);

  const questionGroups = useMemo(
    () => groupQuestions(filteredQuestions),
    [filteredQuestions]
  );

  const scoreStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of questions) {
      const val = userAnswers[q.id];
      if (val && val.trim().length > 0) {
        answered += 1;
        if (isAnswerMatch(val, q.correctAnswer)) {
          correct += 1;
        }
      }
    }
    const estBand = estimateIeltsAcademicBand(correct, questions.length);
    return { answered, correct, total: questions.length, estBand };
  }, [questions, userAnswers]);

  useEffect(() => {
    setExpandedCards({});
  }, [showAnswers]);

  useEffect(() => {
    if (!selectedQuestionId) return;
    const el = rowRefs.current[selectedQuestionId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedQuestionId]);

  // Keyboard shortcuts: Left/Right arrows to navigate questions, F to flag
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (filteredQuestions.length === 0) return;

      const currentIdx = filteredQuestions.findIndex((q) => q.id === selectedQuestionId);
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = currentIdx < filteredQuestions.length - 1 ? currentIdx + 1 : 0;
        onSelectQuestion(filteredQuestions[nextIdx].id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIdx = currentIdx > 0 ? currentIdx - 1 : filteredQuestions.length - 1;
        onSelectQuestion(filteredQuestions[prevIdx].id);
      } else if ((e.key === 'f' || e.key === 'F') && selectedQuestionId) {
        e.preventDefault();
        setFlaggedIds((prev) => ({ ...prev, [selectedQuestionId]: !prev[selectedQuestionId] }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filteredQuestions, selectedQuestionId, onSelectQuestion]);

  const toggleExpand = (qId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedCards((prev) => {
      const current = prev[qId] ?? showAnswers;
      return { ...prev, [qId]: !current };
    });
  };

  const toggleFlag = (qId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFlaggedIds((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const renderPromptWithInput = (q: QuestionItem) => {
    const blankRegex = /_{3,}/g;
    const val = userAnswers[q.id] || '';
    const maxWords = getMaxWords(q.wordLimit);
    const wordCount = val.trim() ? val.trim().split(/\s+/).length : 0;
    const overLimit = maxWords !== null && wordCount > maxWords;
    const isCorrect = showAnswers && isAnswerMatch(val, q.correctAnswer);

    if (!blankRegex.test(q.prompt)) {
      return (
        <div className="space-y-2">
          <span>{q.prompt}</span>
          {(!q.options || q.options.length === 0) && (
            <div className="pt-0.5 flex items-center gap-2">
              <input
                type="text"
                value={val}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) =>
                  setUserAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                placeholder="type answer..."
                aria-label={`Answer for ${q.id}`}
                className={`w-48 bg-transparent border-b-2 px-1.5 py-0.5 text-sm font-medium focus:outline-none transition-all duration-200 ${
                  overLimit
                    ? 'border-red-500 text-red-700'
                    : isCorrect
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-zinc-300 text-zinc-900 focus:border-pink-600 focus:bg-pink-50/30'
                }`}
              />
              {overLimit && (
                <span className="text-[11px] font-medium text-red-600">
                  Max {maxWords} {maxWords === 1 ? 'word' : 'words'}
                </span>
              )}
            </div>
          )}
        </div>
      );
    }

    const parts = q.prompt.split(/_{3,}/g);

    return (
      <span>
        {parts.map((part, i) => (
          <React.Fragment key={i}>
            {part}
            {i < parts.length - 1 && (
              <span className="inline-flex items-baseline gap-1.5 align-baseline mx-1.5">
                <input
                  type="text"
                  value={val}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    setUserAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  placeholder="type answer..."
                  aria-label={`Answer for ${q.id}`}
                  className={`w-36 sm:w-44 bg-transparent border-b-2 px-1.5 py-0.5 text-sm font-medium focus:outline-none transition-all duration-200 ${
                    overLimit
                      ? 'border-red-500 text-red-700'
                      : isCorrect
                        ? 'border-emerald-600 text-emerald-700'
                        : 'border-zinc-300 text-zinc-900 focus:border-pink-600 focus:bg-pink-50/30'
                  }`}
                />
                {overLimit && (
                  <span className="text-[10px] font-semibold text-red-600">
                    ({wordCount}/{maxWords} words)
                  </span>
                )}
              </span>
            )}
          </React.Fragment>
        ))}
      </span>
    );
  };

  return (
    <section className="flex flex-col h-full bg-white overflow-hidden">
      {/* Minimalist Filter & Search Header */}
      <div className="px-5 pt-4 pb-3 border-b border-[#E4E4E7] bg-white space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions, keywords..."
              className="w-full pl-8 pr-3 py-1.5 text-xs sm:text-sm rounded-lg border border-[#E4E4E7] bg-zinc-50/70 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:border-pink-600 transition"
            />
          </div>
          <span className="text-xs font-medium text-zinc-400 shrink-0 tabular-nums">
            {filteredQuestions.length}/{questions.length} questions
          </span>
        </div>

        {/* Auto-Scoring Summary Bar when Answers are Unlocked */}
        <AnimatePresence>
          {showAnswers && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-pink-50/70 border border-pink-200/80 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-pink-900">
                    Score: {scoreStats.correct} / {scoreStats.total}
                  </span>
                  <span className="text-zinc-400">•</span>
                  <span className="text-zinc-600">
                    Answered: {scoreStats.answered}/{scoreStats.total}
                  </span>
                </div>
                <span className="font-semibold text-pink-700">
                  Est. Band {scoreStats.estBand}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Single-line Horizontal Scrollable Monochrome Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => setSelectedType('ALL')}
            className={`relative px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
              selectedType === 'ALL'
                ? 'text-white'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
            }`}
          >
            {selectedType === 'ALL' && (
              <motion.span
                layoutId="filterTabIndicator"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-md bg-zinc-900"
              />
            )}
            <span className="relative z-10">All ({questions.length})</span>
          </button>

          {IELTS_QUESTION_TYPES.map((type) => {
            const meta = QUESTION_TYPE_META[type];
            const count = countsByType[type] || 0;
            const isActive = selectedType === type;

            return (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                title={meta.descriptionVi}
                className={`relative px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
                  isActive
                    ? 'text-white'
                    : count > 0
                      ? 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-600'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="filterTabIndicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-zinc-900"
                  />
                )}
                <span className="relative z-10">
                  {meta.shortLabel}
                  {count > 0 && <span className="ml-1 opacity-70">{count}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable IELTS Question Groups */}
      <div className="flex-1 overflow-y-auto pane-scroll p-5 space-y-6 bg-white">
        {questionGroups.length === 0 ? (
          <div className="text-center py-14 px-4 rounded-xl border border-dashed border-[#E4E4E7]">
            <p className="text-sm font-medium text-zinc-700">
              No matching questions found
            </p>
            <p className="text-xs text-zinc-400 mt-1">
              Try selecting the "All" tab or clearing your search query.
            </p>
          </div>
        ) : (
          questionGroups.map((group) => {
            const rangeLabel =
              group.startNum === group.endNum
                ? `Question ${group.startNum}`
                : `Questions ${group.startNum}–${group.endNum}`;

            return (
              <div
                key={group.key}
                className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden"
              >
                {/* Official Group Instruction Masthead */}
                <div className="px-4 py-3 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                      {rangeLabel}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-zinc-500">
                        {group.type}
                      </span>
                      {group.wordLimit && (
                        <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200/80">
                          {group.wordLimit}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {getOfficialInstruction(group.type, group.wordLimit)}
                  </p>
                </div>

                {/* Continuous Question List inside Group */}
                <div className="divide-y divide-[#E4E4E7]">
                  {group.items.map((q) => {
                    const isSelected = selectedQuestionId === q.id;
                    const isEvidenceActive = activeEvidenceId === q.id;
                    const isExpanded = expandedCards[q.id] ?? showAnswers;
                    const isFlagged = Boolean(flaggedIds[q.id]);
                    const userVal = userAnswers[q.id];
                    const hasUserAnswer = Boolean(userVal && userVal.trim());
                    const isUserCorrect =
                      hasUserAnswer && isAnswerMatch(userVal, q.correctAnswer);

                    return (
                      <div
                        key={q.id}
                        ref={(el) => {
                          rowRefs.current[q.id] = el;
                        }}
                        onClick={() => onSelectQuestion(q.id)}
                        onMouseEnter={() => showAnswers && onHoverQuestion(q.id)}
                        onMouseLeave={() => showAnswers && onHoverQuestion(null)}
                        className={`px-4 py-3.5 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-pink-50/35'
                            : 'bg-white hover:bg-zinc-50/60'
                        }`}
                      >
                        <div className="space-y-2.5">
                          {/* Row Top: Number + Prompt + Minimal Controls */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-baseline gap-2.5 min-w-0 flex-1">
                              <span
                                className={`inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded text-xs font-bold tabular-nums shrink-0 transition-colors ${
                                  isSelected
                                    ? 'bg-pink-600 text-white'
                                    : 'bg-zinc-100 text-zinc-800'
                                }`}
                              >
                                {q.number}
                              </span>

                              <div className="text-[14px] font-medium text-zinc-900 leading-relaxed min-w-0 flex-1">
                                {renderPromptWithInput(q)}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0 pt-0.5">
                              {showAnswers && hasUserAnswer && (
                                <span
                                  className={`text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                                    isUserCorrect
                                      ? 'text-emerald-700 bg-emerald-50'
                                      : 'text-red-600 bg-red-50'
                                  }`}
                                >
                                  {isUserCorrect ? 'Correct' : 'Incorrect'}
                                </span>
                              )}

                              <button
                                type="button"
                                onClick={(e) => toggleFlag(q.id, e)}
                                title={isFlagged ? 'Remove flag' : 'Flag for review'}
                                className={`p-1 rounded transition ${
                                  isFlagged
                                    ? 'text-amber-600 bg-amber-50'
                                    : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100'
                                }`}
                              >
                                <Flag
                                  className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-500' : ''}`}
                                />
                              </button>

                              {showAnswers && (
                                <>
                                  {q.evidenceQuote && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onRevealEvidence(q.id);
                                      }}
                                      className={`px-2 py-0.5 rounded text-[11px] font-medium transition ${
                                        isEvidenceActive
                                          ? 'bg-pink-100 text-pink-800'
                                          : 'text-zinc-500 hover:text-pink-700 hover:bg-zinc-100'
                                      }`}
                                    >
                                      Evidence
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={(e) => toggleExpand(q.id, e)}
                                    title={
                                      isExpanded
                                        ? 'Collapse explanation'
                                        : 'Expand explanation'
                                    }
                                    className="p-1 rounded text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition"
                                  >
                                    <ChevronDown
                                      className={`w-4 h-4 transition-transform duration-200 ${
                                        isExpanded ? 'rotate-180' : ''
                                      }`}
                                    />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Options */}
                          {q.options && q.options.length > 0 && (
                            <div className="pl-8 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {q.options.map((opt, idx) => {
                                const isCorrectOpt =
                                  showAnswers && isAnswerMatch(opt, q.correctAnswer);
                                const isUserPicked = userAnswers[q.id] === opt;

                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setUserAnswers((prev) => ({
                                        ...prev,
                                        [q.id]: opt,
                                      }));
                                    }}
                                    className={`flex items-center gap-2 text-left text-xs px-3 py-2 rounded-lg border transition ${
                                      isCorrectOpt
                                        ? 'bg-pink-50/80 border-pink-300 text-pink-900 font-semibold'
                                        : isUserPicked
                                          ? 'bg-zinc-900 border-zinc-900 text-white font-medium'
                                          : 'bg-zinc-50/40 border-[#E4E4E7] text-zinc-700 hover:bg-zinc-100/80 hover:border-zinc-300'
                                    }`}
                                  >
                                    <span
                                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 transition ${
                                        isCorrectOpt
                                          ? 'border-pink-600 bg-pink-600'
                                          : isUserPicked
                                            ? 'border-white bg-white'
                                            : 'border-zinc-300 bg-white'
                                      }`}
                                    >
                                      {(isCorrectOpt || isUserPicked) && (
                                        <span
                                          className={`w-1.5 h-1.5 rounded-full ${
                                            isCorrectOpt ? 'bg-white' : 'bg-zinc-900'
                                          }`}
                                        />
                                      )}
                                    </span>
                                    <span className="leading-snug">{opt}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* Smooth Expand/Collapse for Answer, Explanation & Distractors */}
                          <AnimatePresence initial={false}>
                            {showAnswers && isExpanded && (
                              <motion.div
                                key="details"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                className="overflow-hidden pl-8"
                              >
                                <div className="pt-2.5 mt-1 border-t border-[#E4E4E7] space-y-2">
                                  <div className="flex items-baseline gap-2 text-xs">
                                    <span className="font-semibold text-zinc-500 uppercase tracking-wider text-[10px]">
                                      Answer
                                    </span>
                                    <span className="font-semibold text-pink-700 text-sm">
                                      {q.correctAnswer}
                                    </span>
                                    {q.paragraphId && (
                                      <span className="ml-auto text-[11px] text-zinc-400">
                                        Para {q.paragraphId}
                                      </span>
                                    )}
                                  </div>

                                  <div className="text-[13px] text-zinc-700 leading-relaxed space-y-0.5">
                                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                                      Detailed Explanation
                                    </div>
                                    <p>{q.explanationVi}</p>
                                  </div>

                                  <div className="rounded-lg bg-zinc-50 border border-[#E4E4E7] p-2.5 text-[13px] text-zinc-700 leading-relaxed space-y-0.5">
                                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                                      Distractors & Traps
                                    </div>
                                    <p>{q.distractorsVi}</p>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* CD-IELTS Bottom Question Palette */}
      <div className="px-5 py-2.5 border-t border-[#E4E4E7] bg-zinc-50/80 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {questions.map((q) => {
            const isSelected = selectedQuestionId === q.id;
            const isAnswered = Boolean(userAnswers[q.id]?.trim());
            const isFlagged = Boolean(flaggedIds[q.id]);

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setSelectedType('ALL');
                  onSelectQuestion(q.id);
                }}
                title={`Jump to ${q.id}`}
                className={`relative w-7 h-7 rounded-md text-xs font-semibold tabular-nums transition shrink-0 ${
                  isSelected
                    ? 'bg-pink-600 text-white shadow-2xs'
                    : isAnswered
                      ? 'bg-zinc-900 text-white'
                      : 'bg-white border border-[#E4E4E7] text-zinc-600 hover:border-zinc-400'
                }`}
              >
                {q.number}
                {isFlagged && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 border border-white" />
                )}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="hidden xl:inline text-[10px] text-zinc-400">
            ← → nav · F flag
          </span>
          <span className="hidden sm:inline text-[11px] text-zinc-500 tabular-nums">
            {scoreStats.answered}/{scoreStats.total} answered
          </span>
          {(scoreStats.answered > 0 || Object.values(flaggedIds).some(Boolean)) && (
            <button
              type="button"
              onClick={() => {
                setUserAnswers({});
                setFlaggedIds({});
              }}
              title="Reset attempt for this passage"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70 transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

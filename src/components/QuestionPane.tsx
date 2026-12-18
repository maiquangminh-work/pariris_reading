import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Crosshair,
  Search,
} from 'lucide-react';
import {
  IELTS_QUESTION_TYPES,
  QUESTION_TYPE_META,
  type QuestionItem,
  type QuestionType,
} from '../types/ielts';

interface QuestionPaneProps {
  questions: QuestionItem[];
  selectedQuestionId: string | null;
  activeEvidenceId: string | null;
  onSelectQuestion: (questionId: string) => void;
  onHoverQuestion: (questionId: string | null) => void;
  onRevealEvidence: (questionId: string) => void;
  showAnswers: boolean;
}

export const QuestionPane: React.FC<QuestionPaneProps> = ({
  questions,
  selectedQuestionId,
  activeEvidenceId,
  onSelectQuestion,
  onHoverQuestion,
  onRevealEvidence,
  showAnswers,
}) => {
  const [selectedType, setSelectedType] = useState<QuestionType | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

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
        q.prompt.toLowerCase().includes(qLower) ||
        q.correctAnswer.toLowerCase().includes(qLower) ||
        q.explanationVi.toLowerCase().includes(qLower) ||
        q.distractorsVi.toLowerCase().includes(qLower);
      return matchesType && matchesSearch;
    });
  }, [questions, selectedType, searchQuery]);

  // Reset per-card overrides when global showAnswers changes
  useEffect(() => {
    setExpandedCards({});
  }, [showAnswers]);

  useEffect(() => {
    if (!selectedQuestionId) return;
    const el = cardRefs.current[selectedQuestionId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedQuestionId]);

  const toggleExpand = (qId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedCards((prev) => {
      const current = prev[qId] ?? showAnswers;
      return { ...prev, [qId]: !current };
    });
  };

  const renderPromptWithInput = (q: QuestionItem) => {
    const blankRegex = /_{3,}/g;
    if (!blankRegex.test(q.prompt)) {
      return <span>{q.prompt}</span>;
    }

    const parts = q.prompt.split(/_{3,}/g);
    const val = userAnswers[q.id] || '';
    const isCorrect =
      showAnswers && val.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();

    return (
      <span>
        {parts.map((part, i) => (
          <React.Fragment key={i}>
            {part}
            {i < parts.length - 1 && (
              <span className="inline-block align-baseline mx-1.5">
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
                    isCorrect
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-zinc-300 text-zinc-900 focus:border-pink-600 focus:bg-pink-50/30'
                  }`}
                />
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

      {/* Scrollable Questions List */}
      <div className="flex-1 overflow-y-auto pane-scroll p-5 space-y-3.5 bg-white">
        {filteredQuestions.length === 0 ? (
          <div className="text-center py-14 px-4 rounded-xl border border-dashed border-[#E4E4E7]">
            <p className="text-sm font-medium text-zinc-700">
              No matching questions found
            </p>
            <p className="text-xs text-zinc-400 mt-1">
              Try selecting the "All" tab or clearing your search query.
            </p>
          </div>
        ) : (
          filteredQuestions.map((q) => {
            const meta = QUESTION_TYPE_META[q.type];
            const isSelected = selectedQuestionId === q.id;
            const isEvidenceActive = activeEvidenceId === q.id;
            const isExpanded = expandedCards[q.id] ?? showAnswers;

            return (
              <div
                key={q.id}
                ref={(el) => {
                  cardRefs.current[q.id] = el;
                }}
                onClick={() => onSelectQuestion(q.id)}
                onMouseEnter={() => showAnswers && onHoverQuestion(q.id)}
                onMouseLeave={() => showAnswers && onHoverQuestion(null)}
                className={`group rounded-xl border transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'border-pink-500/80 bg-pink-50/20 shadow-xs'
                    : 'border-[#E4E4E7] bg-white hover:border-zinc-300'
                }`}
              >
                <div className="p-4 space-y-3">
                  {/* Top row: Question number + max 2 subtle meta badges */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-md tabular-nums transition-colors ${
                          isSelected
                            ? 'bg-pink-600 text-white'
                            : 'bg-zinc-100 text-zinc-800'
                        }`}
                      >
                        {q.id}
                      </span>

                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600">
                        {meta.shortLabel}
                      </span>

                      {q.wordLimit && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-pink-50 text-pink-700 border border-pink-200/70">
                          {q.wordLimit}
                        </span>
                      )}
                    </div>

                    {/* Action buttons: Xem dẫn chứng + Expand/Collapse */}
                    <div className="flex items-center gap-1">
                      {q.evidenceQuote && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRevealEvidence(q.id);
                          }}
                          title="Locate and highlight evidence in passage"
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition ${
                            isEvidenceActive
                              ? 'bg-pink-50 text-pink-700'
                              : 'text-zinc-500 hover:text-pink-700 hover:bg-zinc-100'
                          }`}
                        >
                          <Crosshair className="w-3 h-3" />
                          <span>Locate Evidence</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={(e) => toggleExpand(q.id, e)}
                        title={isExpanded ? 'Collapse explanation' : 'Expand explanation'}
                        className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Prompt (with inline underline input if completion) */}
                  <div className="text-[14.5px] font-medium text-zinc-900 leading-relaxed">
                    {renderPromptWithInput(q)}
                  </div>

                  {/* Options */}
                  {q.options && q.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {q.options.map((opt, idx) => {
                        const isCorrectOpt =
                          (showAnswers || isExpanded) &&
                          (opt === q.correctAnswer ||
                            opt.startsWith(`${q.correctAnswer}.`) ||
                            opt.startsWith(`${q.correctAnswer} `));
                        const isUserPicked = userAnswers[q.id] === opt;

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setUserAnswers((prev) => ({ ...prev, [q.id]: opt }));
                            }}
                            className={`text-left text-xs px-3 py-2 rounded-lg border transition ${
                              isCorrectOpt
                                ? 'bg-pink-50/80 border-pink-300 text-pink-900 font-semibold'
                                : isUserPicked
                                  ? 'bg-zinc-100 border-zinc-400 text-zinc-900 font-medium'
                                  : 'bg-zinc-50/50 border-[#E4E4E7] text-zinc-700 hover:bg-zinc-100/70'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Smooth Expand/Collapse for Answer, Explanation & Distractors */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        key="details"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pt-2.5 mt-1 border-t border-[#E4E4E7] space-y-2.5">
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

                          <div className="text-[13px] text-zinc-700 leading-relaxed space-y-1">
                            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                              Detailed Explanation
                            </div>
                            <p>{q.explanationVi}</p>
                          </div>

                          <div className="rounded-lg bg-zinc-50 border border-[#E4E4E7] p-3 text-[13px] text-zinc-700 leading-relaxed space-y-1">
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
          })
        )}
      </div>
    </section>
  );
};

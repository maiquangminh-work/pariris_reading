import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Menu, Search, Trash2, Upload, X } from 'lucide-react';
import {
  IELTS_QUESTION_TYPES,
  type QuestionType,
  type ReadingTest,
} from '../types/ielts';

const QuestionTypesShowcase = lazy(() =>
  import('./QuestionTypesShowcase').then((m) => ({ default: m.QuestionTypesShowcase }))
);

interface HomeViewProps {
  passages: ReadingTest[];
  canManageContent: boolean;
  onSelectPassage: (id: string, targetQuestionId?: string) => void;
  onPracticeQuestionType: (passageId: string, type: QuestionType) => void;
  onDeletePassage: (id: string) => void;
  onOpenImport: () => void;
}

type LibraryFilter = 'ALL' | 'BUILTIN' | 'CUSTOM' | 'UI_DEMO';

interface CambridgeBookMeta {
  book: number;
  linkedPassageId?: string;
  note: string;
}

const CAMBRIDGE_SERIES: CambridgeBookMeta[] = [
  { book: 19, linkedPassageId: 'vertical-farming-11-types', note: 'Passage 3' },
  { book: 18, linkedPassageId: 'sleep-memory-consolidation', note: 'Passage 2' },
  { book: 17, linkedPassageId: 'rewilding-scottish-highlands', note: 'Passage 1' },
  { book: 16, note: 'Import' },
  { book: 15, note: 'Import' },
];

interface AttemptData {
  answers: Record<string, string>;
  flagged: Record<string, boolean>;
}

function getAttemptData(passageId: string): AttemptData {
  try {
    const raw = localStorage.getItem(`pariris_attempt_${passageId}`);
    if (!raw) return { answers: {}, flagged: {} };
    const parsed = JSON.parse(raw) as Partial<AttemptData>;
    return {
      answers: parsed.answers || {},
      flagged: parsed.flagged || {},
    };
  } catch {
    return { answers: {}, flagged: {} };
  }
}

function getPassageAttemptSummary(passage: ReadingTest): {
  answered: number;
  flagged: number;
} {
  const data = getAttemptData(passage.id);
  const answered = Object.values(data.answers).filter(
    (v) => v && v.trim().length > 0
  ).length;
  const flagged = Object.values(data.flagged).filter(Boolean).length;
  return { answered, flagged };
}

export const HomeView: React.FC<HomeViewProps> = ({
  passages,
  canManageContent,
  onSelectPassage,
  onPracticeQuestionType,
  onDeletePassage,
  onOpenImport,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<LibraryFilter>('ALL');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const customCount = useMemo(
    () => passages.filter((p) => p.isCustom).length,
    [passages]
  );

  const fullTestPassages = useMemo(
    () =>
      passages
        .filter((p) => !p.isCustom && p.part)
        .sort((a, b) => (a.part || 99) - (b.part || 99)),
    [passages]
  );

  const totalQuestionsCount = useMemo(
    () => passages.reduce((sum, p) => sum + p.questions.length, 0),
    [passages]
  );

  const filteredPassages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return passages
      .filter((p) => {
        if (filter === 'BUILTIN' && p.isCustom) return false;
        if (filter === 'CUSTOM' && !p.isCustom) return false;
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          (p.topic || '').toLowerCase().includes(q) ||
          (p.bandLevel || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (a.part || 99) - (b.part || 99));
  }, [passages, filter, searchQuery]);

  const typeSummary = useMemo(() => {
    return IELTS_QUESTION_TYPES.map((type) => {
      let count = 0;
      let firstPassageId: string | null = null;
      for (const p of passages) {
        const matched = p.questions.filter((q) => q.type === type);
        if (matched.length > 0) {
          count += matched.length;
          if (!firstPassageId) firstPassageId = p.id;
        }
      }
      return { type, count, firstPassageId };
    });
  }, [passages]);

  const fullTestProgress = useMemo(() => {
    let answered = 0;
    let total = 0;
    for (const p of fullTestPassages) {
      total += p.questions.length;
      answered += getPassageAttemptSummary(p).answered;
    }
    return { answered, total };
  }, [fullTestPassages]);

  const headingTitle =
    filter === 'UI_DEMO'
      ? 'Question format reference'
      : filter === 'BUILTIN'
        ? 'Academic Reading test paper'
        : filter === 'CUSTOM'
          ? 'Imported reading papers'
          : 'Reading study desk';

  const navItems: { id: LibraryFilter; label: string; count: number | string }[] = [
    { id: 'ALL', label: 'All passages', count: passages.length },
    { id: 'BUILTIN', label: 'Full test paper', count: '40' },
    { id: 'CUSTOM', label: 'Imported files', count: customCount },
    { id: 'UI_DEMO', label: '11-Type UI Demo', count: '11' },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pane-scroll px-3 py-4 space-y-6">
        {/* Study desk */}
        <div className="space-y-0.5">
          <div className="px-2.5 pb-1.5 text-xs font-semibold text-zinc-400">
            Study desk
          </div>
          {navItems.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFilter(item.id);
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-[13px] transition-colors border-l-2 ${
                  active
                    ? 'bg-zinc-200/70 text-zinc-900 font-semibold border-pink-600'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 font-medium border-transparent'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`text-xs tabular-nums ${
                    active ? 'text-zinc-800' : 'text-zinc-400'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Cambridge IELTS volumes */}
        <div className="space-y-0.5">
          <div className="px-2.5 pb-1.5 text-xs font-semibold text-zinc-400">
            Cambridge volumes
          </div>
          {CAMBRIDGE_SERIES.map((cam) => {
            const isImportSlot = !cam.linkedPassageId;
            const isDisabled = isImportSlot && !canManageContent;
            return (
              <button
                key={cam.book}
                type="button"
                disabled={isDisabled}
                onClick={() => {
                  setMobileSidebarOpen(false);
                  if (cam.linkedPassageId) {
                    onSelectPassage(cam.linkedPassageId);
                  } else if (canManageContent) {
                    onOpenImport();
                  }
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded text-[13px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-45 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
              >
                <span className="font-medium">Cambridge {cam.book}</span>
                <span
                  className={`text-xs tabular-nums ${
                    cam.linkedPassageId ? 'text-pink-700 font-medium' : 'text-zinc-400'
                  }`}
                >
                  {cam.linkedPassageId ? cam.note : canManageContent ? 'Import' : 'Locked'}
                </span>
              </button>
            );
          })}
        </div>

        {/* By question format */}
        <div className="space-y-0.5">
          <div className="px-2.5 pb-1.5 text-xs font-semibold text-zinc-400">
            By question format
          </div>
          {typeSummary.map(({ type, count, firstPassageId }) => {
            const isAvailable = count > 0 && firstPassageId !== null;
            return (
              <button
                key={type}
                type="button"
                disabled={!isAvailable}
                onClick={() => {
                  setMobileSidebarOpen(false);
                  if (firstPassageId) onPracticeQuestionType(firstPassageId, type);
                }}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-[12.5px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-left"
              >
                <span className="truncate">{type}</span>
                <span className="text-xs text-zinc-400 tabular-nums shrink-0">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sidebar Bottom Action (Strictly for Instructors/Admins) */}
      {canManageContent && (
        <div className="px-3.5 py-3 border-t border-[#E4E4E7] bg-[#FAFAFA]">
          <button
            type="button"
            onClick={() => {
              setMobileSidebarOpen(false);
              onOpenImport();
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-white border border-[#D4D4D8] text-zinc-800 hover:border-pink-600 hover:text-pink-700 transition"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import files</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex-1 flex min-h-0 bg-[#F4F4F5] overflow-hidden relative">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 bg-[#FAFAFA] border-r border-[#E4E4E7]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-zinc-950/35 backdrop-blur-[1px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-50 w-64 max-w-[82vw] h-full bg-[#FAFAFA] border-r border-[#E4E4E7] flex flex-col shadow-xl">
            <div className="px-4 py-3 border-b border-[#E4E4E7] flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-600">Navigation</span>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1 rounded text-zinc-500 hover:bg-zinc-200/60"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{renderSidebarContent()}</div>
          </aside>
        </div>
      )}

      {/* Main Study Surface */}
      <div className="flex-1 min-w-0 flex flex-col overflow-y-auto pane-scroll bg-white">
        <div className="w-full max-w-5xl mx-auto px-5 sm:px-9 py-7 sm:py-9 space-y-8 flex-1">
          {/* Desk Heading */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(true)}
                  className="lg:hidden p-1.5 -ml-1.5 rounded text-zinc-600 hover:bg-zinc-100"
                  aria-label="Open navigation"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <h1 className="font-passage text-[28px] sm:text-[32px] font-medium text-zinc-900 tracking-tight leading-tight">
                  {headingTitle}
                </h1>
              </div>
              <p className="text-[13px] text-zinc-500 tabular-nums">
                {filter === 'UI_DEMO'
                  ? 'Interactive preview of all 11 IELTS Academic question controls'
                  : `${filteredPassages.length} ${
                      filteredPassages.length === 1 ? 'passage' : 'passages'
                    }, ${totalQuestionsCount} questions in current desk`}
              </p>
            </div>

            {filter !== 'UI_DEMO' && (
              <div className="flex items-center gap-2 shrink-0">
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by title or topic"
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded border border-[#D4D4D8] bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-pink-600 transition"
                  />
                </div>

                {fullTestPassages[0] && (
                  <button
                    type="button"
                    onClick={() => onSelectPassage(fullTestPassages[0].id)}
                    className="px-3.5 py-1.5 rounded text-xs font-semibold bg-pink-600 text-white hover:bg-pink-700 transition whitespace-nowrap"
                  >
                    Begin Passage 1
                  </button>
                )}
              </div>
            )}
          </div>

          {filter === 'UI_DEMO' ? (
            <Suspense
              fallback={
                <div className="py-12 text-center text-xs text-zinc-400">
                  Loading question controls...
                </div>
              }
            >
              <QuestionTypesShowcase
                onOpenPart3={() => {
                  const p3 = passages.find((p) => p.part === 3) || passages[0];
                  if (p3) onSelectPassage(p3.id);
                }}
              />
            </Suspense>
          ) : (
            <>
              {/* Signature Centerpiece: Interactive 40-Question Candidate Answer Sheet */}
              {filter !== 'CUSTOM' && fullTestPassages.length > 0 && (
                <section
                  aria-label="Candidate answer sheet"
                  className="rounded-md bg-[#FCFBF7] border border-[#D4D4D8] overflow-hidden"
                >
                  <div className="px-4 sm:px-5 py-3 border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-baseline gap-3">
                      <h2 className="font-passage text-[17px] font-semibold text-zinc-900">
                        Candidate Answer Sheet
                      </h2>
                      <span className="text-xs text-zinc-500">
                        Select any question box (1–40) to open that passage directly at the item
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-zinc-600 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-zinc-900 inline-block" />
                        Answered ({fullTestProgress.answered}/{fullTestProgress.total})
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-white border border-[#D4D4D8] inline-block" />
                        Unanswered
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E4E4E7]">
                    {fullTestPassages.map((p) => {
                      const attempt = getAttemptData(p.id);
                      const answeredInPart = p.questions.filter(
                        (q) => attempt.answers[q.id]?.trim()
                      ).length;

                      return (
                        <div key={p.id} className="p-4 sm:px-5 space-y-3">
                          <div className="flex items-baseline justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectPassage(p.id)}
                              className="text-left group"
                            >
                              <div className="text-xs font-semibold text-zinc-900 group-hover:text-pink-700 transition-colors">
                                Passage {p.part}
                              </div>
                              <div className="font-passage text-sm text-zinc-600 truncate max-w-[230px]">
                                {p.title}
                              </div>
                            </button>
                            <span className="text-xs text-zinc-400 tabular-nums shrink-0">
                              {answeredInPart}/{p.questions.length}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {p.questions.map((q) => {
                              const isDone = Boolean(attempt.answers[q.id]?.trim());
                              const isFlag = Boolean(attempt.flagged[q.id]);
                              return (
                                <button
                                  key={q.id}
                                  type="button"
                                  onClick={() => onSelectPassage(p.id, q.id)}
                                  title={`Passage ${p.part}, Question ${q.number} (${q.type})`}
                                  className={`relative w-7 h-7 rounded-[4px] text-[11px] font-semibold tabular-nums border transition-colors ${
                                    isDone
                                      ? 'bg-zinc-900 border-zinc-900 text-white hover:bg-pink-700 hover:border-pink-700'
                                      : 'bg-white border-[#D4D4D8] text-zinc-700 hover:border-pink-600 hover:text-pink-700 hover:bg-pink-50/40'
                                  }`}
                                >
                                  {q.number}
                                  {isFlag && (
                                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 ring-1 ring-[#FCFBF7]" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Clean Exam Index Table */}
              <section aria-label="Reading passages" className="space-y-2">
                <div className="border-t border-b border-[#E4E4E7]">
                  <div className="hidden md:grid md:grid-cols-12 gap-4 px-3 py-2.5 bg-[#FAFAFA] border-b border-[#E4E4E7] text-xs font-semibold text-zinc-500">
                    <div className="col-span-1">Section</div>
                    <div className="col-span-6">Passage title &amp; subject</div>
                    <div className="col-span-2">Questions</div>
                    <div className="col-span-2">Completion</div>
                    <div className="col-span-1 text-right">Band</div>
                  </div>

                  {filteredPassages.length === 0 ? (
                    <div className="py-14 px-6 text-center space-y-1.5">
                      <p className="text-sm font-medium text-zinc-800">
                        {filter === 'CUSTOM'
                          ? 'No imported reading papers yet'
                          : 'No passages match that search'}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {filter === 'CUSTOM'
                          ? canManageContent
                            ? 'Select Import files in the left panel to add PDF, Word, Excel, CSV, Markdown, or JSON tests.'
                            : 'No additional reading papers have been uploaded by instructors yet.'
                          : 'Clear the search box or switch to All passages.'}
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E4E4E7]">
                      {filteredPassages.map((passage) => {
                        const firstNum = passage.questions[0]?.number ?? 1;
                        const lastNum =
                          passage.questions[passage.questions.length - 1]?.number ??
                          passage.questions.length;
                        const qRange =
                          passage.questions.length > 0
                            ? `${firstNum}–${lastNum}`
                            : 'None';
                        const { answered, flagged } = getPassageAttemptSummary(passage);
                        const pct =
                          passage.questions.length > 0
                            ? Math.round((answered / passage.questions.length) * 100)
                            : 0;

                        return (
                          <div
                            key={passage.id}
                            onClick={() => onSelectPassage(passage.id)}
                            className="group grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-4 px-3 py-4 items-center border-l-2 border-transparent hover:border-pink-600 hover:bg-[#FCFBF7] cursor-pointer transition-colors"
                          >
                            <div className="col-span-1">
                              {passage.part ? (
                                <span className="text-xs font-semibold text-zinc-900 whitespace-nowrap">
                                  Passage {passage.part}
                                </span>
                              ) : (
                                <span className="text-xs font-medium text-pink-700 whitespace-nowrap">
                                  Imported
                                </span>
                              )}
                            </div>

                            <div className="col-span-6 min-w-0">
                              <h2 className="font-passage text-[18px] font-medium text-zinc-900 group-hover:text-pink-700 transition-colors leading-snug">
                                {passage.title}
                              </h2>
                              <div className="text-xs text-zinc-500 mt-0.5 truncate">
                                {passage.topic || 'Academic'}, {passage.paragraphs.length}{' '}
                                paragraphs
                              </div>
                            </div>

                            <div className="col-span-2 text-xs font-medium text-zinc-700 tabular-nums">
                              Questions {qRange}
                            </div>

                            <div className="col-span-2 text-xs tabular-nums space-y-1.5">
                              {answered > 0 ? (
                                <>
                                  <div className="text-pink-700 font-medium">
                                    {answered} of {passage.questions.length} answered
                                    {flagged > 0 ? ` (${flagged} flagged)` : ''}
                                  </div>
                                  <div className="w-24 h-1 rounded-full bg-zinc-200 overflow-hidden">
                                    <div
                                      style={{ width: `${pct}%` }}
                                      className="h-full bg-pink-600 rounded-full transition-all duration-300"
                                    />
                                  </div>
                                </>
                              ) : (
                                <span className="text-zinc-400">Unstarted</span>
                              )}
                            </div>

                            <div className="col-span-1 flex items-center justify-end gap-2">
                              {canManageContent && passage.isCustom && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeletePassage(passage.id);
                                  }}
                                  title="Delete imported passage"
                                  className="p-1 rounded text-zinc-400 hover:text-red-600 hover:bg-zinc-100 transition"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <span className="text-xs text-zinc-600 font-medium tabular-nums">
                                {passage.bandLevel
                                  ? passage.bandLevel.replace('Band ', '').replace(' - ', '–')
                                  : '—'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Quiet Colophon Footer */}
        <footer className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 sm:px-9 py-4 mt-auto">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
            <span>Pariris IELTS Reading</span>
            <span>Mai Quang Minh &amp; Lê Ngọc Anh</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

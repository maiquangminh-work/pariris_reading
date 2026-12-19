import React, { Suspense, lazy, useMemo, useState } from 'react';
import { Menu, Search, Trash2, Upload, X } from 'lucide-react';
import {
  IELTS_QUESTION_TYPES,
  type QuestionType,
  type ReadingTest,
} from '../types/ielts';
import { ParirisLogo } from './ParirisLogo';

const QuestionTypesShowcase = lazy(() =>
  import('./QuestionTypesShowcase').then((m) => ({ default: m.QuestionTypesShowcase }))
);

interface HomeViewProps {
  passages: ReadingTest[];
  onSelectPassage: (id: string) => void;
  onPracticeQuestionType: (passageId: string, type: QuestionType) => void;
  onDeletePassage: (id: string) => void;
  onOpenImport: () => void;
}

type LibraryFilter = 'ALL' | 'BUILTIN' | 'CUSTOM' | 'UI_DEMO';

interface CambridgeBookMeta {
  book: number;
  linkedPassageId?: string;
  meta: string;
}

const CAMBRIDGE_SERIES: CambridgeBookMeta[] = [
  { book: 19, linkedPassageId: 'vertical-farming-11-types', meta: 'Part 3' },
  { book: 18, linkedPassageId: 'sleep-memory-consolidation', meta: 'Part 2' },
  { book: 17, linkedPassageId: 'rewilding-scottish-highlands', meta: 'Part 1' },
  { book: 16, meta: 'Import' },
  { book: 15, meta: 'Import' },
];

function getPassageAttemptSummary(passage: ReadingTest): {
  answered: number;
  flagged: number;
} {
  try {
    const raw = localStorage.getItem(`pariris_attempt_${passage.id}`);
    if (!raw) return { answered: 0, flagged: 0 };
    const parsed = JSON.parse(raw) as {
      answers?: Record<string, string>;
      flagged?: Record<string, boolean>;
    };
    const answered = Object.values(parsed.answers || {}).filter(
      (v) => v && v.trim().length > 0
    ).length;
    const flagged = Object.values(parsed.flagged || {}).filter(Boolean).length;
    return { answered, flagged };
  } catch {
    return { answered: 0, flagged: 0 };
  }
}

export const HomeView: React.FC<HomeViewProps> = ({
  passages,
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

  const inProgressItem = useMemo(() => {
    for (const p of passages) {
      const summary = getPassageAttemptSummary(p);
      if (summary.answered > 0) {
        return { passage: p, ...summary };
      }
    }
    return null;
  }, [passages]);

  const headingTitle =
    filter === 'UI_DEMO'
      ? '11 Question Types — Interactive UI Demo'
      : filter === 'BUILTIN'
        ? 'Full Test (Parts 1–3)'
        : filter === 'CUSTOM'
          ? 'Imported Documents'
          : 'Reading Library';

  const navItems: { id: LibraryFilter; label: string; count: number | string }[] = [
    { id: 'ALL', label: 'All Passages', count: passages.length },
    { id: 'BUILTIN', label: 'Full Test (40 Qs)', count: passages.length - customCount },
    { id: 'CUSTOM', label: 'Imported', count: customCount },
    { id: 'UI_DEMO', label: '11-Type UI Demo', count: '11' },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pane-scroll px-3 py-4 space-y-6">
        {/* Library */}
        <div className="space-y-1">
          <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
            Library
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
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[13px] transition-colors border-l-2 ${
                  active
                    ? 'bg-zinc-200/75 text-zinc-900 font-semibold border-pink-600'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 font-medium border-transparent'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    active ? 'text-zinc-700' : 'text-zinc-400'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Cambridge IELTS Series */}
        <div className="space-y-1">
          <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
            Cambridge Series
          </div>
          {CAMBRIDGE_SERIES.map((cam) => (
            <button
              key={cam.book}
              type="button"
              onClick={() => {
                setMobileSidebarOpen(false);
                if (cam.linkedPassageId) {
                  onSelectPassage(cam.linkedPassageId);
                } else {
                  onOpenImport();
                }
              }}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[13px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
            >
              <span className="font-medium">Cambridge {cam.book}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  cam.linkedPassageId ? 'text-pink-700 font-medium' : 'text-zinc-400'
                }`}
              >
                {cam.meta}
              </span>
            </button>
          ))}
        </div>

        {/* Question Types */}
        <div className="space-y-1">
          <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
            Question Types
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
                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-[12.5px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-left"
              >
                <span className="truncate">{type}</span>
                <span className="text-[11px] text-zinc-400 tabular-nums shrink-0">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sidebar Bottom Footer */}
      <div className="px-3.5 py-3 border-t border-[#E4E4E7] space-y-2.5 bg-[#FAFAFA]">
        <button
          type="button"
          onClick={() => {
            setMobileSidebarOpen(false);
            onOpenImport();
          }}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white border border-[#E4E4E7] text-zinc-700 hover:border-pink-400 hover:text-pink-700 transition"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Import Document</span>
        </button>

        <div className="flex items-center gap-2 pt-0.5">
          <ParirisLogo className="w-4 h-4 shrink-0" />
          <div className="text-[11px] text-zinc-500 leading-tight truncate">
            <span className="font-medium text-zinc-700">Mai Quang Minh</span>
            <span className="mx-1 text-zinc-300">×</span>
            <span className="font-medium text-zinc-700">Lê Ngọc Anh</span>
          </div>
        </div>
      </div>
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
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Menu
              </span>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1 rounded text-zinc-500 hover:bg-zinc-200/60"
                aria-label="Close sidebar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{renderSidebarContent()}</div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col overflow-y-auto pane-scroll bg-white">
        <div className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-6 sm:py-8 space-y-6 flex-1">
          {/* Compact Workspace Top Bar (No Giant AI Hero) */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(true)}
                  className="lg:hidden p-1.5 -ml-1.5 rounded-md text-zinc-600 hover:bg-zinc-100"
                  aria-label="Open sidebar"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <h1 className="font-passage text-2xl sm:text-[28px] font-semibold text-zinc-900 tracking-tight leading-none">
                  {headingTitle}
                </h1>
              </div>
              <p className="text-xs text-zinc-500 tabular-nums">
                {filter === 'UI_DEMO'
                  ? 'Hands-on preview of all 11 CD-IELTS question widgets (Single & Multi-select, Matching, Completion)'
                  : `${filteredPassages.length} ${
                      filteredPassages.length === 1 ? 'passage' : 'passages'
                    }${
                      filter !== 'CUSTOM' ? ` · ${totalQuestionsCount} questions total` : ''
                    } · Academic Reading`}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="relative w-full sm:w-60">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search passages..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-[#E4E4E7] bg-zinc-50/70 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:border-pink-600 transition"
                />
              </div>

              {passages.find((p) => p.part === 1) && (
                <button
                  type="button"
                  onClick={() => {
                    const p1 = passages.find((p) => p.part === 1);
                    if (p1) onSelectPassage(p1.id);
                  }}
                  className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 transition whitespace-nowrap"
                >
                  Start Part 1
                </button>
              )}
            </div>
          </div>

          {filter === 'UI_DEMO' ? (
            <Suspense fallback={<div className="py-12 text-center text-xs text-zinc-400">Loading interactive UI showcase...</div>}>
              <QuestionTypesShowcase
                onOpenPart3={() => {
                  const p3 = passages.find((p) => p.part === 3) || passages[0];
                  if (p3) onSelectPassage(p3.id);
                }}
              />
            </Suspense>
          ) : (
            <>
          {/* Quiet Resume Strip if Learner Has Progress */}
          {inProgressItem && (
            <div className="flex items-center justify-between gap-4 px-4 py-2.5 rounded-lg bg-[#FCFBF7] border border-[#E4E4E7] text-xs">
              <div className="min-w-0 truncate text-zinc-700">
                <span className="font-semibold text-zinc-900">In progress:</span>{' '}
                {inProgressItem.passage.part
                  ? `Part ${inProgressItem.passage.part} — `
                  : ''}
                {inProgressItem.passage.title}{' '}
                <span className="text-zinc-400 tabular-nums">
                  ({inProgressItem.answered}/{inProgressItem.passage.questions.length} answered
                  {inProgressItem.flagged > 0 ? `, ${inProgressItem.flagged} flagged` : ''})
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectPassage(inProgressItem.passage.id)}
                className="font-semibold text-pink-700 hover:text-pink-800 shrink-0 transition"
              >
                Continue →
              </button>
            </div>
          )}

          {/* Crisp Full-Width Editorial Index Table */}
          <div className="border-t border-b border-[#E4E4E7]">
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-3 py-2 bg-[#FAFAFA] border-b border-[#E4E4E7] text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              <div className="col-span-1">Part</div>
              <div className="col-span-5">Passage</div>
              <div className="col-span-2">Range</div>
              <div className="col-span-2">Progress</div>
              <div className="col-span-2 text-right">Band</div>
            </div>

            {filteredPassages.length === 0 ? (
              <div className="py-16 px-6 text-center space-y-1.5">
                <p className="text-sm font-medium text-zinc-700">
                  {filter === 'CUSTOM'
                    ? 'No imported passages yet'
                    : 'No passages match your filter'}
                </p>
                <p className="text-xs text-zinc-400">
                  {filter === 'CUSTOM'
                    ? 'Use Import Document in the sidebar to add PDF, Word, Excel, CSV, Markdown, or JSON files.'
                    : 'Try clearing the search query or selecting All Passages.'}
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
                      ? `Q${firstNum}–${lastNum}`
                      : '—';
                  const { answered, flagged } = getPassageAttemptSummary(passage);
                  const pct =
                    passage.questions.length > 0
                      ? Math.round((answered / passage.questions.length) * 100)
                      : 0;

                  return (
                    <div
                      key={passage.id}
                      onClick={() => onSelectPassage(passage.id)}
                      className="group grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-4 px-3 py-4 items-center border-l-2 border-transparent hover:border-pink-600 hover:bg-[#FCFBF7] cursor-pointer transition-all"
                    >
                      <div className="col-span-1">
                        {passage.part ? (
                          <span className="text-xs font-bold text-zinc-900 tabular-nums">
                            0{passage.part}
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-pink-700">
                            File
                          </span>
                        )}
                      </div>

                      <div className="col-span-5 min-w-0">
                        <h2 className="font-passage text-[18px] font-semibold text-zinc-900 group-hover:text-pink-700 transition-colors truncate leading-snug">
                          {passage.title}
                        </h2>
                        <div className="text-xs text-zinc-500 mt-0.5 truncate">
                          {passage.topic || 'Academic Reading'}
                          <span className="mx-1.5 text-zinc-300">·</span>
                          {passage.paragraphs.length} paragraphs
                          <span className="mx-1.5 text-zinc-300">·</span>
                          {passage.questions.length} questions
                        </div>
                      </div>

                      <div className="col-span-2 text-xs font-medium text-zinc-700 tabular-nums">
                        {qRange}
                      </div>

                      <div className="col-span-2 text-xs tabular-nums space-y-1.5">
                        {answered > 0 ? (
                          <>
                            <div className="text-pink-700 font-medium">
                              {answered}/{passage.questions.length} done
                              {flagged > 0 ? ` · ${flagged}★` : ''}
                            </div>
                            <div className="w-24 h-1 rounded-full bg-zinc-200 overflow-hidden">
                              <div
                                style={{ width: `${pct}%` }}
                                className="h-full bg-pink-600 rounded-full transition-all duration-300"
                              />
                            </div>
                          </>
                        ) : (
                          <span className="text-zinc-400">Not started</span>
                        )}
                      </div>

                      <div className="col-span-2 flex items-center justify-end gap-2">
                        {passage.isCustom && (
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
                        <span className="text-xs text-zinc-500 font-medium tabular-nums">
                          {passage.bandLevel ? passage.bandLevel.replace('Band ', '') : '—'}
                        </span>
                        <span className="text-xs text-zinc-300 group-hover:text-pink-600 group-hover:translate-x-0.5 transition-all">
                          →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Subtle Editorial Note */}
          <p className="text-[11px] text-zinc-400">
            Select any passage row to open the split-screen reading workspace. Evidence highlights and answer keys are unlocked by authorized instructors.
          </p>
            </>
          )}
        </div>

        {/* Clean Minimalist Footer */}
        <footer className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 sm:px-8 py-4 mt-auto">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-500">
            <span>Pariris IELTS Reading</span>
            <span>
              Mai Quang Minh <span className="text-zinc-300 mx-1">×</span> Lê Ngọc Anh
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};

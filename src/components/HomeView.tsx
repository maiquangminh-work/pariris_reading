import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Trash2, Upload } from 'lucide-react';
import {
  IELTS_QUESTION_TYPES,
  type QuestionType,
  type ReadingTest,
} from '../types/ielts';
import { ParirisLogo } from './ParirisLogo';

interface HomeViewProps {
  passages: ReadingTest[];
  onSelectPassage: (id: string) => void;
  onPracticeQuestionType: (passageId: string, type: QuestionType) => void;
  onDeletePassage: (id: string) => void;
  onOpenImport: () => void;
}

type LibraryFilter = 'ALL' | 'BUILTIN' | 'CUSTOM';

interface CambridgeBookMeta {
  book: number;
  year: string;
  focus: string;
  linkedPassageId?: string;
  testLabel: string;
}

const CAMBRIDGE_SERIES: CambridgeBookMeta[] = [
  {
    book: 19,
    year: '2024',
    focus: 'Environment, Tech & Urban',
    linkedPassageId: 'vertical-farming-11-types',
    testLabel: 'Part 3 • Q27–40',
  },
  {
    book: 18,
    year: '2023',
    focus: 'Neuroscience & Cognition',
    linkedPassageId: 'sleep-memory-consolidation',
    testLabel: 'Part 2 • Q14–26',
  },
  {
    book: 17,
    year: '2022',
    focus: 'Ecology & Conservation',
    linkedPassageId: 'rewilding-scottish-highlands',
    testLabel: 'Part 1 • Q1–13',
  },
  {
    book: 16,
    year: '2021',
    focus: '4 Full Tests • 12 Passages',
    testLabel: 'Import PDF / Word / JSON',
  },
  {
    book: 15,
    year: '2020',
    focus: '4 Full Tests • 12 Passages',
    testLabel: 'Import PDF / Word / JSON',
  },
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

  const filterTabs: { id: LibraryFilter; label: string; count: number }[] = [
    { id: 'ALL', label: 'All Passages', count: passages.length },
    { id: 'BUILTIN', label: 'Full Test (40 Qs)', count: passages.length - customCount },
    { id: 'CUSTOM', label: 'Imported', count: customCount },
  ];

  return (
    <div className="flex-1 overflow-y-auto pane-scroll bg-[#F4F4F5] flex flex-col">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-12 flex-1">
        {/* Editorial Masthead */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-7 border-b border-[#E4E4E7]">
          <div className="space-y-2 max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              IELTS Academic Reading • {totalQuestionsCount} Questions
            </div>
            <h1 className="font-passage text-3xl sm:text-4xl font-semibold text-zinc-900 tracking-tight leading-tight">
              Reading Passages & Full Test Index
            </h1>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Complete 3-part Academic Reading practice (Questions 1–40) with grouped exam instructions, evidence highlighting, and distractor analysis.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {passages.find((p) => p.part === 1) && (
              <button
                type="button"
                onClick={() => {
                  const p1 = passages.find((p) => p.part === 1);
                  if (p1) onSelectPassage(p1.id);
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-zinc-900 text-white hover:bg-zinc-800 transition"
              >
                Start Part 1 →
              </button>
            )}
            <button
              onClick={onOpenImport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-[#E4E4E7] text-zinc-800 hover:border-pink-400 hover:text-pink-700 transition"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import</span>
            </button>
          </div>
        </div>

        {/* Section 1: Editorial Index Table */}
        <section id="section-passages" className="space-y-4 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-[#E4E4E7] w-fit">
              {filterTabs.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`relative px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      active ? 'text-white' : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="homeFilterTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-zinc-900"
                      />
                    )}
                    <span className="relative z-10">
                      {tab.label} <span className="opacity-70 ml-1">{tab.count}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by title, topic, or band..."
                className="w-full pl-8 pr-3 py-1.5 text-xs sm:text-sm rounded-lg border border-[#E4E4E7] bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-pink-600 transition"
              />
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#E4E4E7] overflow-hidden">
            {/* Table Header (Desktop) */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              <div className="col-span-1">Part</div>
              <div className="col-span-5">Passage & Topic</div>
              <div className="col-span-2">Questions</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2 text-right">Action</div>
            </div>

            {filteredPassages.length === 0 ? (
              <div className="py-12 px-6 text-center space-y-2">
                <p className="text-sm font-medium text-zinc-700">
                  {filter === 'CUSTOM'
                    ? 'No imported passages yet'
                    : 'No matching passages found'}
                </p>
                <p className="text-xs text-zinc-400">
                  {filter === 'CUSTOM'
                    ? 'Use Import to upload JSON, Excel, CSV, Word, PDF, or Markdown files.'
                    : 'Clear your search query or switch to All Passages.'}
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
                      ? `Q${firstNum}–${lastNum} (${passage.questions.length})`
                      : '0 Qs';
                  const { answered, flagged } = getPassageAttemptSummary(passage);

                  return (
                    <div
                      key={passage.id}
                      onClick={() => onSelectPassage(passage.id)}
                      className="group grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-5 py-4 items-center hover:bg-[#FCFBF7] cursor-pointer transition-colors"
                    >
                      {/* Part */}
                      <div className="col-span-1 flex items-center gap-2">
                        {passage.part ? (
                          <span className="text-xs font-bold text-zinc-900 tabular-nums">
                            Part {passage.part}
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-pink-700">
                            Imported
                          </span>
                        )}
                      </div>

                      {/* Title & Topic */}
                      <div className="col-span-5 min-w-0">
                        <h2 className="font-passage text-lg font-semibold text-zinc-900 group-hover:text-pink-700 transition-colors truncate">
                          {passage.title}
                        </h2>
                        <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5">
                          <span>{passage.topic || 'Academic'}</span>
                          {passage.bandLevel && (
                            <>
                              <span className="text-zinc-300">•</span>
                              <span className="text-pink-700 font-medium">
                                {passage.bandLevel}
                              </span>
                            </>
                          )}
                          <span className="text-zinc-300">•</span>
                          <span>{passage.paragraphs.length} paragraphs</span>
                        </div>
                      </div>

                      {/* Questions */}
                      <div className="col-span-2 text-xs font-medium text-zinc-700 tabular-nums">
                        {qRange}
                      </div>

                      {/* Status */}
                      <div className="col-span-2 text-xs tabular-nums">
                        {answered > 0 ? (
                          <span className="text-pink-700 font-medium">
                            {answered}/{passage.questions.length} answered
                            {flagged > 0 ? ` • ${flagged} flagged` : ''}
                          </span>
                        ) : (
                          <span className="text-zinc-400">Not started</span>
                        )}
                      </div>

                      {/* Action */}
                      <div className="col-span-2 flex items-center justify-end gap-2">
                        {passage.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeletePassage(passage.id);
                            }}
                            title="Delete imported passage"
                            className="p-1.5 rounded text-zinc-400 hover:text-red-600 hover:bg-zinc-100 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <span className="text-xs font-semibold text-zinc-700 group-hover:text-pink-700 transition-colors">
                          Open →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Section 2: Practice by 11 Question Types */}
        <section id="section-types" className="space-y-3.5 scroll-mt-20">
          <div className="flex items-baseline justify-between gap-3 border-b border-[#E4E4E7] pb-2">
            <h2 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
              Practice by Question Type
            </h2>
            <span className="text-xs text-zinc-500 hidden sm:inline">
              Select a type to jump directly to targeted questions
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {typeSummary.map(({ type, count, firstPassageId }) => {
              const isAvailable = count > 0 && firstPassageId !== null;

              return (
                <button
                  key={type}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() =>
                    firstPassageId && onPracticeQuestionType(firstPassageId, type)
                  }
                  className="group text-left px-3.5 py-2.5 rounded-lg bg-white border border-[#E4E4E7] hover:border-pink-400 disabled:opacity-45 disabled:cursor-not-allowed transition flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-medium text-zinc-800 group-hover:text-pink-700 truncate">
                    {type}
                  </span>
                  <span className="text-[11px] font-semibold text-zinc-400 group-hover:text-pink-600 tabular-nums shrink-0">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Cambridge IELTS Reading Series */}
        <section id="section-cambridge" className="space-y-3.5 scroll-mt-20">
          <div className="flex items-baseline justify-between gap-3 border-b border-[#E4E4E7] pb-2">
            <h2 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
              Cambridge IELTS Series
            </h2>
            <span className="text-xs text-zinc-500 hidden sm:inline">
              Official Academic volume index
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {CAMBRIDGE_SERIES.map((cam) => {
              const hasSample = Boolean(cam.linkedPassageId);

              return (
                <div
                  key={cam.book}
                  onClick={() =>
                    cam.linkedPassageId
                      ? onSelectPassage(cam.linkedPassageId)
                      : onOpenImport()
                  }
                  className="group rounded-lg bg-[#FCFBF7] border border-[#E4E4E7] hover:border-pink-400 p-3.5 flex flex-col justify-between gap-3 cursor-pointer transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-pink-700">Cam {cam.book}</span>
                      <span className="text-zinc-400 tabular-nums">{cam.year}</span>
                    </div>
                    <h3 className="font-passage text-base font-semibold text-zinc-900 group-hover:text-pink-700 transition-colors">
                      Cambridge {cam.book}
                    </h3>
                    <p className="text-[11px] text-zinc-500 leading-snug">
                      {cam.focus}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#E4E4E7] flex items-center justify-between text-[11px] font-medium">
                    <span className="text-zinc-500 truncate">{cam.testLabel}</span>
                    <span className="text-pink-600 shrink-0 ml-1">
                      {hasSample ? 'Open →' : 'Import +'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Editorial Footer */}
      <footer className="mt-10 border-t border-[#E4E4E7] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <ParirisLogo className="w-5 h-5" />
            <span className="font-semibold text-zinc-800">Pariris IELTS Reading</span>
            <span className="text-zinc-300">•</span>
            <span>Academic Reading Practice</span>
          </div>
          <div className="font-medium text-zinc-600">
            Crafted by{' '}
            <span className="font-semibold text-pink-700">
              Mai Quang Minh x Lê Ngọc Anh
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

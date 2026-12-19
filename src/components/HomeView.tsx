import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookCopy,
  BookOpenText,
  FileText,
  Layers,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  IELTS_QUESTION_TYPES,
  QUESTION_TYPE_META,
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
    focus: 'Academic • Environment, Tech & Urban',
    linkedPassageId: 'vertical-farming-11-types',
    testLabel: 'Test 1 • Full 11-Type Practice',
  },
  {
    book: 18,
    year: '2023',
    focus: 'Academic • Neuroscience & Cognition',
    linkedPassageId: 'sleep-memory-consolidation',
    testLabel: 'Test 2 • Sleep & Memory',
  },
  {
    book: 17,
    year: '2022',
    focus: 'Academic • Ecology & Conservation',
    linkedPassageId: 'rewilding-scottish-highlands',
    testLabel: 'Test 3 • Scottish Highlands',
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

  // Aggregate question counts and first matching passage per IELTS question type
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
    { id: 'BUILTIN', label: 'Sample Library', count: passages.length - customCount },
    { id: 'CUSTOM', label: 'Imported', count: customCount },
  ];

  return (
    <div className="flex-1 overflow-y-auto pane-scroll bg-[#F4F4F5] flex flex-col">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-12 flex-1">
        {/* Editorial Masthead */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E4E4E7]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              <span className="w-2 h-2 rounded-full bg-pink-600" />
              <span>Academic Reading • Parts 1 – 3</span>
            </div>
            <h1 className="font-passage text-3xl sm:text-4xl font-semibold text-zinc-900 tracking-tight leading-tight">
              IELTS Reading Practice & Evidence Analysis
            </h1>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Practice Part 1, Part 2, and Part 3 passages with inline evidence highlighting, distractor breakdowns, and Cambridge-style timing.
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
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-zinc-900 text-white hover:bg-zinc-800 transition"
              >
                <span>Start Part 1</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onOpenImport}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-white border border-[#E4E4E7] text-zinc-800 hover:border-pink-400 hover:text-pink-700 transition"
            >
              <Upload className="w-4 h-4" />
              <span>Import Test</span>
            </button>
          </div>
        </div>

        {/* Section 1: Passage Library (Part 1, 2, 3) */}
        <section id="section-passages" className="space-y-5 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#E4E4E7] w-fit">
              {filterTabs.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      active ? 'text-white' : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="homeFilterTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-zinc-900"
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
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, topic, or band..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-[#E4E4E7] bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-pink-600 transition"
              />
            </div>
          </div>

          {filteredPassages.length === 0 ? (
            <div className="rounded-2xl bg-white border border-dashed border-[#E4E4E7] py-14 px-6 text-center space-y-3">
              <FileText className="w-9 h-9 text-zinc-300 mx-auto" />
              <p className="text-sm font-medium text-zinc-700">
                {filter === 'CUSTOM'
                  ? 'No imported passages yet'
                  : 'No matching passages found'}
              </p>
              <p className="text-xs text-zinc-400">
                {filter === 'CUSTOM'
                  ? 'Click "Import Document" to upload JSON, Excel, CSV, Word, PDF, or Markdown files.'
                  : 'Try clearing your search query or switching to All Passages.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPassages.map((passage, idx) => {
                const uniqueTypes = Array.from(
                  new Set(passage.questions.map((q) => q.type))
                );
                const previewTypes = uniqueTypes.slice(0, 3);
                const extraTypesCount = uniqueTypes.length - previewTypes.length;
                const excerpt = passage.paragraphs[0]?.text || '';

                return (
                  <motion.article
                    key={passage.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.05, 0.3) }}
                    onClick={() => onSelectPassage(passage.id)}
                    className="group relative flex flex-col justify-between rounded-2xl bg-white border border-[#E4E4E7] hover:border-pink-400 hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden"
                  >
                    <div className="p-5 sm:p-6 space-y-3.5 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-500 truncate">
                          {passage.part ? (
                            <span className="px-2 py-0.5 rounded bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-wider shrink-0">
                              Part {passage.part}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200 text-[10px] font-semibold uppercase tracking-wider shrink-0">
                              Imported
                            </span>
                          )}
                          <span className="truncate">{passage.topic || 'Academic'}</span>
                          {passage.bandLevel && (
                            <>
                              <span className="text-zinc-300">•</span>
                              <span className="text-pink-700 font-semibold shrink-0">
                                {passage.bandLevel}
                              </span>
                            </>
                          )}
                        </div>

                        {passage.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeletePassage(passage.id);
                            }}
                            title="Delete imported passage"
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-zinc-100 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <h2 className="font-passage text-xl font-semibold text-zinc-900 group-hover:text-pink-700 transition-colors leading-snug">
                        {passage.title}
                      </h2>

                      <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">
                        {excerpt}
                      </p>

                      {previewTypes.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {previewTypes.map((t) => (
                            <span
                              key={t}
                              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600"
                            >
                              {QUESTION_TYPE_META[t].shortLabel}
                            </span>
                          ))}
                          {extraTypesCount > 0 && (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-pink-50 text-pink-700">
                              +{extraTypesCount} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="px-5 sm:px-6 py-3.5 bg-[#FCFBF7] border-t border-[#E4E4E7] flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3 text-zinc-500 font-medium">
                        <span className="inline-flex items-center gap-1">
                          <BookOpenText className="w-3.5 h-3.5 text-zinc-400" />
                          {passage.paragraphs.length} paragraphs
                        </span>
                        <span>•</span>
                        <span>{passage.questions.length} questions</span>
                      </div>

                      <span className="inline-flex items-center gap-1 font-semibold text-pink-600 group-hover:translate-x-0.5 transition-transform">
                        Open
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 2: Practice by 11 Question Types */}
        <section id="section-types" className="space-y-4 scroll-mt-20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-pink-600" />
              <h2 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider">
                Practice by 11 IELTS Question Types
              </h2>
            </div>
            <span className="text-xs text-zinc-500 hidden sm:inline">
              Click a type to jump straight to targeted practice
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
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
                  className="group text-left p-3.5 rounded-xl bg-white border border-[#E4E4E7] hover:border-pink-400 hover:shadow-xs disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-zinc-900 group-hover:text-pink-700 truncate transition-colors">
                      {type}
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">
                      {count} {count === 1 ? 'question' : 'questions'} available
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-pink-600 group-hover:translate-x-0.5 transition shrink-0" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Cambridge IELTS Reading Series */}
        <section id="section-cambridge" className="space-y-4 scroll-mt-20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookCopy className="w-4 h-4 text-pink-600" />
              <h2 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider">
                Cambridge IELTS Reading Series
              </h2>
            </div>
            <span className="text-xs text-zinc-500 hidden sm:inline">
              Practice by official Cambridge Academic volumes
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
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
                  className="group rounded-xl bg-[#FCFBF7] border border-[#E4E4E7] hover:border-pink-400 hover:shadow-xs p-4 flex flex-col justify-between gap-4 cursor-pointer transition"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-pink-700 bg-pink-50 border border-pink-200/80 px-2 py-0.5 rounded-md">
                        Cam {cam.book}
                      </span>
                      <span className="text-[11px] text-zinc-400">{cam.year}</span>
                    </div>
                    <h3 className="font-passage text-base font-semibold text-zinc-900 group-hover:text-pink-700 transition-colors pt-1">
                      Cambridge IELTS {cam.book}
                    </h3>
                    <p className="text-[11px] text-zinc-500 leading-relaxed">
                      {cam.focus}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#E4E4E7] flex items-center justify-between text-[11px] font-medium">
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
            <span>Editorial Academic Reading Workspace</span>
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

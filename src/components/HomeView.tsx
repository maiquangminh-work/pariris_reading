import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpenText,
  FileText,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { QUESTION_TYPE_META, type ReadingTest } from '../types/ielts';

interface HomeViewProps {
  passages: ReadingTest[];
  onSelectPassage: (id: string) => void;
  onDeletePassage: (id: string) => void;
  onOpenImport: () => void;
}

type LibraryFilter = 'ALL' | 'BUILTIN' | 'CUSTOM';

export const HomeView: React.FC<HomeViewProps> = ({
  passages,
  onSelectPassage,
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
    return passages.filter((p) => {
      if (filter === 'BUILTIN' && p.isCustom) return false;
      if (filter === 'CUSTOM' && !p.isCustom) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.topic || '').toLowerCase().includes(q) ||
        (p.bandLevel || '').toLowerCase().includes(q)
      );
    });
  }, [passages, filter, searchQuery]);

  const filterTabs: { id: LibraryFilter; label: string; count: number }[] = [
    { id: 'ALL', label: 'All Passages', count: passages.length },
    { id: 'BUILTIN', label: 'Sample Library', count: passages.length - customCount },
    { id: 'CUSTOM', label: 'Imported', count: customCount },
  ];

  return (
    <div className="flex-1 overflow-y-auto pane-scroll bg-[#F4F4F5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
        {/* Editorial Hero Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E4E4E7]">
          <div className="space-y-2 max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-pink-600">
              Pariris Reading Workspace
            </div>
            <h1 className="font-passage text-3xl sm:text-4xl font-semibold text-zinc-900 tracking-tight leading-tight">
              Select an IELTS passage to practice & analyze evidence
            </h1>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Focused academic reading workspace covering all 11 IELTS question types, distractor analysis, and multi-format document import.
            </p>
          </div>

          <button
            onClick={onOpenImport}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-pink-600 text-white hover:bg-pink-700 shadow-xs transition shrink-0"
          >
            <Upload className="w-4 h-4" />
            <span>Import Document</span>
          </button>
        </div>

        {/* Search & Filter Toolbar */}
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

        {/* Passage Cards Grid */}
        {filteredPassages.length === 0 ? (
          <div className="rounded-2xl bg-white border border-dashed border-[#E4E4E7] py-16 px-6 text-center space-y-3">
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
                  {/* Warm paper top accent strip */}
                  <div className="p-5 sm:p-6 space-y-3.5 flex-1">
                    {/* Meta row */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-500 truncate">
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

                    {/* Title */}
                    <h2 className="font-passage text-xl font-semibold text-zinc-900 group-hover:text-pink-700 transition-colors leading-snug">
                      {passage.title}
                    </h2>

                    {/* Excerpt */}
                    <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">
                      {excerpt}
                    </p>

                    {/* Question Type Pills */}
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

                  {/* Card Footer */}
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
      </div>
    </div>
  );
};

import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileText,
  Upload,
  X,
  Download,
  CheckCircle2,
  AlertCircle,
  ClipboardPaste,
  Sparkles,
} from 'lucide-react';
import { QUESTION_TYPE_META, type ReadingTest } from '../types/ielts';
import {
  downloadSampleTemplate,
  parseDocumentFile,
  parseStructuredText,
} from '../utils/documentParser';

const MAX_FILES_PER_BATCH = 10;
const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (tests: ReadingTest[]) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeTab, setActiveTab] = useState<'file' | 'paste'>('file');
  const [pastedText, setPastedText] = useState('');
  const [previewTests, setPreviewTests] = useState<ReadingTest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setError(null);

    if (files.length > MAX_FILES_PER_BATCH) {
      setError(`You can upload a maximum of ${MAX_FILES_PER_BATCH} files at once (selected ${files.length}).`);
      setPreviewTests([]);
      return;
    }

    const oversized = files.filter((f) => f.size > MAX_FILE_SIZE_BYTES);
    if (oversized.length > 0) {
      const names = oversized.map((f) => `${f.name} (${(f.size / (1024 * 1024)).toFixed(1)}MB)`).join(', ');
      setError(`Each file must not exceed 50MB. Oversized: ${names}`);
      setPreviewTests([]);
      return;
    }

    setIsLoading(true);
    try {
      const parsedList: ReadingTest[] = [];
      const failed: string[] = [];

      for (const file of files) {
        try {
          const parsed = await parseDocumentFile(file);
          if (parsed.paragraphs.length === 0) {
            failed.push(`${file.name} (no passage found)`);
          } else {
            parsedList.push(parsed);
          }
        } catch (err) {
          failed.push(`${file.name} (${err instanceof Error ? err.message : 'parse error'})`);
        }
      }

      if (failed.length > 0) {
        setError(`Could not parse: ${failed.join('; ')}`);
      }
      setPreviewTests(parsedList);
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handlePasteParse = () => {
    setError(null);
    if (!pastedText.trim()) {
      setError('Please paste the reading passage and questions.');
      return;
    }
    try {
      const parsed = parseStructuredText(pastedText, 'Pasted Reading Passage');
      setPreviewTests([parsed]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse text.');
      setPreviewTests([]);
    }
  };

  const handleConfirmImport = () => {
    if (previewTests.length === 0) return;
    onImport(previewTests);
    setPreviewTests([]);
    setPastedText('');
    setError(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-2xl rounded-xl bg-white shadow-xl border border-[#E4E4E7] overflow-hidden flex flex-col max-h-[90vh]"
          >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E4E7]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-pink-50 text-pink-600">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900">
                Import IELTS Reading Document
              </h2>
              <p className="text-xs text-zinc-500">
                Supports JSON, Excel, CSV, Word (.docx), PDF, Markdown, Text • Max {MAX_FILES_PER_BATCH} files, 50MB/file
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto pane-scroll space-y-5">
          {/* Tabs */}
          <div className="flex gap-1.5 border-b border-[#E4E4E7] pb-3">
            <button
              onClick={() => setActiveTab('file')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
                activeTab === 'file'
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Upload Files
            </button>
            <button
              onClick={() => setActiveTab('paste')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
                activeTab === 'paste'
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70'
              }`}
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              Paste Text
            </button>
          </div>

          {activeTab === 'file' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files?.length) {
                  handleFiles(e.dataTransfer.files);
                }
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
                isDragging
                  ? 'border-pink-600 bg-pink-50/40'
                  : 'border-zinc-300 hover:border-pink-600 hover:bg-zinc-50/70'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".json,.csv,.tsv,.xlsx,.xls,.docx,.pdf,.txt,.md"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    handleFiles(e.target.files);
                  }
                }}
              />
              <Upload className="w-8 h-8 mx-auto text-pink-600 mb-2.5" />
              <p className="text-sm font-medium text-zinc-800">
                {isLoading ? 'Parsing documents...' : 'Drag & drop up to 10 files here, or click to browse'}
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                .json, .xlsx, .xls, .csv, .docx, .pdf, .md, .txt (max 50MB per file)
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                rows={7}
                placeholder={`# Passage Title\n## Passage\n[A] First paragraph...\n\n## Questions\n[Q1]\nType: True / False / Not Given\nPrompt: Question prompt...\nAnswer: TRUE\nEvidence: Exact quote from the passage\nExplanation: Detailed explanation...\nDistractors: Common traps...`}
                className="w-full rounded-xl border border-[#E4E4E7] p-3.5 text-xs font-mono focus:outline-none focus:border-pink-600"
              />
              <button
                onClick={handlePasteParse}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-pink-600 text-white text-xs font-medium hover:bg-pink-700 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Parse Text
              </button>
            </div>
          )}

          {/* Templates */}
          <div className="rounded-xl bg-zinc-50 border border-[#E4E4E7] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-zinc-600">
              <span className="font-medium text-zinc-800">Sample templates:</span> Download to inspect the standard format.
            </div>
            <div className="flex items-center gap-1.5">
              {(['json', 'csv', 'md'] as const).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => downloadSampleTemplate(fmt)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E4E4E7] text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition"
                >
                  <Download className="w-3 h-3" />
                  .{fmt.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {previewTests.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-zinc-700">
                Ready to import ({previewTests.length} {previewTests.length === 1 ? 'document' : 'documents'}):
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto pane-scroll pr-1">
                {previewTests.map((pt, idx) => (
                  <div
                    key={`${pt.id}-${idx}`}
                    className="rounded-xl border border-pink-200 bg-pink-50/40 p-3.5 space-y-2"
                  >
                    <div className="flex items-center gap-2 text-zinc-900 font-semibold text-sm">
                      <CheckCircle2 className="w-4 h-4 text-pink-600 shrink-0" />
                      <span className="truncate">{pt.title}</span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-zinc-600">
                      <span>{pt.paragraphs.length} paragraphs</span>
                      <span>{pt.questions.length} questions</span>
                      <span>
                        {pt.questions.filter((q) => q.evidenceQuote).length} with evidence
                      </span>
                    </div>
                    {pt.questions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {Array.from(new Set(pt.questions.map((q) => q.type))).map((t) => (
                          <span
                            key={t}
                            className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white border border-[#E4E4E7] text-zinc-700"
                          >
                            {QUESTION_TYPE_META[t].shortLabel}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#E4E4E7] bg-zinc-50 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:bg-zinc-200/70 transition"
          >
            Cancel
          </button>
          <button
            disabled={previewTests.length === 0}
            onClick={handleConfirmImport}
            className="px-4 py-1.5 rounded-lg text-xs font-medium bg-pink-600 text-white hover:bg-pink-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            {previewTests.length > 1 ? `Add ${previewTests.length} to Library` : 'Add to Library'}
          </button>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

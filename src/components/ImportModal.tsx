import React, { useRef, useState } from 'react';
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

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (test: ReadingTest) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeTab, setActiveTab] = useState<'file' | 'paste'>('file');
  const [pastedText, setPastedText] = useState('');
  const [previewTest, setPreviewTest] = useState<ReadingTest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  if (!isOpen) return null;

  const handleFile = async (file: File) => {
    setError(null);
    setIsLoading(true);
    try {
      const parsed = await parseDocumentFile(file);
      if (parsed.paragraphs.length === 0) {
        throw new Error('No reading passage content found in this file.');
      }
      setPreviewTest(parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse this file format.');
      setPreviewTest(null);
    } finally {
      setIsLoading(false);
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
      setPreviewTest(parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse text.');
    }
  };

  const handleConfirmImport = () => {
    if (!previewTest) return;
    onImport(previewTest);
    setPreviewTest(null);
    setPastedText('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl border border-[#E4E4E7] overflow-hidden flex flex-col max-h-[90vh]">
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
                Supports JSON, Excel, CSV, Word (.docx), PDF, Markdown, and Text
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
              Upload File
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
                const file = e.dataTransfer.files?.[0];
                if (file) handleFile(file);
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
                accept=".json,.csv,.tsv,.xlsx,.xls,.docx,.pdf,.txt,.md"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
              <Upload className="w-8 h-8 mx-auto text-pink-600 mb-2.5" />
              <p className="text-sm font-medium text-zinc-800">
                {isLoading ? 'Parsing document...' : 'Drag & drop a file here, or click to browse'}
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                .json, .xlsx, .xls, .csv, .docx, .pdf, .md, .txt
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

          {previewTest && (
            <div className="rounded-xl border border-pink-200 bg-pink-50/40 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-zinc-900 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4 text-pink-600" />
                {previewTest.title}
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-zinc-600">
                <span>{previewTest.paragraphs.length} paragraphs</span>
                <span>{previewTest.questions.length} questions</span>
                <span>
                  {previewTest.questions.filter((q) => q.evidenceQuote).length} with evidence
                </span>
              </div>
              {previewTest.questions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {Array.from(new Set(previewTest.questions.map((q) => q.type))).map((t) => (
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
            disabled={!previewTest}
            onClick={handleConfirmImport}
            className="px-4 py-1.5 rounded-lg text-xs font-medium bg-pink-600 text-white hover:bg-pink-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Add to Library
          </button>
        </div>
      </div>
    </div>
  );
};

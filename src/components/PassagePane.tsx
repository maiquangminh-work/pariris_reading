import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { PassageParagraph, QuestionItem, ReadingTest } from '../types/ielts';

interface PassagePaneProps {
  test: ReadingTest;
  activeEvidenceId: string | null;
  scrollTriggerKey: number;
  onSelectQuestion: (questionId: string) => void;
  fontSize: 'sm' | 'base' | 'lg';
}

interface TextSegment {
  text: string;
  isHighlighted: boolean;
  startingQuestionId: string | null;
}

function buildParagraphSegments(
  paragraph: PassageParagraph,
  activeQuestion: QuestionItem | undefined
): TextSegment[] {
  if (!activeQuestion || !activeQuestion.evidenceQuote || activeQuestion.evidenceQuote.trim().length < 3) {
    return [{ text: paragraph.text, isHighlighted: false, startingQuestionId: null }];
  }

  if (activeQuestion.paragraphId && activeQuestion.paragraphId !== paragraph.id) {
    return [{ text: paragraph.text, isHighlighted: false, startingQuestionId: null }];
  }

  const lowerText = paragraph.text.toLowerCase();
  const quote = activeQuestion.evidenceQuote.trim();
  const idx = lowerText.indexOf(quote.toLowerCase());

  if (idx === -1) {
    return [{ text: paragraph.text, isHighlighted: false, startingQuestionId: null }];
  }

  const end = idx + quote.length;
  const segments: TextSegment[] = [];

  if (idx > 0) {
    segments.push({
      text: paragraph.text.slice(0, idx),
      isHighlighted: false,
      startingQuestionId: null,
    });
  }

  segments.push({
    text: paragraph.text.slice(idx, end),
    isHighlighted: true,
    startingQuestionId: activeQuestion.id,
  });

  if (end < paragraph.text.length) {
    segments.push({
      text: paragraph.text.slice(end),
      isHighlighted: false,
      startingQuestionId: null,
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

  const activeQuestion = activeEvidenceId
    ? test.questions.find((q) => q.id === activeEvidenceId)
    : undefined;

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

  const fontSizeClass =
    fontSize === 'sm'
      ? 'text-[15.5px]'
      : fontSize === 'lg'
        ? 'text-[19.5px]'
        : 'text-[17.5px]';

  return (
    <section className="flex flex-col h-full bg-[#FCFBF7] overflow-hidden">
      {/* Scrollable Reading Surface */}
      <div className="flex-1 overflow-y-auto pane-scroll px-6 sm:px-10 lg:px-12 py-8 sm:py-10">
        <div className="max-w-[65ch] mx-auto">
          {/* Editorial Header */}
          <header className="mb-8 pb-6 border-b border-[#E4E4E7]">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500 mb-3">
              <span>Reading Passage</span>
              {test.topic && (
                <>
                  <span className="text-zinc-300">/</span>
                  <span>{test.topic}</span>
                </>
              )}
              {test.bandLevel && (
                <>
                  <span className="text-zinc-300">/</span>
                  <span className="text-pink-700 font-semibold">{test.bandLevel}</span>
                </>
              )}
            </div>
            <h1 className="font-passage text-2xl sm:text-3xl font-semibold text-zinc-900 tracking-tight leading-snug">
              {test.title}
            </h1>
            {test.subtitle && (
              <p className="text-sm text-zinc-500 mt-2 leading-relaxed">{test.subtitle}</p>
            )}
          </header>

          {/* Paragraphs */}
          <div className="space-y-6">
            {test.paragraphs.map((paragraph) => {
              const segments = buildParagraphSegments(paragraph, activeQuestion);
              const hasActiveInParagraph = segments.some((s) => s.isHighlighted);

              return (
                <article
                  key={paragraph.id}
                  className={`relative pl-6 sm:pl-7 transition-colors duration-300 ${
                    hasActiveInParagraph
                      ? 'border-l-2 border-pink-600'
                      : 'border-l border-transparent'
                  }`}
                >
                  {/* Subtle marginal paragraph letter */}
                  <span
                    className={`absolute left-0 top-1.5 text-xs font-semibold select-none transition-colors ${
                      hasActiveInParagraph ? 'text-pink-700' : 'text-zinc-400'
                    }`}
                  >
                    {paragraph.id}
                  </span>

                  <p className={`font-passage text-zinc-800 ${fontSizeClass}`}>
                    {segments.map((seg, idx) => {
                      if (!seg.isHighlighted) {
                        return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
                      }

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
                    })}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

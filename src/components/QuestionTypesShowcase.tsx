import React, { useState } from 'react';
import { ArrowDown, ArrowRight, Check, RotateCcw } from 'lucide-react';

interface QuestionTypesShowcaseProps {
  onOpenPart3: () => void;
}

export const QuestionTypesShowcase: React.FC<QuestionTypesShowcaseProps> = ({
  onOpenPart3,
}) => {
  const [tfng, setTfng] = useState<string>('FALSE');
  const [ynng, setYnng] = useState<string>('YES');
  const [mcqSingle, setMcqSingle] = useState<string>('B');
  const [mcqMulti, setMcqMulti] = useState<string[]>(['B', 'E']);
  const [headingPick, setHeadingPick] = useState<string>('ii');
  const [infoPara, setInfoPara] = useState<string>('D');
  const [featurePick, setFeaturePick] = useState<string>('B');
  const [endingPick, setEndingPick] = useState<string>('A');
  const [summaryVal, setSummaryVal] = useState<string>('chemical pesticides');
  const [sentenceVal, setSentenceVal] = useState<string>('frost');
  const [flowStep1, setFlowStep1] = useState<string>('coconut-husk plugs');
  const [flowStep2, setFlowStep2] = useState<string>('robotic arms');
  const [shortAns, setShortAns] = useState<string>('1999');

  const toggleMulti = (code: string) => {
    setMcqMulti((prev) => {
      if (prev.includes(code)) return prev.filter((c) => c !== code);
      if (prev.length >= 2) return [...prev.slice(1), code];
      return [...prev, code];
    });
  };

  const resetAll = () => {
    setTfng('');
    setYnng('');
    setMcqSingle('');
    setMcqMulti([]);
    setHeadingPick('');
    setInfoPara('');
    setFeaturePick('');
    setEndingPick('');
    setSummaryVal('');
    setSentenceVal('');
    setFlowStep1('');
    setFlowStep2('');
    setShortAns('');
  };

  const countWords = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

  return (
    <div className="space-y-6">
      {/* Intro Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#FCFBF7] border border-[#E4E4E7]">
        <div className="space-y-0.5">
          <div className="text-xs font-semibold text-zinc-900">
            Interactive CD-IELTS Question UI Gallery (All 11 Official Types)
          </div>
          <p className="text-xs text-zinc-500">
            Test every specialized input widget below — including Multi-Select Checkboxes (Choose TWO) vs Single-Choice Radio.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white border border-[#E4E4E7] text-zinc-600 hover:text-zinc-900 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Inputs</span>
          </button>
          <button
            type="button"
            onClick={onOpenPart3}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium bg-pink-600 text-white hover:bg-pink-700 transition"
          >
            <span>Try in Part 3 Reader</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 1 & 2: T/F/NG and Y/N/NG */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              01 · True / False / Not Given
            </span>
            <span className="text-[11px] text-zinc-400">Factual verification</span>
          </div>
          <div className="p-4 space-y-3">
            <p className="text-[13.5px] font-medium text-zinc-900 leading-relaxed">
              Vertical farming is expected to completely replace traditional rural farms within the next decade.
            </p>
            <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-zinc-50 p-0.5 gap-0.5">
              {['TRUE', 'FALSE', 'NOT GIVEN'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setTfng(tfng === c ? '' : c)}
                  className={`px-3 py-1.5 rounded-md text-[11px] font-semibold transition ${
                    tfng === c
                      ? 'bg-zinc-900 text-white shadow-2xs'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              02 · Yes / No / Not Given
            </span>
            <span className="text-[11px] text-zinc-400">Writer’s views / claims</span>
          </div>
          <div className="p-4 space-y-3">
            <p className="text-[13.5px] font-medium text-zinc-900 leading-relaxed">
              Ecologists prefer natural forest regeneration over uniform commercial spruce plantations.
            </p>
            <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-zinc-50 p-0.5 gap-0.5">
              {['YES', 'NO', 'NOT GIVEN'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setYnng(ynng === c ? '' : c)}
                  className={`px-3 py-1.5 rounded-md text-[11px] font-semibold transition ${
                    ynng === c
                      ? 'bg-zinc-900 text-white shadow-2xs'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3A & 3B: Multiple Choice (Multi-Select Checkboxes vs Single-Choice Radio) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Multi-Select Checkboxes */}
        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              03A · Multiple Choice (Multi-Select)
            </span>
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200">
              CHOOSE TWO ({mcqMulti.length}/2)
            </span>
          </div>
          <div className="p-4 space-y-2.5">
            <p className="text-[13.5px] font-medium text-zinc-900 leading-relaxed">
              Choose TWO letters, A–E. Which TWO strategies help vertical farms cut grid carbon emissions?
            </p>
            <div className="space-y-1.5">
              {[
                { code: 'A', text: 'Shipping produce across oceans by air freight' },
                { code: 'B', text: 'Co-locating facilities adjacent to solar parks' },
                { code: 'C', text: 'Operating on coal-heavy electricity grids' },
                { code: 'D', text: 'Replacing LEDs with kerosene heaters' },
                { code: 'E', text: 'Capturing waste heat from nearby data centers' },
              ].map((opt) => {
                const checked = mcqMulti.includes(opt.code);
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => toggleMulti(opt.code)}
                    className={`w-full flex items-start gap-2.5 text-left text-xs px-3 py-2 rounded-lg border transition ${
                      checked
                        ? 'bg-zinc-900 border-zinc-900 text-white font-medium'
                        : 'bg-zinc-50/50 border-[#E4E4E7] text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 ${
                        checked
                          ? 'border-white bg-white text-zinc-900'
                          : 'border-zinc-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span>
                      <strong className="mr-1.5">{opt.code}.</strong>
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Single-Select Radio */}
        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              03B · Multiple Choice (Single Answer)
            </span>
            <span className="text-[11px] text-zinc-400">Choose ONE (A–D)</span>
          </div>
          <div className="p-4 space-y-2.5">
            <p className="text-[13.5px] font-medium text-zinc-900 leading-relaxed">
              Why did REM-sleep participants score higher on creative word-association puzzles?
            </p>
            <div className="space-y-1.5">
              {[
                { code: 'A', text: 'They memorized word pairs during NREM stage 3' },
                { code: 'B', text: 'Dreaming permits loose cortical links between distant ideas' },
                { code: 'C', text: 'They consumed caffeine immediately before testing' },
                { code: 'D', text: 'Their sleep cycles lasted three hours each' },
              ].map((opt) => {
                const picked = mcqSingle === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setMcqSingle(picked ? '' : opt.code)}
                    className={`w-full flex items-start gap-2.5 text-left text-xs px-3 py-2 rounded-lg border transition ${
                      picked
                        ? 'bg-zinc-900 border-zinc-900 text-white font-medium'
                        : 'bg-zinc-50/50 border-[#E4E4E7] text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        picked ? 'border-white bg-white' : 'border-zinc-300 bg-white'
                      }`}
                    >
                      {picked && <span className="w-1.5 h-1.5 rounded-full bg-zinc-900" />}
                    </span>
                    <span>
                      <strong className="mr-1.5">{opt.code}.</strong>
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 4 & 5: Matching Headings & Matching Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              04 · Matching Headings
            </span>
            <span className="text-[11px] text-zinc-400">Roman numerals (i–iv)</span>
          </div>
          <div className="p-4 space-y-3">
            <div className="p-3 rounded-lg bg-[#FCFBF7] border border-[#E4E4E7] text-xs space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                List of Headings
              </div>
              <div><strong>i.</strong> Early architectural sketches in 1999</div>
              <div><strong>ii.</strong> Hidden carbon costs tied to electricity grids</div>
              <div><strong>iii.</strong> Robotic automation inside germination chambers</div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13.5px] font-medium text-zinc-900">Paragraph D</span>
              <div className="flex items-center gap-1">
                {['i', 'ii', 'iii'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setHeadingPick(headingPick === r ? '' : r)}
                    className={`min-w-[30px] h-7 px-2 rounded-md text-xs font-serif italic font-semibold border transition ${
                      headingPick === r
                        ? 'bg-zinc-900 border-zinc-900 text-white'
                        : 'bg-zinc-50 border-[#E4E4E7] text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              05 · Matching Information
            </span>
            <span className="text-[11px] text-zinc-400">Paragraph selector (A–E)</span>
          </div>
          <div className="p-4 space-y-3">
            <p className="text-[13.5px] font-medium text-zinc-900 leading-relaxed">
              Which paragraph mentions reusing thermal energy from another type of building?
            </p>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Paragraph:
              </span>
              <div className="inline-flex gap-1">
                {['A', 'B', 'C', 'D', 'E'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setInfoPara(infoPara === p ? '' : p)}
                    className={`w-8 h-7 rounded-md text-xs font-bold border transition ${
                      infoPara === p
                        ? 'bg-zinc-900 border-zinc-900 text-white'
                        : 'bg-white border-[#E4E4E7] text-zinc-700 hover:border-pink-400'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 6 & 7: Matching Features & Matching Sentence Endings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              06 · Matching Features
            </span>
            <span className="text-[11px] text-zinc-400">Researchers / Entities</span>
          </div>
          <div className="p-4 space-y-3">
            <div className="p-3 rounded-lg bg-[#FCFBF7] border border-[#E4E4E7] text-xs space-y-1">
              <div><strong>A.</strong> Dr. Dickson Despommier</div>
              <div><strong>B.</strong> Dr. Helena Lindqvist</div>
              <div><strong>C.</strong> Marcus Vance</div>
            </div>
            <p className="text-[13.5px] font-medium text-zinc-900">
              “Proved via Stockholm trials that hydroponic racks cut water use by 95%.”
            </p>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-zinc-400 mr-1">Match letter:</span>
              {['A', 'B', 'C'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFeaturePick(featurePick === c ? '' : c)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold border transition ${
                    featurePick === c
                      ? 'bg-zinc-900 border-zinc-900 text-white'
                      : 'bg-zinc-50 border-[#E4E4E7] text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              07 · Matching Sentence Endings
            </span>
            <span className="text-[11px] text-zinc-400">Clause completion</span>
          </div>
          <div className="p-4 space-y-3">
            <div className="p-3 rounded-lg bg-[#FCFBF7] border border-[#E4E4E7] text-xs space-y-1">
              <div><strong>A.</strong> ...restrict indoor farms to quick-harvest, high-margin herbs.</div>
              <div><strong>B.</strong> ...eliminate the need for germination chambers.</div>
              <div><strong>C.</strong> ...double global wheat yields by 2045.</div>
            </div>
            <p className="text-[13.5px] font-medium text-zinc-900">
              Expensive electricity for artificial LED lighting could...
            </p>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-zinc-400 mr-1">Ending:</span>
              {['A', 'B', 'C'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setEndingPick(endingPick === c ? '' : c)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold border transition ${
                    endingPick === c
                      ? 'bg-zinc-900 border-zinc-900 text-white'
                      : 'bg-zinc-50 border-[#E4E4E7] text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 8 & 9: Summary Completion & Sentence Completion */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              08 · Summary Completion
            </span>
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200">
              NO MORE THAN TWO WORDS
            </span>
          </div>
          <div className="p-4">
            <div className="p-3.5 rounded-lg bg-[#FCFBF7] border border-[#E4E4E7] font-passage text-[15px] leading-8 text-zinc-800">
              In hydroponic towers, plant roots sit directly in mineral-enriched water rather than soil, removing any requirement for{' '}
              <span className="inline-flex items-center align-baseline mx-1">
                <span className="text-[10px] font-sans font-bold text-pink-700 bg-pink-50 border border-pink-200 px-1 py-0.2 rounded-l">
                  36
                </span>
                <input
                  type="text"
                  value={summaryVal}
                  onChange={(e) => setSummaryVal(e.target.value)}
                  className={`w-40 bg-white border border-l-0 rounded-r px-2 py-0.5 font-sans text-xs font-medium focus:outline-none ${
                    countWords(summaryVal) > 2
                      ? 'border-red-500 text-red-700'
                      : 'border-zinc-300 text-zinc-900 focus:border-pink-600'
                  }`}
                />
              </span>
              .
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              09 · Sentence Completion
            </span>
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200">
              ONE WORD ONLY
            </span>
          </div>
          <div className="p-4 space-y-2">
            <div className="text-[13.5px] font-medium text-zinc-900 leading-8">
              Indoor vertical facilities operate year-round without being disrupted by{' '}
              <span className="inline-flex items-center align-baseline mx-1">
                <span className="text-[10px] font-bold text-pink-700 bg-pink-50 border border-pink-200 px-1 py-0.2 rounded-l">
                  37
                </span>
                <input
                  type="text"
                  value={sentenceVal}
                  onChange={(e) => setSentenceVal(e.target.value)}
                  className={`w-32 bg-white border border-l-0 rounded-r px-2 py-0.5 text-xs font-medium focus:outline-none ${
                    countWords(sentenceVal) > 1
                      ? 'border-red-500 text-red-700'
                      : 'border-zinc-300 text-zinc-900 focus:border-pink-600'
                  }`}
                />
              </span>{' '}
              or drought.
            </div>
            {countWords(sentenceVal) > 1 && (
              <p className="text-[11px] text-red-600 font-medium">
                Word limit exceeded ({countWords(sentenceVal)}/1 word)
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 10 & 11: Note / Flow-chart Completion & Short-answer Questions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              10 · Note / Flow-chart Completion
            </span>
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200">
              NO MORE THAN TWO WORDS
            </span>
          </div>
          <div className="p-4 space-y-1.5">
            <div className="p-3 rounded-lg border border-[#E4E4E7] bg-[#FCFBF7]/80 text-xs font-medium text-zinc-900 leading-7">
              <span className="px-1.5 py-0.5 rounded bg-zinc-900 text-white text-[10px] font-bold uppercase mr-2">
                Step 1
              </span>
              Seeds placed into biodegradable{' '}
              <input
                type="text"
                value={flowStep1}
                onChange={(e) => setFlowStep1(e.target.value)}
                className="w-36 bg-white border border-zinc-300 rounded px-2 py-0.5 text-xs focus:outline-none focus:border-pink-600 mx-1"
              />
            </div>
            <div className="flex justify-center text-zinc-400">
              <ArrowDown className="w-4 h-4" />
            </div>
            <div className="p-3 rounded-lg border border-[#E4E4E7] bg-[#FCFBF7]/80 text-xs font-medium text-zinc-900 leading-7">
              <span className="px-1.5 py-0.5 rounded bg-zinc-900 text-white text-[10px] font-bold uppercase mr-2">
                Step 2
              </span>
              Transferred onto LED shelves by{' '}
              <input
                type="text"
                value={flowStep2}
                onChange={(e) => setFlowStep2(e.target.value)}
                className="w-32 bg-white border border-zinc-300 rounded px-2 py-0.5 text-xs focus:outline-none focus:border-pink-600 mx-1"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#FCFBF7] border-b border-[#E4E4E7] border-l-2 border-l-pink-600 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              11 · Short-answer Questions
            </span>
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200">
              MAX 3 WORDS / NUMBER
            </span>
          </div>
          <div className="p-4 space-y-3">
            <p className="text-[13.5px] font-medium text-zinc-900 leading-relaxed">
              In what year did Dr. Dickson Despommier popularize the modern skyscraper farm concept?
            </p>
            <div className="flex items-center gap-2.5">
              <div className="flex items-center">
                <span className="text-[11px] font-semibold text-zinc-500 bg-zinc-100 border border-r-0 border-[#E4E4E7] rounded-l-lg px-2.5 py-1.5">
                  Answer
                </span>
                <input
                  type="text"
                  value={shortAns}
                  onChange={(e) => setShortAns(e.target.value)}
                  placeholder="Write words/number..."
                  className="w-44 rounded-r-lg border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium bg-white focus:outline-none focus:border-pink-600"
                />
              </div>
              <span className="text-[11px] text-zinc-400 tabular-nums">
                {countWords(shortAns)}/3 words
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

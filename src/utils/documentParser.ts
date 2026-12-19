import {
  IELTS_QUESTION_TYPES,
  type PassageParagraph,
  type QuestionItem,
  type QuestionType,
  type ReadingTest,
} from '../types/ielts';

export function normalizeQuestionType(raw?: string): QuestionType {
  if (!raw) return 'Multiple Choice';
  const cleaned = raw.trim().toLowerCase();

  const exact = IELTS_QUESTION_TYPES.find((t) => t.toLowerCase() === cleaned);
  if (exact) return exact;

  if (cleaned.includes('true') || cleaned.includes('t/f') || cleaned.includes('tfng')) {
    return 'True / False / Not Given';
  }
  if (cleaned.includes('yes') || cleaned.includes('y/n') || cleaned.includes('ynng')) {
    return 'Yes / No / Not Given';
  }
  if (cleaned.includes('heading')) return 'Matching Headings';
  if (cleaned.includes('info')) return 'Matching Information';
  if (cleaned.includes('feature')) return 'Matching Features';
  if (cleaned.includes('ending')) return 'Matching Sentence Endings';
  if (cleaned.includes('summary')) return 'Summary Completion';
  if (cleaned.includes('sentence') && cleaned.includes('complet')) return 'Sentence Completion';
  if (cleaned.includes('note') || cleaned.includes('flow') || cleaned.includes('table') || cleaned.includes('diagram')) {
    return 'Note / Flow-chart Completion';
  }
  if (cleaned.includes('short')) return 'Short-answer Questions';
  if (cleaned.includes('multiple') || cleaned.includes('mcq')) return 'Multiple Choice';

  return 'Multiple Choice';
}

function splitParagraphs(rawPassage: string): PassageParagraph[] {
  const lines = rawPassage
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  return lines.map((block, idx) => {
    const labelMatch = block.match(/^(?:\[([A-Z])\]|([A-Z])[.:)])\s+([\s\S]+)$/);
    if (labelMatch) {
      return {
        id: labelMatch[1] || labelMatch[2],
        text: labelMatch[3].trim(),
      };
    }
    return {
      id: String.fromCharCode(65 + idx),
      text: block,
    };
  });
}

function findParagraphForQuote(paragraphs: PassageParagraph[], quote: string): string | undefined {
  if (!quote) return undefined;
  const qLower = quote.toLowerCase();
  const found = paragraphs.find((p) => p.text.toLowerCase().includes(qLower));
  return found?.id;
}

function createCustomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `custom-${crypto.randomUUID()}`;
  }
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function detectWordLimit(text: string): string | undefined {
  const m = text.match(
    /\b(ONE WORD ONLY|NO MORE THAN (?:ONE|TWO|THREE|FOUR|\d+) WORDS?(?: AND\/OR A NUMBER)?|A NUMBER ONLY)\b/i
  );
  return m ? m[1].toUpperCase() : undefined;
}

function inferQuestionType(block: string, prompt: string, options?: string[]): QuestionType {
  const combined = `${block}\n${prompt}`.toLowerCase();
  if (/\b(true\s*[|/,]\s*false(?:\s*[|/,]\s*not given)?|tfng)\b/.test(combined) || /^answer:\s*(true|false)$/im.test(block)) {
    return 'True / False / Not Given';
  }
  if (/\b(yes\s*[|/,]\s*no(?:\s*[|/,]\s*not given)?|ynng)\b/.test(combined) || /^answer:\s*(yes|no)$/im.test(block)) {
    return 'Yes / No / Not Given';
  }
  if (options && options.length >= 2) {
    const joined = options.join(' ').toLowerCase();
    if (joined.includes('true') && joined.includes('false')) return 'True / False / Not Given';
    if (joined.includes('yes') && joined.includes('no')) return 'Yes / No / Not Given';
    if (options.some((o) => /^[ivx]+\.\s/i.test(o))) return 'Matching Headings';
  }
  if (/\b(heading|paragraph\s+[a-z]\b.*heading|most suitable heading)\b/.test(combined)) {
    return 'Matching Headings';
  }
  if (/\b(which paragraph|what paragraph|paragraph contains|paragraph mentions)\b/.test(combined)) {
    return 'Matching Information';
  }
  if (/\b(match.*(?:person|researcher|scientist|name|statement)|according to whom)\b/.test(combined)) {
    return 'Matching Features';
  }
  if (/\b(complete each sentence|sentence ending|correct ending)\b/.test(combined)) {
    return 'Matching Sentence Endings';
  }
  if (/\b(flow-?chart|diagram|table|note completion|step\s*\d+)\b/.test(combined)) {
    return 'Note / Flow-chart Completion';
  }
  if (/\bsummary\b/.test(combined)) {
    return 'Summary Completion';
  }
  if (/_{3,}/.test(prompt)) {
    return 'Sentence Completion';
  }
  if (detectWordLimit(combined) || /\?\s*$/.test(prompt.trim())) {
    if (!options || options.length === 0) return 'Short-answer Questions';
  }
  return 'Multiple Choice';
}

function findBestEvidenceQuote(
  paragraphs: PassageParagraph[],
  prompt: string,
  answer: string
): { quote: string; paragraphId?: string } {
  const stopWords = new Set([
    'the', 'a', 'an', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'of',
    'and', 'or', 'for', 'with', 'that', 'this', 'which', 'what', 'who', 'when',
    'where', 'why', 'how', 'true', 'false', 'yes', 'no', 'not', 'given',
  ]);
  const keywords = `${prompt} ${answer}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stopWords.has(w));

  if (keywords.length === 0) return { quote: '' };

  let bestScore = 0;
  let bestQuote = '';
  let bestParagraphId: string | undefined;

  for (const p of paragraphs) {
    const sentences = p.text.match(/[^.!?]+[.!?]+/g) || [p.text];
    for (const sentence of sentences) {
      const sLower = sentence.toLowerCase();
      let score = 0;
      for (const kw of keywords) {
        if (sLower.includes(kw)) score += 1;
      }
      if (answer && answer.length > 2 && sLower.includes(answer.toLowerCase())) {
        score += 3;
      }
      if (score > bestScore) {
        bestScore = score;
        bestQuote = sentence.trim();
        bestParagraphId = p.id;
      }
    }
  }

  return bestScore >= 2 ? { quote: bestQuote, paragraphId: bestParagraphId } : { quote: '' };
}

function detectMultiSelect(prompt: string, answer: string): number | undefined {
  const m = prompt.match(/\bchoose\s+(two|three|2|3)\b/i);
  if (m) {
    const token = m[1].toLowerCase();
    if (token === 'two' || token === '2') return 2;
    if (token === 'three' || token === '3') return 3;
  }
  if (/^[A-G]\s*[,&/]\s*[A-G]$/i.test(answer.trim())) {
    return 2;
  }
  if (/^[A-G]\s*,\s*[A-G]\s*,\s*[A-G]$/i.test(answer.trim())) {
    return 3;
  }
  return undefined;
}

export function parseStructuredText(rawText: string, fallbackTitle = 'Imported IELTS Reading'): ReadingTest {
  const text = rawText.replace(/\r\n/g, '\n').trim();

  // Extract metadata headers
  const titleMatch = text.match(/^(?:#\s*|Title:\s*)(.+)$/im);
  const topicMatch = text.match(/^Topic:\s*(.+)$/im);
  const bandMatch = text.match(/^Band:\s*(.+)$/im);

  // Split into Passage section and Questions section
  const passageHeaderRegex = /(?:^|\n)(?:##\s*Passage|Passage:|===+\s*PASSAGE\s*===+)/i;
  const questionsHeaderRegex = /(?:^|\n)(?:##\s*Questions|Questions:|===+\s*QUESTIONS\s*===+)/i;

  const pMatch = passageHeaderRegex.exec(text);
  const qMatch = questionsHeaderRegex.exec(text);

  let passageRaw = '';
  let questionsRaw = '';

  if (pMatch && qMatch && qMatch.index > pMatch.index) {
    passageRaw = text.slice(pMatch.index + pMatch[0].length, qMatch.index).trim();
    questionsRaw = text.slice(qMatch.index + qMatch[0].length).trim();
  } else if (qMatch) {
    passageRaw = text.slice(0, qMatch.index).replace(/^(?:#\s*.+|Title:.+|Topic:.+|Band:.+)\n*/gim, '').trim();
    questionsRaw = text.slice(qMatch.index + qMatch[0].length).trim();
  } else {
    // Fallback: split by first [Q1] or Q1.
    const firstQ = text.search(/(?:^|\n)(?:\[Q1\]|Q1[.:)]|Question\s*1[.:)])/i);
    if (firstQ !== -1) {
      passageRaw = text.slice(0, firstQ).replace(/^(?:#\s*.+|Title:.+|Topic:.+|Band:.+)\n*/gim, '').trim();
      questionsRaw = text.slice(firstQ).trim();
    } else {
      passageRaw = text;
    }
  }

  const paragraphs = splitParagraphs(passageRaw);

  // Parse question blocks
  const qBlocks = questionsRaw
    .split(/(?=(?:^|\n)(?:\[Q\d+\]|Q\d+[.:)]|Question\s*\d+[.:)]))/i)
    .map((b) => b.trim())
    .filter(Boolean);

  const questions: QuestionItem[] = qBlocks.map((block, index) => {
    const numMatch = block.match(/^(?:\[Q(\d+)\]|Q(\d+)[.:)]|Question\s*(\d+)[.:)])/i);
    const num = numMatch ? Number(numMatch[1] || numMatch[2] || numMatch[3]) : index + 1;

    const getField = (labels: string[]): string => {
      const pattern = new RegExp(
        `(?:^|\\n)(?:${labels.join('|')}):\\s*([\\s\\S]*?)(?=\\n(?:Type|WordLimit|Limit|Prompt|Question|Options|Answer|Đáp án|Explanation|Giải thích|Distractors|Bẫy|Evidence|Dẫn chứng|Paragraph):|$)`,
        'i'
      );
      const m = block.match(pattern);
      return m ? m[1].trim() : '';
    };

    const typeRaw = getField(['Type', 'Dạng']);
    const optionsRaw = getField(['Options', 'Lựa chọn']);
    const answer = getField(['Answer', 'Đáp án']) || 'Not provided';
    const explanationVi = getField(['Explanation', 'Giải thích']) || 'No detailed explanation provided.';
    const distractorsVi = getField(['Distractors', 'Bẫy', 'Bẫy dễ chọn nhầm']) || 'No distractor analysis provided.';
    let evidenceQuote = getField(['Evidence', 'Dẫn chứng', 'Quote']).replace(/^["“]|["”]$/g, '');
    let paragraphId = getField(['Paragraph', 'Đoạn']) || undefined;

    let prompt = getField(['Prompt', 'Question', 'Câu hỏi']);
    if (!prompt) {
      const firstLine = block
        .replace(/^(?:\[Q\d+\]|Q\d+[.:)]|Question\s*\d+[.:)])\s*/i, '')
        .split('\n')[0]
        .trim();
      prompt = firstLine || `Question ${num}`;
    }

    const options = optionsRaw
      ? optionsRaw
          .split(/\s*\|\s*|\n/)
          .map((o) => o.trim())
          .filter(Boolean)
      : undefined;

    const wordLimit =
      getField(['WordLimit', 'Limit', 'Giới hạn từ']) ||
      detectWordLimit(`${block}\n${prompt}`) ||
      undefined;

    const resolvedType = typeRaw
      ? normalizeQuestionType(typeRaw)
      : inferQuestionType(block, prompt, options);

    if (!evidenceQuote && paragraphs.length > 0) {
      const inferred = findBestEvidenceQuote(paragraphs, prompt, answer);
      evidenceQuote = inferred.quote;
      if (!paragraphId) paragraphId = inferred.paragraphId;
    }

    if (!paragraphId && evidenceQuote) {
      paragraphId = findParagraphForQuote(paragraphs, evidenceQuote);
    }

    return {
      id: `Q${num}`,
      number: num,
      type: resolvedType,
      wordLimit,
      multiSelect:
        resolvedType === 'Multiple Choice' ? detectMultiSelect(prompt, answer) : undefined,
      prompt,
      options,
      correctAnswer: answer,
      explanationVi,
      distractorsVi,
      evidenceQuote,
      paragraphId,
    };
  });

  return {
    id: createCustomId(),
    title: titleMatch ? titleMatch[1].trim() : fallbackTitle,
    topic: topicMatch ? topicMatch[1].trim() : 'Imported Reading',
    bandLevel: bandMatch ? bandMatch[1].trim() : 'Custom',
    source: 'Tài liệu đã nhập',
    isCustom: true,
    paragraphs: paragraphs.length > 0 ? paragraphs : [{ id: 'A', text: rawText }],
    questions,
  };
}

async function parseSpreadsheetBuffer(buffer: ArrayBuffer, fileName: string): Promise<ReadingTest> {
  const XLSX = await import('xlsx');
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheetNames = wb.SheetNames;

  let paragraphs: PassageParagraph[] = [];
  let questionRows: Record<string, unknown>[] = [];
  let title = fileName.replace(/\.(xlsx|xls|csv|tsv)$/i, '');

  const passageSheetName = sheetNames.find((s) => s.toLowerCase().includes('passage'));
  const questionsSheetName = sheetNames.find((s) => s.toLowerCase().includes('question'));

  if (passageSheetName && questionsSheetName) {
    const pRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[passageSheetName]);
    paragraphs = pRows
      .map((r, i) => ({
        id: String(r.ParagraphId || r.Paragraph || r.id || String.fromCharCode(65 + i)).trim(),
        text: String(r.Text || r.Content || r.text || '').trim(),
      }))
      .filter((p) => p.text.length > 0);
    questionRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[questionsSheetName]);
  } else {
    const firstSheet = wb.Sheets[sheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet);
    questionRows = rows;

    const firstWithPassage = rows.find((r) => r.Passage || r.passage || r.Text);
    if (firstWithPassage) {
      const rawP = String(firstWithPassage.Passage || firstWithPassage.passage || firstWithPassage.Text || '');
      paragraphs = splitParagraphs(rawP);
    }
    const firstWithTitle = rows.find((r) => r.Title || r.title);
    if (firstWithTitle) {
      title = String(firstWithTitle.Title || firstWithTitle.title);
    }
  }

  const questions: QuestionItem[] = questionRows
    .filter((r) => r.Prompt || r.Question || r.prompt || r.question)
    .map((r, idx) => {
      const num = Number(r.Number || r.number || r.Q || idx + 1) || idx + 1;
      const optionsRaw = String(r.Options || r.options || '').trim();
      const evidenceQuote = String(r.Evidence || r.EvidenceQuote || r.evidenceQuote || r['Dẫn chứng'] || '').trim();
      const pId = String(r.ParagraphId || r.Paragraph || r.paragraphId || '').trim() || findParagraphForQuote(paragraphs, evidenceQuote);

      return {
        id: `Q${num}`,
        number: num,
        type: normalizeQuestionType(String(r.Type || r.type || r['Dạng'] || '')),
        wordLimit: String(r.WordLimit || r.wordLimit || r.Limit || '').trim() || undefined,
        prompt: String(r.Prompt || r.Question || r.prompt || r.question || ''),
        options: optionsRaw ? optionsRaw.split(/\s*\|\s*|\s*;\s*/).filter(Boolean) : undefined,
        correctAnswer: String(r.Answer || r.CorrectAnswer || r.correctAnswer || r['Đáp án'] || ''),
        explanationVi: String(r.Explanation || r.explanationVi || r['Giải thích'] || 'Chưa có giải thích.'),
        distractorsVi: String(r.Distractors || r.distractorsVi || r['Bẫy'] || 'Chưa có phân tích bẫy.'),
        evidenceQuote,
        paragraphId: pId,
      };
    });

  return {
    id: createCustomId(),
    title,
    topic: 'Imported Spreadsheet',
    bandLevel: 'Custom',
    source: fileName,
    isCustom: true,
    paragraphs,
    questions,
  };
}

async function extractPdfText(buffer: ArrayBuffer): Promise<string> {
  const [pdfjsLib, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    let pageText = '';
    let lastY: number | null = null;
    for (const item of content.items) {
      if (!('str' in item)) continue;
      const y = Array.isArray(item.transform) ? item.transform[5] : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 14) {
        pageText += '\n\n';
      } else if ('hasEOL' in item && item.hasEOL) {
        pageText += '\n';
      } else if (pageText && !pageText.endsWith(' ') && !pageText.endsWith('\n')) {
        pageText += ' ';
      }
      pageText += item.str;
      if (y !== null) lastY = y;
    }
    pages.push(pageText.trim());
  }
  return pages.join('\n\n');
}

export async function parseDocumentFile(file: File): Promise<ReadingTest> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  if (ext === 'json') {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const item = Array.isArray(parsed) ? parsed[0] : parsed;
    const paragraphs: PassageParagraph[] = Array.isArray(item.paragraphs)
      ? item.paragraphs
      : splitParagraphs(String(item.passage || ''));

    const questions: QuestionItem[] = (item.questions || []).map((q: Partial<QuestionItem>, idx: number) => {
      const num = q.number || idx + 1;
      return {
        id: q.id || `Q${num}`,
        number: num,
        type: normalizeQuestionType(q.type),
        wordLimit: q.wordLimit,
        prompt: q.prompt || `Question ${num}`,
        options: q.options,
        correctAnswer: q.correctAnswer || '',
        explanationVi: q.explanationVi || '',
        distractorsVi: q.distractorsVi || '',
        evidenceQuote: q.evidenceQuote || '',
        paragraphId: q.paragraphId || findParagraphForQuote(paragraphs, q.evidenceQuote || ''),
      };
    });

    return {
      id: createCustomId(),
      title: item.title || file.name.replace(/\.json$/i, ''),
      subtitle: item.subtitle,
      topic: item.topic || 'Imported JSON',
      bandLevel: item.bandLevel || 'Custom',
      source: file.name,
      isCustom: true,
      paragraphs,
      questions,
    };
  }

  if (['csv', 'tsv', 'xlsx', 'xls'].includes(ext)) {
    const buffer = await file.arrayBuffer();
    return await parseSpreadsheetBuffer(buffer, file.name);
  }

  if (ext === 'docx') {
    const [buffer, mammoth] = await Promise.all([
      file.arrayBuffer(),
      import('mammoth'),
    ]);
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return parseStructuredText(result.value, file.name.replace(/\.docx$/i, ''));
  }

  if (ext === 'pdf') {
    const buffer = await file.arrayBuffer();
    const text = await extractPdfText(buffer);
    return parseStructuredText(text, file.name.replace(/\.pdf$/i, ''));
  }

  // .txt, .md, or fallback
  const text = await file.text();
  return parseStructuredText(text, file.name.replace(/\.(txt|md)$/i, ''));
}

export function downloadSampleTemplate(format: 'json' | 'csv' | 'md') {
  let content = '';
  let mime = 'text/plain;charset=utf-8';
  let filename = `ielts-reading-template.${format}`;

  if (format === 'json') {
    mime = 'application/json;charset=utf-8';
    content = JSON.stringify(
      {
        title: 'Sample IELTS Reading Passage',
        topic: 'Science & History',
        bandLevel: 'Band 7.0',
        paragraphs: [
          {
            id: 'A',
            text: 'Early navigators relied on celestial observations rather than magnetic compasses when crossing open oceans.',
          },
          {
            id: 'B',
            text: 'By the twelfth century, magnetized needles floating in water bowls enabled sailors to maintain course under overcast skies.',
          },
        ],
        questions: [
          {
            id: 'Q1',
            number: 1,
            type: 'True / False / Not Given',
            prompt: 'Early navigators used magnetic compasses before celestial observations.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            correctAnswer: 'FALSE',
            evidenceQuote:
              'Early navigators relied on celestial observations rather than magnetic compasses when crossing open oceans.',
            explanationVi: 'Đoạn A nói họ dựa vào quan sát thiên văn chứ không phải la bàn từ tính ("rather than magnetic compasses").',
            distractorsVi: 'Bẫy đảo ngược trình tự: câu hỏi có đủ từ khóa nhưng đảo ngược vai trò của hai phương pháp.',
          },
          {
            id: 'Q2',
            number: 2,
            type: 'Sentence Completion',
            wordLimit: 'ONE WORD ONLY',
            prompt: 'Floating magnetized needles helped sailors navigate even during ________ weather.',
            correctAnswer: 'overcast',
            evidenceQuote:
              'By the twelfth century, magnetized needles floating in water bowls enabled sailors to maintain course under overcast skies.',
            explanationVi: 'Đoạn B dùng cụm "under overcast skies" tương ứng với "during overcast weather".',
            distractorsVi: 'Bẫy từ loại: không điền "skies" vì câu hỏi đã có danh từ "weather" phía sau chỗ trống.',
          },
        ],
      },
      null,
      2
    );
  } else if (format === 'csv') {
    mime = 'text/csv;charset=utf-8';
    content = [
      'Title,Passage,Number,Type,WordLimit,Prompt,Options,Answer,EvidenceQuote,Explanation,Distractors',
      '"Sample IELTS Reading","[A] Early navigators relied on celestial observations rather than magnetic compasses when crossing open oceans.",1,"True / False / Not Given","","Early navigators used magnetic compasses first.","TRUE | FALSE | NOT GIVEN","FALSE","Early navigators relied on celestial observations rather than magnetic compasses when crossing open oceans.","Đoạn A nói họ dựa vào thiên văn thay vì la bàn từ tính.","Bẫy đảo ngược cụm rather than."',
    ].join('\n');
  } else {
    content = `# Sample IELTS Reading Passage
Topic: Science & History
Band: Band 7.0

## Passage
[A] Early navigators relied on celestial observations rather than magnetic compasses when crossing open oceans.

[B] By the twelfth century, magnetized needles floating in water bowls enabled sailors to maintain course under overcast skies.

## Questions
[Q1]
Type: True / False / Not Given
Prompt: Early navigators used magnetic compasses before celestial observations.
Options: TRUE | FALSE | NOT GIVEN
Answer: FALSE
Evidence: Early navigators relied on celestial observations rather than magnetic compasses when crossing open oceans.
Explanation: Đoạn A nói rõ họ dựa vào quan sát thiên văn chứ không phải la bàn từ tính ("rather than").
Distractors: Bẫy từ khóa đảo ngược thứ tự sự kiện.

[Q2]
Type: Sentence Completion
WordLimit: ONE WORD ONLY
Prompt: Floating magnetized needles helped sailors navigate even during ________ weather.
Answer: overcast
Evidence: By the twelfth century, magnetized needles floating in water bowls enabled sailors to maintain course under overcast skies.
Explanation: Cụm "under overcast skies" tương ứng với "during overcast weather".
Distractors: Không điền "skies" vì sau chỗ trống đã có danh từ "weather".
`;
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

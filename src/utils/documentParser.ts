import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  IELTS_QUESTION_TYPES,
  type PassageParagraph,
  type QuestionItem,
  type QuestionType,
  type ReadingTest,
} from '../types/ielts';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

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
    const wordLimit = getField(['WordLimit', 'Limit', 'Giới hạn từ']) || undefined;
    const optionsRaw = getField(['Options', 'Lựa chọn']);
    const answer = getField(['Answer', 'Đáp án']) || 'Chưa có đáp án';
    const explanationVi = getField(['Explanation', 'Giải thích']) || 'Chưa có giải thích chi tiết.';
    const distractorsVi = getField(['Distractors', 'Bẫy', 'Bẫy dễ chọn nhầm']) || 'Chưa có phân tích bẫy.';
    const evidenceQuote = getField(['Evidence', 'Dẫn chứng', 'Quote']).replace(/^["“]|["”]$/g, '');
    let paragraphId = getField(['Paragraph', 'Đoạn']) || undefined;

    let prompt = getField(['Prompt', 'Question', 'Câu hỏi']);
    if (!prompt) {
      // Take first line after [Q1] if no explicit Prompt: label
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

    if (!paragraphId && evidenceQuote) {
      paragraphId = findParagraphForQuote(paragraphs, evidenceQuote);
    }

    return {
      id: `Q${num}`,
      number: num,
      type: normalizeQuestionType(typeRaw),
      wordLimit,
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
    id: `custom-${Date.now()}`,
    title: titleMatch ? titleMatch[1].trim() : fallbackTitle,
    topic: topicMatch ? topicMatch[1].trim() : 'Imported Reading',
    bandLevel: bandMatch ? bandMatch[1].trim() : 'Custom',
    source: 'Tài liệu đã nhập',
    isCustom: true,
    paragraphs: paragraphs.length > 0 ? paragraphs : [{ id: 'A', text: rawText }],
    questions,
  };
}

function parseSpreadsheetBuffer(buffer: ArrayBuffer, fileName: string): ReadingTest {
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
    id: `custom-${Date.now()}`,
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
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ');
    pages.push(strings);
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
      id: `custom-${Date.now()}`,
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
    return parseSpreadsheetBuffer(buffer, file.name);
  }

  if (ext === 'docx') {
    const buffer = await file.arrayBuffer();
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

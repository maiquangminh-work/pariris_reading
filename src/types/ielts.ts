export const IELTS_QUESTION_TYPES = [
  'True / False / Not Given',
  'Yes / No / Not Given',
  'Multiple Choice',
  'Matching Headings',
  'Matching Information',
  'Matching Features',
  'Matching Sentence Endings',
  'Summary Completion',
  'Sentence Completion',
  'Note / Flow-chart Completion',
  'Short-answer Questions',
] as const;

export type QuestionType = (typeof IELTS_QUESTION_TYPES)[number];

export interface QuestionTypeMeta {
  type: QuestionType;
  shortLabel: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  dotColor: string;
  descriptionVi: string;
  supportsWordLimit: boolean;
}

export const QUESTION_TYPE_META: Record<QuestionType, QuestionTypeMeta> = {
  'True / False / Not Given': {
    type: 'True / False / Not Given',
    shortLabel: 'T / F / NG',
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-800',
    badgeBorder: 'border-sky-300',
    dotColor: 'bg-sky-500',
    descriptionVi: 'Đối chiếu thông tin thực tế trong bài đọc (Đúng / Sai / Không đề cập).',
    supportsWordLimit: false,
  },
  'Yes / No / Not Given': {
    type: 'Yes / No / Not Given',
    shortLabel: 'Y / N / NG',
    badgeBg: 'bg-indigo-100',
    badgeText: 'text-indigo-800',
    badgeBorder: 'border-indigo-300',
    dotColor: 'bg-indigo-500',
    descriptionVi: 'Đối chiếu quan điểm, thái độ của tác giả (Đồng ý / Trái ngược / Không nêu).',
    supportsWordLimit: false,
  },
  'Multiple Choice': {
    type: 'Multiple Choice',
    shortLabel: 'Multiple Choice',
    badgeBg: 'bg-violet-100',
    badgeText: 'text-violet-800',
    badgeBorder: 'border-violet-300',
    dotColor: 'bg-violet-500',
    descriptionVi: 'Chọn đáp án đúng nhất trong các lựa chọn A, B, C, D.',
    supportsWordLimit: false,
  },
  'Matching Headings': {
    type: 'Matching Headings',
    shortLabel: 'Matching Headings',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-800',
    badgeBorder: 'border-emerald-300',
    dotColor: 'bg-emerald-500',
    descriptionVi: 'Nối tiêu đề (Heading) phù hợp nhất với ý chính của từng đoạn văn.',
    supportsWordLimit: false,
  },
  'Matching Information': {
    type: 'Matching Information',
    shortLabel: 'Matching Info',
    badgeBg: 'bg-teal-100',
    badgeText: 'text-teal-800',
    badgeBorder: 'border-teal-300',
    dotColor: 'bg-teal-500',
    descriptionVi: 'Tìm đoạn văn chứa chi tiết cụ thể được hỏi.',
    supportsWordLimit: false,
  },
  'Matching Features': {
    type: 'Matching Features',
    shortLabel: 'Matching Features',
    badgeBg: 'bg-cyan-100',
    badgeText: 'text-cyan-800',
    badgeBorder: 'border-cyan-300',
    dotColor: 'bg-cyan-500',
    descriptionVi: 'Nối nhận định với tên nhà nghiên cứu, nhân vật, hoặc đối tượng tương ứng.',
    supportsWordLimit: false,
  },
  'Matching Sentence Endings': {
    type: 'Matching Sentence Endings',
    shortLabel: 'Sentence Endings',
    badgeBg: 'bg-fuchsia-100',
    badgeText: 'text-fuchsia-800',
    badgeBorder: 'border-fuchsia-300',
    dotColor: 'bg-fuchsia-500',
    descriptionVi: 'Hoàn thành vế đầu của câu bằng vế kết thúc phù hợp về nghĩa và ngữ pháp.',
    supportsWordLimit: false,
  },
  'Summary Completion': {
    type: 'Summary Completion',
    shortLabel: 'Summary',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900',
    badgeBorder: 'border-amber-300',
    dotColor: 'bg-amber-500',
    descriptionVi: 'Điền từ còn thiếu vào đoạn tóm tắt theo giới hạn số từ quy định.',
    supportsWordLimit: true,
  },
  'Sentence Completion': {
    type: 'Sentence Completion',
    shortLabel: 'Sentence',
    badgeBg: 'bg-orange-100',
    badgeText: 'text-orange-800',
    badgeBorder: 'border-orange-300',
    dotColor: 'bg-orange-500',
    descriptionVi: 'Điền từ từ bài đọc vào chỗ trống để hoàn thành câu đơn.',
    supportsWordLimit: true,
  },
  'Note / Flow-chart Completion': {
    type: 'Note / Flow-chart Completion',
    shortLabel: 'Note / Flow-chart',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-800',
    badgeBorder: 'border-rose-300',
    dotColor: 'bg-rose-500',
    descriptionVi: 'Điền từ vào ghi chú hệ thống hoặc sơ đồ quy trình theo giới hạn từ.',
    supportsWordLimit: true,
  },
  'Short-answer Questions': {
    type: 'Short-answer Questions',
    shortLabel: 'Short-answer',
    badgeBg: 'bg-lime-100',
    badgeText: 'text-lime-800',
    badgeBorder: 'border-lime-300',
    dotColor: 'bg-lime-500',
    descriptionVi: 'Trả lời câu hỏi ngắn gọn bằng từ/số trích từ bài đọc.',
    supportsWordLimit: true,
  },
};

export interface PassageParagraph {
  id: string; // e.g., 'A', 'B', 'C'
  text: string;
}

export interface QuestionItem {
  id: string; // e.g., 'Q1', 'Q2'
  number: number;
  type: QuestionType;
  wordLimit?: string; // e.g., 'NO MORE THAN TWO WORDS', 'ONE WORD ONLY'
  multiSelect?: number; // e.g., 2 for "Choose TWO letters, A-E"
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanationVi: string;
  distractorsVi: string;
  evidenceQuote: string; // Exact substring in the passage to highlight in #fbcfe8
  paragraphId?: string; // Optional hint e.g. 'A', 'B'
}

export interface ReadingTest {
  id: string;
  part?: 1 | 2 | 3;
  title: string;
  subtitle?: string;
  topic: string;
  bandLevel?: string;
  source?: string;
  isCustom?: boolean;
  paragraphs: PassageParagraph[];
  questions: QuestionItem[];
}

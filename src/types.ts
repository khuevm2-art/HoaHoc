export type RoleCode = 'ADMIN' | 'TEACHER' | 'STUDENT';
export type CognitiveLevel = 'BIET' | 'HIEU' | 'VAN_DUNG' | 'VAN_DUNG_CAO';
export type QuestionType = 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: RoleCode;
  role_name: string;
  class_code: string;
  status: string;
  avatar_color: string;
  phone?: string;
  bio?: string;
}

export interface ClassItem {
  id: number;
  name: string;
  code: string;
  join_code: string;
  subject_name: string;
  teacher_id: string | null;
  teacher_name: string;
  academic_year: string;
  description: string;
  status: string;
  student_count: number;
}

export interface ChapterItem {
  id: number;
  subject_id: number;
  order_index: number;
  code: string;
  title: string;
  description: string;
  cover_image: string;
  is_published: number;
  subject_name: string;
  section_count: number;
  exam_count: number;
  progress?: {
    percent_complete: number;
    last_section_id: number | null;
    total_study_seconds: number;
  };
}

export interface TheorySection {
  id: number;
  chapter_id: number;
  section_key: string;
  title: string;
  content: string;
  notes?: {
    type: 'warning' | 'tip';
    title: string;
    items: string[];
  }[];
  order_index: number;
  updated_at: string;
}

export interface ExamListItem {
  id: string | number;
  title: string;
  chapter_id: number;
  chapter_title: string;
  chapter_code: string;
  class_id: number | null;
  class_name: string | null;
  exam_mode: 'STANDARD' | 'PRACTICE';
  duration_minutes: number;
  max_attempts: number;
  release_policy: 'IMMEDIATE' | 'AFTER_CLOSE' | 'SCORE_ONLY';
  show_explanation_policy: 'IMMEDIATE' | 'MANUAL_TEACHER' | 'HIDDEN';
  status: string;
  due_at: string | null;
  question_count: number;
  attemptCount: number;
  inProgressAttemptId: number | null;
  firstScore: number | null;
  bestScore: number | null;
  latestScore: number | null;
  attempts: {
    id: number;
    attempt_number: number;
    total_score: number;
    part1_score: number;
    part2_score: number;
    part3_score: number;
    duration_seconds: number;
    submitted_at: string;
  }[];
}

export interface ActiveExamQuestion {
  exam_question_id: number;
  section_part: 1 | 2 | 3;
  order_index: number;
  max_score: number;
  question_type: QuestionType;
  cognitive_level: CognitiveLevel;
  prompt: string;
  options: { label: string; content: string }[];
  saved_answer: string;
  is_flagged: boolean;
}

export interface LibraryResource {
  id: string | number;
  chapter_id: number | null;
  chapter_title: string | null;
  subject_name: string;
  teacher_name: string;
  title: string;
  topic: string;
  resource_type: string;
  description: string;
  external_url: string;
  has_file: boolean;
  is_public: boolean;
  is_favorite: boolean;
  created_at: string;
}

export interface NotificationItem {
  id: number;
  user_id: string;
  title: string;
  body: string;
  type: string;
  link_view: string;
  is_read: number;
  created_at: string;
}

export const COGNITIVE_LABELS: Record<CognitiveLevel, string> = {
  BIET: 'Biết',
  HIEU: 'Hiểu',
  VAN_DUNG: 'Vận dụng',
  VAN_DUNG_CAO: 'Vận dụng cao',
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  MCQ: 'Trắc nghiệm 4 lựa chọn',
  TRUE_FALSE: 'Đúng / Sai (4 ý)',
  SHORT_ANSWER: 'Trả lời ngắn',
};

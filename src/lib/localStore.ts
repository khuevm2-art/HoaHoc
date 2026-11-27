import * as XLSX from 'xlsx';
import {
  gradeExamAttemptQuestions,
  STATIC_CHAPTERS,
  STATIC_EXAMS,
  STATIC_LIBRARY,
  STATIC_QUESTIONS,
  StaticQuestion,
} from '../data/chemistry_seed';
import { User } from '../types';

const STORAGE_KEY = 'studyhub_hoa12_local_v1';

interface LocalAttempt {
  id: number;
  exam_id: string;
  exam_title: string;
  chapter_id: number;
  attempt_number: number;
  status: 'IN_PROGRESS' | 'GRADED';
  total_score: number;
  part1_score: number;
  part2_score: number;
  part3_score: number;
  duration_seconds: number;
  cognitive_breakdown: Record<string, { total: number; correct: number; earned: number; max: number }>;
  answers_json: Record<string, { answerPayload?: string; isFlagged?: boolean }>;
  question_ids: number[];
  started_at: string;
  submitted_at: string | null;
}

interface LocalChapterProgress {
  chapter_id: number;
  completed_sections: number[];
  bookmarks: number[];
  percent_complete: number;
  total_study_seconds: number;
  last_section_id: number | null;
  scroll_offset: number;
  zoom_level: number;
}

interface LocalDailyActivity {
  activity_date: string;
  study_seconds: number;
  exams_completed: number;
  questions_answered: number;
}

interface LocalReminder {
  daily_goal_minutes: number;
  remind_time: string;
  inactive_days_threshold: number;
  is_enabled: boolean;
  target_chapter_id: number | null;
  target_exam_count: number;
  schedule_days: string[];
  browser_enabled: number;
}

interface LocalDatabase {
  profile: User;
  progress: Record<number, LocalChapterProgress>;
  daily: Record<string, LocalDailyActivity>;
  attempts: LocalAttempt[];
  nextAttemptId: number;
  favorites: string[];
  reminder: LocalReminder;
  highlights: Record<string, 'yellow' | 'blue' | 'rose'>;
  sectionNotes: Record<number, string>;
}

function getDefaultProfile(): User {
  return {
    id: 'local-student',
    email: 'hocsinh@thietbi',
    full_name: 'Học sinh Hóa học 12',
    role: 'STUDENT',
    role_name: 'Học sinh',
    class_code: '12A1',
    status: 'ACTIVE',
    avatar_color: '#1E40AF',
    phone: '',
    bio: 'Mục tiêu nắm vững 4 chuyên đề Hóa học 12 và đạt 9+ điểm luyện đề chuẩn.',
  };
}

function createInitialDb(): LocalDatabase {
  return {
    profile: getDefaultProfile(),
    progress: {},
    daily: {},
    attempts: [],
    nextAttemptId: 1,
    favorites: [],
    reminder: {
      daily_goal_minutes: 30,
      remind_time: '20:00',
      inactive_days_threshold: 2,
      is_enabled: true,
      target_chapter_id: 1,
      target_exam_count: 3,
      schedule_days: ['T2', 'T4', 'T6'],
      browser_enabled: 0,
    },
    highlights: {},
    sectionNotes: {},
  };
}

function loadDb(): LocalDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDb();
    const parsed = JSON.parse(raw);
    const base = createInitialDb();
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile || {}) },
      reminder: { ...base.reminder, ...(parsed.reminder || {}) },
      progress: parsed.progress || {},
      daily: parsed.daily || {},
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      nextAttemptId: Number(parsed.nextAttemptId || 1),
      highlights: parsed.highlights && typeof parsed.highlights === 'object' ? parsed.highlights : {},
      sectionNotes: parsed.sectionNotes && typeof parsed.sectionNotes === 'object' ? parsed.sectionNotes : {},
    };
  } catch {
    return createInitialDb();
  }
}

function saveDb(db: LocalDatabase): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getLocalUser(): User {
  return loadDb().profile;
}

export function resetLocalStore(): User {
  const fresh = createInitialDb();
  saveDb(fresh);
  return fresh.profile;
}

function getLocalDateIso(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function bumpDaily(db: LocalDatabase, secondsDelta: number, examsDelta: number, questionsDelta: number): void {
  const today = getLocalDateIso();
  const cur = db.daily[today] || {
    activity_date: today,
    study_seconds: 0,
    exams_completed: 0,
    questions_answered: 0,
  };
  db.daily[today] = {
    activity_date: today,
    study_seconds: cur.study_seconds + secondsDelta,
    exams_completed: cur.exams_completed + examsDelta,
    questions_answered: cur.questions_answered + questionsDelta,
  };
}

const questionMap = new Map<number, StaticQuestion>(STATIC_QUESTIONS.map((q) => [q.id, q]));

export async function handleLocalApi<T = any>(rawPath: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const [pathname, queryStr = ''] = rawPath.split('?');
  const qs = new URLSearchParams(queryStr);

  let body: any = {};
  if (typeof options.body === 'string' && options.body.trim()) {
    try {
      body = JSON.parse(options.body);
    } catch {
      body = {};
    }
  }

  const db = loadDb();

  // ==================== PROFILE ====================
  if (pathname === '/api/auth/profile' && method === 'PUT') {
    if (body.fullName !== undefined && String(body.fullName).trim()) {
      db.profile.full_name = String(body.fullName).trim();
    }
    if (body.classCode !== undefined) {
      db.profile.class_code = String(body.classCode).trim() || '12A1';
    }
    if (body.phone !== undefined) {
      db.profile.phone = String(body.phone).trim();
    }
    if (body.bio !== undefined) {
      db.profile.bio = String(body.bio).trim();
    }
    saveDb(db);
    return { user: db.profile } as T;
  }

  // ==================== CHAPTERS & THEORY PART A ====================
  if (pathname === '/api/chapters' && method === 'GET') {
    const chapters = STATIC_CHAPTERS.map((ch) => {
      const p = db.progress[ch.id];
      return {
        ...ch,
        exam_count: STATIC_EXAMS.filter((e) => e.chapter_id === ch.id).length,
        progress: p
          ? {
              percent_complete: p.percent_complete,
              last_section_id: p.last_section_id,
              total_study_seconds: p.total_study_seconds,
            }
          : { percent_complete: 0, last_section_id: null, total_study_seconds: 0 },
      };
    });
    return { chapters } as T;
  }

  const theoryMatch = pathname.match(/^\/api\/chapters\/(\d+)\/theory$/);
  if (theoryMatch && method === 'GET') {
    const chId = Number(theoryMatch[1]);
    const ch = STATIC_CHAPTERS.find((c) => c.id === chId);
    if (!ch) throw new Error('Không tìm thấy chương học.');
    const prog = db.progress[chId] || null;
    return {
      chapter: ch,
      sections: ch.sections,
      hasPartAPdf: true,
      progress: prog,
      highlights: db.highlights,
      sectionNotes: db.sectionNotes,
    } as T;
  }

  const progMatch = pathname.match(/^\/api\/chapters\/(\d+)\/progress$/);
  if (progMatch && method === 'PUT') {
    const chId = Number(progMatch[1]);
    const ch = STATIC_CHAPTERS.find((c) => c.id === chId);
    const totalSecs = ch?.sections.length || 3;
    const completedSections: number[] = Array.isArray(body.completedSections) ? body.completedSections : [];
    const bookmarks: number[] = Array.isArray(body.bookmarks) ? body.bookmarks : [];
    const delta = Number(body.studySecondsDelta || 0);
    const pct = Math.min(100, Math.round((completedSections.length / totalSecs) * 100));

    const prev = db.progress[chId];
    db.progress[chId] = {
      chapter_id: chId,
      completed_sections: completedSections,
      bookmarks,
      percent_complete: pct,
      total_study_seconds: (prev?.total_study_seconds || 0) + delta,
      last_section_id: body.lastSectionId ?? prev?.last_section_id ?? null,
      scroll_offset: Number(body.scrollOffset ?? prev?.scroll_offset ?? 0),
      zoom_level: Number(body.zoomLevel ?? prev?.zoom_level ?? 100),
    };

    if (body.highlights && typeof body.highlights === 'object') {
      db.highlights = { ...db.highlights, ...body.highlights };
      for (const [k, v] of Object.entries(db.highlights)) {
        if (!v) delete db.highlights[k];
      }
    }
    if (body.sectionNotes && typeof body.sectionNotes === 'object') {
      db.sectionNotes = { ...db.sectionNotes, ...body.sectionNotes };
    }

    if (delta > 0) {
      bumpDaily(db, delta, 0, 0);
    }
    saveDb(db);
    return { ok: true, percent_complete: pct } as T;
  }

  if (pathname === '/api/theory/annotations' && method === 'PUT') {
    if (body.highlights && typeof body.highlights === 'object') {
      db.highlights = body.highlights;
    }
    if (body.sectionNotes && typeof body.sectionNotes === 'object') {
      db.sectionNotes = body.sectionNotes;
    }
    saveDb(db);
    return { ok: true } as T;
  }

  // ==================== EXAMS & ATTEMPTS ====================
  if (pathname === '/api/student/exams' && method === 'GET') {
    const exams = STATIC_EXAMS.map((ex) => {
      const ch = STATIC_CHAPTERS.find((c) => c.id === ex.chapter_id);
      const attempts = db.attempts.filter((a) => a.exam_id === ex.id);
      const submitted = attempts.filter((a) => a.status !== 'IN_PROGRESS');
      const inProg = attempts.find((a) => a.status === 'IN_PROGRESS');
      const scores = submitted.map((a) => a.total_score);

      return {
        id: ex.id,
        title: ex.title,
        chapter_id: ex.chapter_id,
        chapter_title: ch?.title || 'Hóa học 12',
        chapter_code: ch?.code || 'HOA12',
        class_id: 1,
        class_name: db.profile.class_code,
        exam_mode: ex.exam_mode,
        duration_minutes: ex.duration_minutes,
        max_attempts: ex.max_attempts,
        release_policy: ex.release_policy,
        show_explanation_policy: ex.show_explanation_policy,
        status: ex.status,
        due_at: null,
        question_count: ex.question_ids.length,
        attemptCount: submitted.length,
        inProgressAttemptId: inProg ? inProg.id : null,
        firstScore: scores.length > 0 ? scores[0] : null,
        bestScore: scores.length > 0 ? Math.max(...scores) : null,
        latestScore: scores.length > 0 ? scores[scores.length - 1] : null,
        attempts: submitted.map((a) => ({
          id: a.id,
          attempt_number: a.attempt_number,
          total_score: a.total_score,
          part1_score: a.part1_score,
          part2_score: a.part2_score,
          part3_score: a.part3_score,
          duration_seconds: a.duration_seconds,
          submitted_at: a.submitted_at || '',
        })),
      };
    });
    return { exams } as T;
  }

  const startExamMatch = pathname.match(/^\/api\/student\/exams\/([^/]+)\/start$/);
  if (startExamMatch && method === 'POST') {
    const examId = decodeURIComponent(startExamMatch[1]);
    const exam = STATIC_EXAMS.find((e) => e.id === examId);
    if (!exam) throw new Error('Không tìm thấy bài kiểm tra.');

    const existingAttempts = db.attempts.filter((a) => a.exam_id === exam.id);
    let attempt = existingAttempts.find((a) => a.status === 'IN_PROGRESS');

    if (!attempt) {
      attempt = {
        id: db.nextAttemptId++,
        exam_id: exam.id,
        exam_title: exam.title,
        chapter_id: exam.chapter_id,
        attempt_number: existingAttempts.length + 1,
        status: 'IN_PROGRESS',
        total_score: 0,
        part1_score: 0,
        part2_score: 0,
        part3_score: 0,
        duration_seconds: 0,
        cognitive_breakdown: {},
        answers_json: {},
        question_ids: exam.question_ids,
        started_at: new Date().toISOString(),
        submitted_at: null,
      };
      db.attempts.push(attempt);
      saveDb(db);
    }

    const questions = attempt.question_ids
      .map((id, idx) => {
        const q = questionMap.get(id);
        if (!q) return null;
        const part: 1 | 2 | 3 = q.question_type === 'MCQ' ? 1 : q.question_type === 'TRUE_FALSE' ? 2 : 3;
        const maxScore = part === 1 ? 0.25 : part === 2 ? 1.0 : 0.25;
        const saved = attempt!.answers_json[String(q.id)];
        return {
          exam_question_id: q.id,
          section_part: part,
          order_index: idx + 1,
          max_score: maxScore,
          question_type: q.question_type,
          cognitive_level: q.cognitive_level,
          prompt: q.prompt,
          options: q.options,
          saved_answer: saved?.answerPayload || '',
          is_flagged: Boolean(saved?.isFlagged),
        };
      })
      .filter(Boolean);

    const elapsedSec = Math.max(0, Math.floor((Date.now() - new Date(attempt.started_at).getTime()) / 1000));
    const remainingSec = Math.max(60, exam.duration_minutes * 60 - elapsedSec);

    const ch = STATIC_CHAPTERS.find((c) => c.id === exam.chapter_id);
    return {
      exam: {
        id: exam.id,
        title: exam.title,
        chapter_title: ch?.title || 'Hóa học 12',
        duration_minutes: exam.duration_minutes,
        exam_mode: exam.exam_mode,
      },
      attempt: {
        id: attempt.id,
        attempt_number: attempt.attempt_number,
        variant_index: ((attempt.attempt_number - 1) % 4) + 1,
        remaining_seconds: remainingSec,
      },
      questions,
    } as T;
  }

  const saveAnsMatch = pathname.match(/^\/api\/attempts\/(\d+)\/answer$/);
  if (saveAnsMatch && method === 'POST') {
    const attId = Number(saveAnsMatch[1]);
    const att = db.attempts.find((a) => a.id === attId);
    if (att && att.status === 'IN_PROGRESS') {
      att.answers_json[String(body.examQuestionId)] = {
        answerPayload: body.answerPayload ?? body.answerText ?? '',
        isFlagged: Boolean(body.isFlagged),
      };
      saveDb(db);
    }
    return { ok: true } as T;
  }

  const submitMatch = pathname.match(/^\/api\/attempts\/(\d+)\/submit$/);
  if (submitMatch && method === 'POST') {
    const attId = Number(submitMatch[1]);
    const att = db.attempts.find((a) => a.id === attId);
    if (!att) throw new Error('Không tìm thấy lượt làm bài.');
    if (att.status !== 'IN_PROGRESS') return { attempt: att } as T;

    const exam = STATIC_EXAMS.find((e) => e.id === att.exam_id);
    const answersMap: Record<number, string> = {};
    if (Array.isArray(body.answers)) {
      for (const item of body.answers) {
        const eqId = Number(item.examQuestionId);
        answersMap[eqId] = String(item.answerPayload || '');
        att.answers_json[String(eqId)] = {
          answerPayload: String(item.answerPayload || ''),
          isFlagged: Boolean(item.isFlagged),
        };
      }
    } else {
      for (const [k, v] of Object.entries(att.answers_json)) {
        answersMap[Number(k)] = String(v?.answerPayload || '');
      }
    }

    const examQs = att.question_ids.map((id) => questionMap.get(id)).filter(Boolean) as StaticQuestion[];
    const graded = gradeExamAttemptQuestions(examQs, answersMap, exam?.exam_mode || 'STANDARD');
    const durSec =
      Number(body.durationSeconds) ||
      Math.max(10, Math.floor((Date.now() - new Date(att.started_at).getTime()) / 1000));

    att.status = 'GRADED';
    att.total_score = graded.total_score;
    att.part1_score = graded.part1_score;
    att.part2_score = graded.part2_score;
    att.part3_score = graded.part3_score;
    att.duration_seconds = durSec;
    att.cognitive_breakdown = graded.cognitive_breakdown;
    att.submitted_at = new Date().toISOString();

    bumpDaily(db, Math.min(durSec, 3600), 1, examQs.length);
    saveDb(db);
    return { attempt: att } as T;
  }

  const resultMatch = pathname.match(/^\/api\/attempts\/(\d+)\/result$/);
  if (resultMatch && method === 'GET') {
    const attId = Number(resultMatch[1]);
    const att = db.attempts.find((a) => a.id === attId);
    if (!att) throw new Error('Không tìm thấy kết quả bài làm.');

    const exam = STATIC_EXAMS.find((e) => e.id === att.exam_id);
    const examQs = att.question_ids.map((id) => questionMap.get(id)).filter(Boolean) as StaticQuestion[];
    const answersMap: Record<number, string> = {};
    for (const [k, v] of Object.entries(att.answers_json)) {
      answersMap[Number(k)] = String(v?.answerPayload || '');
    }
    const graded = gradeExamAttemptQuestions(examQs, answersMap, exam?.exam_mode || 'STANDARD');
    const history = db.attempts
      .filter((a) => a.exam_id === att.exam_id && a.status !== 'IN_PROGRESS')
      .map((a) => ({
        id: a.id,
        attempt_number: a.attempt_number,
        total_score: a.total_score,
        submitted_at: a.submitted_at,
      }));

    const ch = STATIC_CHAPTERS.find((c) => c.id === att.chapter_id);
    const unansweredCount = graded.itemResults.filter(
      (ir) => !ir.student_answer || !ir.student_answer.trim() || ir.student_answer.trim() === '{}'
    ).length;
    const wrongCount = Math.max(0, examQs.length - graded.correctCount - unansweredCount);

    return {
      attempt: {
        ...att,
        chapter_title: ch?.title || 'Hóa học 12',
        student_name: db.profile.full_name,
        correct_count: graded.correctCount,
        wrong_count: wrongCount,
        unanswered_count: unansweredCount,
        total_questions: examQs.length,
        cognitive_breakdown: att.cognitive_breakdown || graded.cognitive_breakdown,
        cognitive_breakdown_json: JSON.stringify(att.cognitive_breakdown || graded.cognitive_breakdown),
      },
      policy: {
        canViewAnswers: true,
        canViewExplanations: true,
        canSeeAnswers: true,
        canSeeExplanation: true,
      },
      items: graded.itemResults.map((ir, idx) => ({
        exam_question_id: ir.question.id,
        order_index: idx + 1,
        section_part: ir.section_part,
        question_type: ir.question.question_type,
        cognitive_level: ir.question.cognitive_level,
        prompt: ir.question.prompt,
        options: ir.question.options,
        max_score: ir.max_score,
        student_answer: ir.student_answer,
        is_correct: ir.is_correct,
        score_awarded: ir.score_awarded,
        correct_answer: ir.question.correct_answer,
        explanation: ir.question.explanation,
      })),
      history,
    } as T;
  }

  // ==================== DASHBOARD, ANALYTICS, ACTIVITY, REMINDERS ====================
  if (pathname === '/api/student/activity/ping' && method === 'POST') {
    const sec = Math.min(300, Math.max(10, Number(body.seconds || 60)));
    bumpDaily(db, sec, 0, 0);
    saveDb(db);
    return { ok: true } as T;
  }

  if (pathname === '/api/student/dashboard' && method === 'GET') {
    const progList = Object.values(db.progress);
    const submittedAtts = db.attempts.filter((a) => a.status !== 'IN_PROGRESS').reverse();
    const dailyList = Object.values(db.daily);

    const studiedCount = progList.filter((p) => p.percent_complete > 0 || p.total_study_seconds > 0).length;
    const totalStudySeconds = dailyList.reduce((s, r) => s + r.study_seconds, 0);
    const totalQuestionsAnswered = dailyList.reduce((s, r) => s + r.questions_answered, 0);
    const scores = submittedAtts.map((a) => a.total_score);
    const avgScore = scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100 : 0;
    const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
    const avgPct =
      progList.length > 0
        ? Math.round(progList.reduce((s, p) => s + p.percent_complete, 0) / STATIC_CHAPTERS.length)
        : 0;

    const activeDates = new Set(
      dailyList.filter((d) => d.study_seconds > 0 || d.exams_completed > 0).map((d) => d.activity_date)
    );
    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 30; i++) {
      const iso = getLocalDateIso(cursor);
      if (activeDates.has(iso)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else if (i === 0) {
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    return {
      kpis: {
        chaptersStudied: studiedCount,
        totalChapters: STATIC_CHAPTERS.length,
        examsCompleted: submittedAtts.length,
        totalStudyMinutes: Math.round(totalStudySeconds / 60),
        avgScore,
        highestScore,
        streakDays: streak,
        planCompletionPct: avgPct,
        questionsAnswered: totalQuestionsAnswered,
      },
      recentAttempts: submittedAtts.slice(0, 6).map((a) => ({
        ...a,
        correct_count: Object.values(a.cognitive_breakdown || {}).reduce((acc, v) => acc + Number(v?.correct || 0), 0),
      })),
    } as T;
  }

  if (pathname === '/api/student/analytics' && method === 'GET') {
    const range = qs.get('range') || 'this_week';
    const now = new Date();
    let startDate = new Date(now);
    let endDate = new Date(now);

    if (range === 'this_week') {
      const day = now.getDay() || 7;
      startDate.setDate(now.getDate() - (day - 1));
    } else if (range === 'last_week') {
      const day = now.getDay() || 7;
      startDate.setDate(now.getDate() - (day - 1) - 7);
      endDate.setDate(now.getDate() - day);
    } else if (range === 'this_month') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (range === 'last_month') {
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0);
    } else if (range === 'custom' && qs.get('from') && qs.get('to')) {
      startDate = new Date(String(qs.get('from')));
      endDate = new Date(String(qs.get('to')));
    }

    const fromIso = getLocalDateIso(startDate);
    const toIso = getLocalDateIso(endDate);
    const submittedAtts = db.attempts.filter((a) => a.status !== 'IN_PROGRESS');

    const cogTotals: Record<string, { total: number; correct: number; earned: number; max: number }> = {
      BIET: { total: 0, correct: 0, earned: 0, max: 0 },
      HIEU: { total: 0, correct: 0, earned: 0, max: 0 },
      VAN_DUNG: { total: 0, correct: 0, earned: 0, max: 0 },
      VAN_DUNG_CAO: { total: 0, correct: 0, earned: 0, max: 0 },
    };

    const scoreByDate = new Map<string, number[]>();
    for (const a of submittedAtts) {
      const dt = String(a.submitted_at || '').slice(0, 10);
      if (dt) {
        if (!scoreByDate.has(dt)) scoreByDate.set(dt, []);
        scoreByDate.get(dt)!.push(a.total_score);
      }
      for (const k of Object.keys(cogTotals)) {
        const b = a.cognitive_breakdown?.[k];
        if (b) {
          cogTotals[k].total += b.total || 0;
          cogTotals[k].correct += b.correct || 0;
          cogTotals[k].earned += b.earned || 0;
          cogTotals[k].max += b.max || 0;
        }
      }
    }

    const daily = Object.values(db.daily)
      .filter((d) => d.activity_date >= fromIso && d.activity_date <= toIso)
      .sort((a, b) => a.activity_date.localeCompare(b.activity_date))
      .map((d) => {
        const scores = scoreByDate.get(d.activity_date) || [];
        const avg = scores.length > 0 ? Math.round((scores.reduce((x, y) => x + y, 0) / scores.length) * 100) / 100 : 0;
        return { ...d, avg_score: avg };
      });

    const chapters = STATIC_CHAPTERS.map((c) => {
      const p = db.progress[c.id];
      return {
        id: c.id,
        title: c.title,
        percent_complete: p?.percent_complete || 0,
        total_study_seconds: p?.total_study_seconds || 0,
      };
    });

    const allHistory = Object.values(db.daily)
      .sort((a, b) => b.activity_date.localeCompare(a.activity_date))
      .slice(0, 60);

    return {
      range: { from: fromIso, to: toIso, mode: range },
      daily,
      attempts: submittedAtts,
      cognitive: cogTotals,
      chapters,
      history: allHistory,
    } as T;
  }

  if (pathname === '/api/student/reminders' && method === 'GET') {
    const doneIds = new Set(db.attempts.filter((a) => a.status !== 'IN_PROGRESS').map((a) => a.exam_id));
    const pendingCount = STATIC_EXAMS.filter((e) => !doneIds.has(e.id)).length;
    const alerts = [];
    if (pendingCount > 0) {
      alerts.push({
        title: `Còn ${pendingCount} đề Hóa 12 chưa hoàn thành`,
        detail: 'Hãy dành thời gian luyện đề chuẩn 28 câu để hệ thống đánh giá năng lực trên thiết bị này.',
        message: `Bạn còn ${pendingCount} bài kiểm tra Hóa học 12 chưa làm.`,
        targetView: 'exams',
      });
    }
    return {
      reminder: {
        ...db.reminder,
        target_minutes: db.reminder.daily_goal_minutes,
      },
      alerts,
    } as T;
  }

  if (pathname === '/api/student/reminders' && method === 'PUT') {
    db.reminder = {
      ...db.reminder,
      daily_goal_minutes: Number(body.target_minutes ?? body.daily_goal_minutes ?? db.reminder.daily_goal_minutes),
      remind_time: String(body.remind_time || db.reminder.remind_time),
      inactive_days_threshold: Number(body.inactive_days_threshold ?? db.reminder.inactive_days_threshold),
      is_enabled: body.is_enabled !== false,
      target_chapter_id: body.target_chapter_id !== undefined ? body.target_chapter_id : db.reminder.target_chapter_id,
      target_exam_count: Number(body.target_exam_count ?? db.reminder.target_exam_count),
      schedule_days: Array.isArray(body.schedule_days) ? body.schedule_days : db.reminder.schedule_days,
      browser_enabled: Number(body.browser_enabled ?? db.reminder.browser_enabled),
    };
    saveDb(db);
    return { ok: true } as T;
  }

  // ==================== LIBRARY ====================
  if (pathname === '/api/library' && method === 'GET') {
    const q = (qs.get('q') || '').trim().toLowerCase();
    const chFilter = qs.get('chapterId') ? Number(qs.get('chapterId')) : null;
    const typeFilter = qs.get('resourceType') || '';
    const favSet = new Set(db.favorites);

    const resources = STATIC_LIBRARY.map((item) => ({
      ...item,
      is_favorite: favSet.has(String(item.id)),
    })).filter((r) => {
      if (chFilter && r.chapter_id !== chFilter) return false;
      if (typeFilter && r.resource_type !== typeFilter) return false;
      if (q && !`${r.title} ${r.topic} ${r.description}`.toLowerCase().includes(q)) return false;
      return true;
    });

    return { resources } as T;
  }

  const favMatch = pathname.match(/^\/api\/library\/([^/]+)\/favorite$/);
  if (favMatch && method === 'POST') {
    const resId = decodeURIComponent(favMatch[1]);
    const idx = db.favorites.indexOf(resId);
    let isFav = false;
    if (idx >= 0) {
      db.favorites.splice(idx, 1);
    } else {
      db.favorites.push(resId);
      isFav = true;
    }
    saveDb(db);
    return { is_favorite: isFav } as T;
  }

  return {} as T;
}

export async function handleLocalBlob(rawPath: string): Promise<Blob> {
  const [pathname] = rawPath.split('?');

  const partAMatch = pathname.match(/^\/api\/chapters\/(\d+)\/part-a-pdf$/);
  if (partAMatch) {
    const chId = Number(partAMatch[1]);
    const ch = STATIC_CHAPTERS.find((c) => c.id === chId);
    if (!ch) throw new Error('Không tìm thấy tài liệu Phần A.');
    const res = await fetch(ch.part_a_pdf_url);
    if (!res.ok) throw new Error('Không tải được file PDF Phần A.');
    return await res.blob();
  }

  const libDlMatch = pathname.match(/^\/api\/library\/([^/]+)\/download$/);
  if (libDlMatch) {
    const id = decodeURIComponent(libDlMatch[1]);
    const item = STATIC_LIBRARY.find((l) => String(l.id) === id);
    if (item?.external_url) {
      const res = await fetch(item.external_url);
      if (res.ok) return await res.blob();
    }
    throw new Error('Không tìm thấy tệp tài liệu.');
  }

  if (pathname === '/api/student/export-excel') {
    const db = loadDb();
    const rows = db.attempts
      .filter((a) => a.status !== 'IN_PROGRESS')
      .map((a, i) => ({
        STT: i + 1,
        'Họ và tên': db.profile.full_name,
        Lớp: db.profile.class_code,
        'Đề kiểm tra': a.exam_title,
        'Lần làm': a.attempt_number,
        'Điểm Phần I': a.part1_score,
        'Điểm Phần II': a.part2_score,
        'Điểm Phần III': a.part3_score,
        'Tổng điểm': a.total_score,
        'Thời gian (giây)': a.duration_seconds,
        'Thời điểm nộp': a.submitted_at,
      }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(
      rows.length > 0 ? rows : [{ 'Thông báo': 'Chưa có bài kiểm tra nào được hoàn thành trên thiết bị này.' }]
    );
    XLSX.utils.book_append_sheet(wb, ws, 'KetQua_HoaHoc12');
    const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
    return new Blob([buf], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
  }

  throw new Error('Không hỗ trợ tải tệp cho đường dẫn này.');
}

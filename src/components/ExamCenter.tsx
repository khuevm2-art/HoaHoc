import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  History,
  Lock,
  Play,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../api';
import { ActiveExamQuestion, COGNITIVE_LABELS, CognitiveLevel, ExamListItem } from '../types';
import { ChemistryInline, ChemistryText } from './ChemistryText';
import { LineChart } from './Charts';

interface Props {
  initialExamId?: string | number;
}

export const ExamCenter: React.FC<Props> = ({ initialExamId }) => {
  const [exams, setExams] = useState<ExamListItem[]>([]);
  const [phase, setPhase] = useState<'list' | 'taking' | 'result'>('list');
  const [activeExam, setActiveExam] = useState<any>(null);
  const [attemptMeta, setAttemptMeta] = useState<any>(null);
  const [questions, setQuestions] = useState<ActiveExamQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flags, setFlags] = useState<Record<number, boolean>>({});
  const [remainingSec, setRemainingSec] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitWarning, setShowSubmitWarning] = useState(false);
  const [resultData, setResultData] = useState<any>(null);
  const [error, setError] = useState('');

  const loadExams = () => {
    apiFetch<{ exams: ExamListItem[] }>('/api/student/exams')
      .then((res) => setExams(res.exams || []))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    loadExams();
  }, []);

  useEffect(() => {
    if (initialExamId && exams.length > 0 && phase === 'list') {
      startOrResumeExam(initialExamId);
    }
  }, [initialExamId, exams.length]);

  const startOrResumeExam = async (examId: string | number) => {
    setError('');
    try {
      const data = await apiFetch<any>(`/api/student/exams/${examId}/start`, { method: 'POST' });
      setActiveExam(data.exam);
      setAttemptMeta(data.attempt);
      setQuestions(data.questions);
      const initAns: Record<number, string> = {};
      const initFlag: Record<number, boolean> = {};
      for (const q of data.questions) {
        if (q.saved_answer) initAns[q.exam_question_id] = q.saved_answer;
        if (q.is_flagged) initFlag[q.exam_question_id] = true;
      }
      setAnswers(initAns);
      setFlags(initFlag);
      setRemainingSec(data.attempt.remaining_seconds);
      setCurrentIdx(0);
      setShowSubmitWarning(false);
      setPhase('taking');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const viewResult = async (attemptId: number) => {
    setError('');
    try {
      const data = await apiFetch(`/api/attempts/${attemptId}/result`);
      setResultData(data);
      setPhase('result');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAnswerChange = async (eqId: number, payload: string, nextFlag?: boolean) => {
    const updatedAns = { ...answers, [eqId]: payload };
    setAnswers(updatedAns);
    const flagVal = nextFlag !== undefined ? nextFlag : Boolean(flags[eqId]);
    if (nextFlag !== undefined) {
      setFlags({ ...flags, [eqId]: nextFlag });
    }
    if (attemptMeta?.id) {
      apiFetch(`/api/attempts/${attemptMeta.id}/answer`, {
        method: 'POST',
        body: JSON.stringify({ examQuestionId: eqId, answerPayload: payload, isFlagged: flagVal }),
      }).catch(() => {});
    }
  };

  const toggleFlag = (eqId: number) => {
    const next = !flags[eqId];
    setFlags({ ...flags, [eqId]: next });
    if (attemptMeta?.id) {
      apiFetch(`/api/attempts/${attemptMeta.id}/answer`, {
        method: 'POST',
        body: JSON.stringify({
          examQuestionId: eqId,
          answerPayload: answers[eqId] || '',
          isFlagged: next,
        }),
      }).catch(() => {});
    }
  };

  const submitExam = async (autoSubmitted = false) => {
    if (!attemptMeta?.id || submitting) return;
    setSubmitting(true);
    try {
      const batch = questions.map((q) => ({
        examQuestionId: q.exam_question_id,
        answerPayload: answers[q.exam_question_id] || '',
        isFlagged: Boolean(flags[q.exam_question_id]),
      }));
      await apiFetch(`/api/attempts/${attemptMeta.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ autoSubmitted, answers: batch }),
      });
      await viewResult(attemptMeta.id);
      loadExams();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
      setShowSubmitWarning(false);
    }
  };

  // Countdown timer & auto-submit on expiry
  useEffect(() => {
    if (phase !== 'taking') return;
    if (remainingSec <= 0) {
      submitExam(true);
      return;
    }
    const id = setInterval(() => {
      setRemainingSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, remainingSec]);

  const isAnswered = (q: ActiveExamQuestion) => {
    const raw = answers[q.exam_question_id] || '';
    if (!raw.trim()) return false;
    if (q.question_type === 'TRUE_FALSE') {
      try {
        const obj = JSON.parse(raw);
        return Object.keys(obj).length > 0;
      } catch {
        return false;
      }
    }
    return true;
  };

  const answeredCount = questions.filter(isAnswered).length;
  const unansweredCount = questions.length - answeredCount;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // ==================== EXAM LIST ====================
  if (phase === 'list') {
    return (
      <div className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Bài kiểm tra & Luyện đề Hóa học 12</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cấu trúc chuẩn 28 câu (10 điểm): Phần I (18 TN · 4,5đ) · Phần II (4 Đúng/Sai · 4,0đ) · Phần III (6 Trả lời ngắn · 1,5đ)
            </p>
          </div>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((ex) => {
            const limitReached = ex.max_attempts > 0 && ex.attemptCount >= ex.max_attempts;
            return (
              <div key={ex.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                    <span className="font-medium text-[#0284C7]">{ex.chapter_title}</span>
                    <span className="font-mono">
                      {ex.exam_mode === 'STANDARD' ? 'Chuẩn 28 câu · 10đ' : `Luyện tập · ${ex.question_count} câu`}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{ex.title}</h3>
                  <div className="text-xs text-slate-500 mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                    <span>Thời gian: {ex.duration_minutes} phút</span>
                    <span>·</span>
                    <span>
                      Số lần làm: {ex.attemptCount}
                      {ex.max_attempts > 0 ? `/${ex.max_attempts}` : ' (Không giới hạn)'}
                    </span>
                  </div>

                  {ex.attemptCount > 0 && (
                    <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-3 gap-2 text-center">
                      <div>
                        <div className="text-[11px] text-slate-500">Lần đầu</div>
                        <div className="font-mono font-bold text-sm text-slate-800">{ex.firstScore}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500">Cao nhất</div>
                        <div className="font-mono font-bold text-sm text-emerald-700">{ex.bestScore}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500">Gần nhất</div>
                        <div className="font-mono font-bold text-sm text-[#1E40AF]">{ex.latestScore}</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    {ex.attempts.length > 0 && (
                      <button
                        onClick={() => viewResult(ex.attempts[ex.attempts.length - 1].id)}
                        className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                      >
                        <History className="w-3.5 h-3.5" /> Xem kết quả gần nhất
                      </button>
                    )}
                  </div>
                  <button
                    disabled={limitReached || ex.status === 'CLOSED'}
                    onClick={() => startOrResumeExam(ex.id)}
                    className="px-4 py-2 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 disabled:opacity-45"
                  >
                    {ex.inProgressAttemptId ? (
                      <>
                        <Play className="w-3.5 h-3.5" /> Tiếp tục làm bài
                      </>
                    ) : ex.attemptCount > 0 ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" /> Làm lại bài
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> Bắt đầu làm bài
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== EXAM TAKING ====================
  if (phase === 'taking' && questions.length > 0) {
    const q = questions[currentIdx];
    const pct = Math.round((answeredCount / questions.length) * 100);
    const tfVal: Record<string, string> = (() => {
      if (q.question_type !== 'TRUE_FALSE') return {};
      try {
        return JSON.parse(answers[q.exam_question_id] || '{}');
      } catch {
        return {};
      }
    })();

    const partTitle =
      q.section_part === 1
        ? 'PHẦN I. Trắc nghiệm nhiều phương án lựa chọn (0,25 điểm/câu)'
        : q.section_part === 2
        ? 'PHẦN II. Trắc nghiệm Đúng – Sai (tối đa 1,0 điểm/câu)'
        : 'PHẦN III. Trắc nghiệm Trả lời ngắn (0,25 điểm/câu)';

    return (
      <div className="space-y-4">
        {/* Top Exam Header */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 sticky top-2 z-20 shadow-xs">
          <div>
            <div className="text-xs font-medium text-[#0284C7]">
              {activeExam?.chapter_title} · Lần #{attemptMeta?.attempt_number} · Mã đề 0{attemptMeta?.variant_index}
            </div>
            <h2 className="text-base font-bold text-slate-900">{activeExam?.title}</h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block w-36">
              <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                <span>Tiến độ</span>
                <span className="font-mono font-semibold text-slate-800">
                  {answeredCount}/{questions.length} ({pct}%)
                </span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#1E40AF] transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div
              className={`px-3 py-1.5 rounded-lg border font-mono text-sm font-bold tabular-nums flex items-center gap-1.5 ${
                remainingSec <= 180
                  ? 'border-red-300 bg-red-50 text-red-700'
                  : 'border-slate-200 bg-slate-50 text-slate-900'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatTimer(remainingSec)}
            </div>

            <button
              onClick={() => {
                if (unansweredCount > 0) setShowSubmitWarning(true);
                else submitExam(false);
              }}
              disabled={submitting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Nộp bài
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Question Area */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between min-h-[420px]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-semibold text-[#1E40AF]">{partTitle}</span>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Câu {q.order_index}/{questions.length} · Mức độ: {COGNITIVE_LABELS[q.cognitive_level]} · Tối đa{' '}
                    {q.max_score} điểm
                  </div>
                </div>
                <button
                  onClick={() => toggleFlag(q.exam_question_id)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 ${
                    flags[q.exam_question_id]
                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {flags[q.exam_question_id] ? 'Đã đánh dấu xem lại' : 'Đánh dấu xem lại'}
                </button>
              </div>

              <ChemistryText text={q.prompt} className="text-[15px] text-slate-900 font-medium mb-5" />

              {q.question_type === 'MCQ' && (
                <div className="space-y-2.5">
                  {q.options.map((opt) => {
                    const selected = (answers[q.exam_question_id] || '') === opt.label;
                    return (
                      <label
                        key={opt.label}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                          selected
                            ? 'border-[#1E40AF] bg-blue-50/70'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q_${q.exam_question_id}`}
                          checked={selected}
                          onChange={() => handleAnswerChange(q.exam_question_id, opt.label)}
                          className="mt-1 text-[#1E40AF]"
                        />
                        <span className="font-mono font-bold text-sm text-slate-800 w-5 shrink-0">{opt.label}.</span>
                        <span className="text-[14.5px] leading-relaxed text-slate-800">
                          <ChemistryInline text={opt.content} highlightImportant={false} />
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              {q.question_type === 'TRUE_FALSE' && (
                <div className="space-y-3">
                  {q.options.map((stmt) => {
                    const cur = tfVal[stmt.label] || '';
                    return (
                      <div key={stmt.label} className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="text-[14.5px] leading-relaxed text-slate-800 flex-1">
                          <span className="font-mono font-bold mr-2">{stmt.label})</span>
                          <ChemistryInline text={stmt.content} highlightImportant={false} />
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {(['D', 'S'] as const).map((choice) => (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => {
                                const nextObj = { ...tfVal, [stmt.label]: choice };
                                handleAnswerChange(q.exam_question_id, JSON.stringify(nextObj));
                              }}
                              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                                cur === choice
                                  ? choice === 'D'
                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                    : 'border-red-600 bg-red-600 text-white'
                                  : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {choice === 'D' ? 'Đúng' : 'Sai'}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {q.question_type === 'SHORT_ANSWER' && (
                <div className="max-w-sm">
                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Nhập đáp án số của bạn (hỗ trợ cả dấu phẩy "," hoặc dấu chấm "."):
                  </label>
                  <input
                    type="text"
                    value={answers[q.exam_question_id] || ''}
                    onChange={(e) => handleAnswerChange(q.exam_question_id, e.target.value)}
                    placeholder="Ví dụ: 12,5 hoặc 40"
                    className="w-full px-4 py-3 text-base font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20 focus:border-[#1E40AF]"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-100">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Câu trước
              </button>
              <button
                disabled={currentIdx >= questions.length - 1}
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="px-4 py-2 bg-[#1E40AF] text-white rounded-lg text-xs font-medium hover:bg-[#1E3A8A] disabled:opacity-40 inline-flex items-center gap-1"
              >
                Câu tiếp theo <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Question Navigator */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 h-fit space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Bảng câu hỏi ({questions.length} câu)</h3>
            {[1, 2, 3].map((part) => {
              const partQs = questions.filter((x) => x.section_part === part);
              if (partQs.length === 0) return null;
              return (
                <div key={part}>
                  <div className="text-[11px] font-semibold text-slate-500 mb-2">
                    {part === 1 ? 'Phần I · Nhiều lựa chọn' : part === 2 ? 'Phần II · Đúng / Sai' : 'Phần III · Trả lời ngắn'}
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {partQs.map((item) => {
                      const idx = questions.findIndex((x) => x.exam_question_id === item.exam_question_id);
                      const active = idx === currentIdx;
                      const done = isAnswered(item);
                      const flagged = Boolean(flags[item.exam_question_id]);
                      return (
                        <button
                          key={item.exam_question_id}
                          onClick={() => setCurrentIdx(idx)}
                          className={`h-8 rounded-md text-xs font-mono font-semibold border transition relative ${
                            active
                              ? 'border-[#1E40AF] ring-2 ring-[#1E40AF]/25 bg-blue-50 text-[#1E40AF]'
                              : done
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {item.order_index}
                          {flagged && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 space-y-1">
              <div>· Đã trả lời: {answeredCount} câu</div>
              <div>· Chưa trả lời: {unansweredCount} câu</div>
              <div>· Đang đánh dấu: {Object.values(flags).filter(Boolean).length} câu</div>
            </div>
          </div>
        </div>

        {/* Submit Guard Modal */}
        {showSubmitWarning && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-900">Xác nhận nộp bài kiểm tra</h4>
                  <p className="text-sm text-slate-600 mt-1">
                    Bạn vẫn còn <span className="font-bold text-amber-700">{unansweredCount} câu chưa trả lời</span>. Bạn có chắc
                    chắn muốn nộp bài ngay bây giờ không?
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowSubmitWarning(false)}
                  className="px-4 py-2 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Quay lại làm tiếp
                </button>
                <button
                  onClick={() => submitExam(false)}
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  {submitting ? 'Đang chấm...' : 'Vẫn nộp bài'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== RESULT SCREEN ====================
  if (phase === 'result' && resultData) {
    const att = resultData.attempt;
    const pol = resultData.policy;
    const cog = att.cognitive_breakdown || {};
    const hist: any[] = resultData.history || [];
    const firstScore = hist[0]?.total_score ?? att.total_score;
    const bestScore = hist.length ? Math.max(...hist.map((h) => h.total_score)) : att.total_score;
    const latestScore = hist[hist.length - 1]?.total_score ?? att.total_score;

    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <div className="text-xs font-medium text-[#0284C7]">
                {att.chapter_title} · Lần làm #{att.attempt_number}
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">{att.exam_title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPhase('list')}
                className="px-3.5 py-2 border border-slate-300 text-xs font-medium rounded-lg hover:bg-slate-50"
              >
                Danh sách đề
              </button>
              <button
                onClick={() => startOrResumeExam(att.exam_id)}
                className="px-4 py-2 bg-[#1E40AF] text-white text-xs font-medium rounded-lg hover:bg-[#1E3A8A] inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Làm lại bài (không mất lịch sử)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 mt-5">
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200">
              <div className="text-xs text-slate-600">Tổng điểm</div>
              <div className="text-2xl font-bold font-mono text-[#1E40AF] mt-1">{att.total_score}/10</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-600">Phần I / II / III</div>
              <div className="text-sm font-bold font-mono text-slate-900 mt-1.5">
                {att.part1_score} · {att.part2_score} · {att.part3_score}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-600">Đúng / Sai / Bỏ trống</div>
              <div className="text-sm font-bold font-mono text-slate-900 mt-1.5">
                {att.correct_count} / {att.wrong_count} / {att.unanswered_count}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-600">Thời gian làm</div>
              <div className="text-base font-bold font-mono text-slate-900 mt-1">
                {Math.floor(att.duration_seconds / 60)}p {att.duration_seconds % 60}s
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-600">Chế độ lưu trữ</div>
              <div className="text-sm font-bold text-slate-900 mt-1.5 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-600" />
                {resultData.classRank ? `#${resultData.classRank}/${resultData.totalParticipants}` : 'Lưu trên máy'}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-600">Đầu · Cao nhất · Mới</div>
              <div className="text-xs font-bold font-mono text-slate-900 mt-2">
                {firstScore} · {bestScore} · {latestScore}
              </div>
            </div>
          </div>

          {/* Cognitive breakdown + Retake history chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <div className="border border-slate-200 rounded-xl p-4">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Kết quả theo 4 cấp độ nhận thức</h3>
              <div className="space-y-2.5">
                {(['BIET', 'HIEU', 'VAN_DUNG', 'VAN_DUNG_CAO'] as CognitiveLevel[]).map((lvl) => {
                  const row = cog[lvl] || { total: 0, correct: 0, earned: 0, max: 0 };
                  const pct = row.max > 0 ? Math.round((row.earned / row.max) * 100) : 0;
                  return (
                    <div key={lvl}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700">{COGNITIVE_LABELS[lvl]}</span>
                        <span className="font-mono text-slate-800">
                          {row.earned}/{row.max}đ ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#0284C7] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-4">
              <h3 className="text-sm font-bold text-slate-900 mb-2">
                Tiến bộ qua {hist.length} lần làm bài
              </h3>
              <LineChart
                data={hist.map((h) => ({ label: `Lần ${h.attempt_number}`, value: h.total_score }))}
                maxVal={10}
                unit="đ"
                height={155}
              />
            </div>
          </div>
        </div>

        {/* Policy-Gated Answer & Explanation Review */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Chi tiết từng câu hỏi</h3>
            {!pol.canViewAnswers && (
              <div className="text-xs font-medium text-amber-700 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Giáo viên đang cài đặt chế độ chỉ xem điểm (chưa công bố đáp án).
              </div>
            )}
          </div>

          {resultData.items.map((it: any) => (
            <div key={it.exam_question_id} className="p-4 rounded-xl border border-slate-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-800">
                  Câu {it.order_index} · {COGNITIVE_LABELS[it.cognitive_level as CognitiveLevel]} · {it.score_awarded}/{it.max_score}đ
                </span>
                {it.is_correct ? (
                  <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Chính xác
                  </span>
                ) : (
                  <span className="text-red-700 font-semibold inline-flex items-center gap-1">
                    <XCircle className="w-4 h-4" /> Chưa đạt tối đa
                  </span>
                )}
              </div>

              <ChemistryText text={it.prompt} className="text-sm text-slate-900" />

              {it.question_type === 'MCQ' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                  {it.options.map((o: any) => {
                    const isMine = it.student_answer === o.label;
                    const isRight = pol.canViewAnswers && it.correct_answer === o.label;
                    return (
                      <div
                        key={o.label}
                        className={`p-2 rounded-lg border ${
                          isRight
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-900 font-medium'
                            : isMine
                            ? 'border-red-300 bg-red-50 text-red-900'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="font-mono font-bold mr-1.5">{o.label}.</span>
                        <ChemistryInline text={o.content} highlightImportant={false} />
                      </div>
                    );
                  })}
                </div>
              )}

              {it.question_type === 'TRUE_FALSE' && (
                <div className="space-y-1 text-xs">
                  {(() => {
                    let mine: any = {};
                    let right: any = {};
                    try {
                      mine = JSON.parse(it.student_answer || '{}');
                    } catch {}
                    try {
                      right = pol.canViewAnswers && it.correct_answer ? JSON.parse(it.correct_answer) : {};
                    } catch {}
                    return it.options.map((o: any) => (
                      <div key={o.label} className="p-2 rounded bg-slate-50 border border-slate-200 flex justify-between gap-2">
                        <span className="leading-relaxed">
                          <strong className="font-mono mr-1">{o.label})</strong>{' '}
                          <ChemistryInline text={o.content} highlightImportant={false} />
                        </span>
                        <span className="font-mono shrink-0">
                          Bạn: {mine[o.label] === 'D' ? 'Đúng' : mine[o.label] === 'S' ? 'Sai' : '—'}
                          {pol.canViewAnswers ? ` · Đáp án: ${right[o.label] === 'D' ? 'Đúng' : 'Sai'}` : ''}
                        </span>
                      </div>
                    ));
                  })()}
                </div>
              )}

              {it.question_type === 'SHORT_ANSWER' && (
                <div className="text-xs font-mono bg-slate-50 border border-slate-200 p-2.5 rounded-lg">
                  Câu trả lời của bạn: <strong>{it.student_answer || '(Bỏ trống)'}</strong>
                  {pol.canViewAnswers && (
                    <span className="ml-4 text-emerald-700">
                      Đáp án chuẩn: <strong>{it.correct_answer}</strong>
                    </span>
                  )}
                </div>
              )}

              {pol.canViewExplanations && it.explanation && (
                <div className="text-xs bg-amber-50/75 border border-amber-200 border-l-4 border-l-amber-500 p-3.5 rounded-xl text-slate-800">
                  <div className="font-bold text-amber-900 mb-1">Lưu ý & Hướng dẫn giải:</div>
                  <ChemistryText text={it.explanation} highlightImportant={true} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};

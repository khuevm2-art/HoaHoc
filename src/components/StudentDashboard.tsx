import React, { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  Play,
  Target,
  TrendingUp,
} from 'lucide-react';
import { apiFetch } from '../api';
import { ChapterItem, ExamListItem, User } from '../types';
import { LineChart } from './Charts';

interface Props {
  user: User;
  onNavigate: (view: string, payload?: any) => void;
}

export const StudentDashboard: React.FC<Props> = ({ user, onNavigate }) => {
  const [dash, setDash] = useState<any>(null);
  const [chapters, setChapters] = useState<ChapterItem[]>([]);
  const [exams, setExams] = useState<ExamListItem[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/student/dashboard'),
      apiFetch('/api/chapters'),
      apiFetch('/api/student/exams'),
      apiFetch('/api/student/reminders'),
      apiFetch('/api/student/analytics?range=this_week'),
    ])
      .then(([d, ch, ex, rem, an]) => {
        setDash(d);
        setChapters(ch.chapters || []);
        setExams(ex.exams || []);
        setAlerts(rem.alerts || []);
        setAnalytics(an);
      })
      .catch(() => {});
  }, []);

  const kpis = dash?.kpis || {
    chaptersStudied: 0,
    totalChapters: 4,
    examsCompleted: 0,
    totalStudyMinutes: 0,
    avgScore: 0,
    highestScore: 0,
    streakDays: 0,
    planCompletionPct: 0,
    questionsAnswered: 0,
  };

  const kpiCards = [
    { label: 'Chương đã học', value: `${kpis.chaptersStudied}/${kpis.totalChapters}`, icon: BookOpen, tone: 'text-[#1E40AF]' },
    { label: 'Bài kiểm tra hoàn thành', value: String(kpis.examsCompleted), icon: CheckCircle2, tone: 'text-emerald-600' },
    { label: 'Tổng thời gian học', value: `${Math.floor(kpis.totalStudyMinutes / 60)}g ${kpis.totalStudyMinutes % 60}p`, icon: Clock, tone: 'text-[#0284C7]' },
    { label: 'Điểm trung bình', value: kpis.avgScore ? `${kpis.avgScore}/10` : '—', icon: TrendingUp, tone: 'text-[#1E40AF]' },
    { label: 'Điểm cao nhất', value: kpis.highestScore ? `${kpis.highestScore}/10` : '—', icon: Award, tone: 'text-emerald-600' },
    { label: 'Chuỗi ngày học', value: `${kpis.streakDays} ngày`, icon: Flame, tone: 'text-amber-600' },
    { label: 'Hoàn thành kế hoạch', value: `${kpis.planCompletionPct}%`, icon: Target, tone: 'text-[#0284C7]' },
    { label: 'Số câu đã luyện', value: String(kpis.questionsAnswered || 0), icon: GraduationCap, tone: 'text-slate-800' },
  ];

  const weeklyScoreSeries = (analytics?.attempts || []).slice(-7).map((a: any, idx: number) => ({
    label: `Lần ${idx + 1}`,
    value: Number(a.total_score || 0),
  }));

  const pendingExams = exams.filter((e) => e.attemptCount === 0).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#0284C7] mb-1">Không gian học tập Hóa học 12</p>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Xin chào, {user.full_name}</h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
              Ôn tập lý thuyết Phần A theo từng chuyên đề và thử sức với đề kiểm tra chuẩn 28 câu để hệ thống đánh giá 4 cấp
              độ nhận thức: Biết, Hiểu, Vận dụng và Vận dụng cao.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 mt-5">
            <button
              onClick={() => onNavigate('theory')}
              className="px-4 py-2 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-sm font-medium rounded-lg transition inline-flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" /> Tiếp tục đọc Phần A
            </button>
            <button
              onClick={() => onNavigate('exams')}
              className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-medium rounded-lg transition inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4 text-[#0284C7]" /> Làm bài kiểm tra
            </button>
          </div>
        </div>
        <div className="h-44 lg:h-auto border-t lg:border-t-0 lg:border-l border-slate-200">
          <img
            src="/src/assets/images/chemistry_hub_banner_1795743152509.jpg"
            alt="Hóa học 12 Banner"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* 8 KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpiCards.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500">{k.label}</span>
                <Icon className={`w-4 h-4 ${k.tone}`} />
              </div>
              <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">{k.value}</div>
            </div>
          );
        })}
      </div>

      {/* Chapters + Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Các chương đang học (Phần A Lý thuyết)</h3>
            <button onClick={() => onNavigate('theory')} className="text-xs font-medium text-[#1E40AF] hover:underline">
              Xem tất cả
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {chapters.map((ch) => {
              const pct = ch.progress?.percent_complete || 0;
              return (
                <div
                  key={ch.id}
                  onClick={() => onNavigate('theory', { chapterId: ch.id })}
                  className="border border-slate-200 rounded-xl overflow-hidden hover:border-[#0284C7] transition cursor-pointer group bg-white"
                >
                  <div className="h-28 overflow-hidden bg-slate-100 border-b border-slate-200">
                    <img
                      src={ch.cover_image || '/src/assets/images/chemistry_hub_banner_1795743152509.jpg'}
                      alt={ch.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                    />
                  </div>
                  <div className="p-4">
                    <h4 className="font-semibold text-sm text-slate-900 line-clamp-1">{ch.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {ch.section_count} mục lý thuyết · {ch.exam_count} bài kiểm tra
                    </p>
                    <div className="mt-3">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-500">Tiến độ đọc</span>
                        <span className="font-mono font-medium text-slate-800">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#1E40AF] rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Smart Reminders & Pending Exams */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-600" /> Nhắc nhở ôn tập
              </h3>
              <button onClick={() => onNavigate('results')} className="text-xs font-medium text-[#1E40AF] hover:underline">
                Cài đặt lịch
              </button>
            </div>
            {alerts.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">Tuyệt vời! Bạn đã bám sát toàn bộ lịch ôn tập hôm nay.</p>
            ) : (
              <div className="space-y-2.5">
                {alerts.map((al, i) => (
                  <div
                    key={i}
                    onClick={() => onNavigate(al.targetView)}
                    className="p-3 rounded-lg bg-amber-50/70 border border-amber-200 cursor-pointer hover:bg-amber-50 transition"
                  >
                    <div className="text-xs font-semibold text-slate-900">{al.title}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{al.detail}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900">Bài kiểm tra cần hoàn thành</h3>
              <button onClick={() => onNavigate('exams')} className="text-xs font-medium text-[#1E40AF] hover:underline">
                Mở danh sách
              </button>
            </div>
            {pendingExams.length === 0 ? (
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
                Bạn đã hoàn thành tất cả đề kiểm tra được giao. Có thể vào mục Bài kiểm tra để làm lại nâng điểm!
              </p>
            ) : (
              <div className="space-y-2.5">
                {pendingExams.map((ex) => (
                  <div key={ex.id} className="p-3 rounded-lg border border-slate-200 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate">{ex.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {ex.question_count} câu · {ex.duration_minutes} phút
                      </div>
                    </div>
                    <button
                      onClick={() => onNavigate('exams', { startExamId: ex.id })}
                      className="px-3 py-1.5 bg-[#1E40AF] text-white text-xs font-medium rounded-lg shrink-0 hover:bg-[#1E3A8A]"
                    >
                      Làm bài
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress Chart & Recent Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-slate-900">Biểu đồ tiến bộ điểm số</h3>
            <button onClick={() => onNavigate('results')} className="text-xs font-medium text-[#1E40AF] hover:underline">
              Chi tiết tuần/tháng
            </button>
          </div>
          <LineChart data={weeklyScoreSeries} maxVal={10} unit="đ" color="#1E40AF" />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-slate-900">Thành tích gần đây</h3>
            <button onClick={() => onNavigate('progress')} className="text-xs font-medium text-[#1E40AF] hover:underline">
              Xem thống kê
            </button>
          </div>
          {(dash?.recentAttempts || []).length === 0 ? (
            <div className="h-40 flex items-center justify-center text-sm text-slate-400 border border-dashed border-slate-200 rounded-lg">
              Chưa có lượt làm bài kiểm tra nào. Hãy bắt đầu đề đầu tiên!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {(dash.recentAttempts as any[]).map((att) => (
                <div key={att.id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium text-slate-900">Lần làm #{att.attempt_number}</div>
                    <div className="text-xs text-slate-500">
                      Đúng {att.correct_count} câu · {Math.round((att.duration_seconds || 0) / 60)} phút
                    </div>
                  </div>
                  <div className="font-mono font-bold text-[#1E40AF] tabular-nums">{att.total_score}/10</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

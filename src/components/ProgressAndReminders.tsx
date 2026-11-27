import React, { useEffect, useState } from 'react';
import { Bell, Calendar, Check, Clock, Mail, Sparkles } from 'lucide-react';
import { apiFetch } from '../api';
import { ChapterItem, COGNITIVE_LABELS, CognitiveLevel } from '../types';
import { BarChart, DonutChart, LineChart } from './Charts';

export const ProgressAndReminders: React.FC = () => {
  const [range, setRange] = useState<'this_week' | 'last_week' | 'this_month' | 'last_month' | 'custom'>('this_week');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [analytics, setAnalytics] = useState<any>(null);
  const [chapters, setChapters] = useState<ChapterItem[]>([]);
  const [reminder, setReminder] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [savedMsg, setSavedMsg] = useState('');

  const loadAnalytics = () => {
    const qs =
      range === 'custom' && fromDate && toDate
        ? `range=custom&from=${fromDate}&to=${toDate}`
        : `range=${range}`;
    apiFetch(`/api/student/analytics?${qs}`)
      .then(setAnalytics)
      .catch(() => {});
  };

  useEffect(() => {
    loadAnalytics();
  }, [range, fromDate, toDate]);

  useEffect(() => {
    apiFetch<{ chapters: ChapterItem[] }>('/api/chapters')
      .then((d) => setChapters(d.chapters || []))
      .catch(() => {});
    apiFetch('/api/student/reminders')
      .then((d) => {
        setReminder(d.reminder);
        setAlerts(d.alerts || []);
      })
      .catch(() => {});
  }, []);

  const saveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminder) return;
    await apiFetch('/api/student/reminders', {
      method: 'PUT',
      body: JSON.stringify(reminder),
    });
    setSavedMsg('Đã lưu lịch ôn tập thông minh & tùy chọn nhắc nhở.');
    setTimeout(() => setSavedMsg(''), 3500);
  };

  const requestBrowserPush = async () => {
    if (!('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      setReminder((r: any) => ({ ...r, browser_enabled: 1 }));
      new Notification('STUDY HUB Hóa học 12', {
        body: 'Đã bật thông báo đẩy nhắc giờ ôn tập trên trình duyệt.',
      });
    }
  };

  const dailyRows: any[] = analytics?.daily || [];
  const hoursData = dailyRows.map((d) => ({
    label: d.activity_date,
    value: Math.round(((d.study_seconds || 0) / 3600) * 100) / 100,
  }));
  const scoreData = dailyRows
    .filter((d) => d.exams_completed > 0)
    .map((d) => ({ label: d.activity_date, value: d.avg_score || 0 }));

  const cog = analytics?.cognitive || {};
  const donutSlices = [
    { label: 'Biết', value: cog.BIET?.correct || 0, color: '#1E40AF' },
    { label: 'Hiểu', value: cog.HIEU?.correct || 0, color: '#0284C7' },
    { label: 'Vận dụng', value: cog.VAN_DUNG?.correct || 0, color: '#059669' },
    { label: 'Vận dụng cao', value: cog.VAN_DUNG_CAO?.correct || 0, color: '#D97706' },
  ];
  const totalCorrect = donutSlices.reduce((s, x) => s + x.value, 0);

  const ALL_DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  return (
    <div className="space-y-6">
      {/* Header & Range Switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Kết quả học tập & Tiến độ theo Tuần / Tháng</h2>
          <p className="text-xs text-slate-500">
            Biểu đồ thời gian học, điểm số, mức độ hoàn thành chương và lịch sử học tập hằng ngày
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'this_week', label: 'Tuần này' },
            { id: 'last_week', label: 'Tuần trước' },
            { id: 'this_month', label: 'Tháng này' },
            { id: 'last_month', label: 'Tháng trước' },
            { id: 'custom', label: 'Tùy chọn' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setRange(opt.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                range === opt.id
                  ? 'border-[#1E40AF] bg-[#1E40AF] text-white'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
          {range === 'custom' && (
            <div className="flex items-center gap-1.5 text-xs">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="border border-slate-300 rounded-lg px-2 py-1"
              />
              <span>–</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="border border-slate-300 rounded-lg px-2 py-1"
              />
            </div>
          )}
        </div>
      </div>

      {/* 3 Charts: Line, Bar, Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Điểm trung bình theo ngày</h3>
          <LineChart data={scoreData} maxVal={10} unit="đ" color="#1E40AF" />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Số giờ học mỗi ngày</h3>
          <BarChart data={hoursData} unit="g" color="#0284C7" />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Phân bổ câu đúng theo 4 cấp độ</h3>
          <DonutChart slices={donutSlices} centerLabel={String(totalCorrect)} centerSub="Câu đúng" />
        </div>
      </div>

      {/* Chapter Completion & Daily History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-base font-bold text-slate-900 mb-4">Tiến độ hoàn thành từng chuyên đề</h3>
          <div className="space-y-3">
            {(analytics?.chapters || []).map((c: any) => (
              <div key={c.id}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-800">{c.title}</span>
                  <span className="font-mono text-slate-600">
                    {c.percent_complete}% · {Math.round((c.total_study_seconds || 0) / 60)} phút
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${c.percent_complete}%` }} />
                </div>
              </div>
            ))}
          </div>

          <h4 className="text-sm font-bold text-slate-900 mt-6 mb-3">Độ chính xác theo cấp độ nhận thức</h4>
          <div className="grid grid-cols-2 gap-2.5">
            {(['BIET', 'HIEU', 'VAN_DUNG', 'VAN_DUNG_CAO'] as CognitiveLevel[]).map((lvl) => {
              const s = cog[lvl] || { total: 0, correct: 0 };
              const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
              return (
                <div key={lvl} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                  <div className="text-slate-500">{COGNITIVE_LABELS[lvl]}</div>
                  <div className="font-mono font-bold text-slate-900 mt-1">
                    {s.correct}/{s.total} ({pct}%)
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1E40AF]" /> Lịch sử học tập hằng ngày
          </h3>
          {(analytics?.history || []).length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">Chưa có nhật ký học tập theo ngày.</div>
          ) : (
            <div className="overflow-x-auto max-h-72">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-2.5 text-left">Ngày</th>
                    <th className="py-2 px-2.5 text-left">Thời lượng</th>
                    <th className="py-2 px-2.5 text-left">Bài đã nộp</th>
                    <th className="py-2 px-2.5 text-left">ĐTB</th>
                    <th className="py-2 px-2.5 text-left">Vị trí gần nhất</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(analytics.history as any[]).map((h) => (
                    <tr key={h.id}>
                      <td className="py-2 px-2.5 font-mono">{h.activity_date}</td>
                      <td className="py-2 px-2.5 font-mono">{Math.round((h.study_seconds || 0) / 60)} phút</td>
                      <td className="py-2 px-2.5 font-mono">{h.exams_completed}</td>
                      <td className="py-2 px-2.5 font-mono font-semibold text-[#1E40AF]">{h.avg_score || '—'}</td>
                      <td className="py-2 px-2.5 text-slate-600 truncate max-w-[140px]">{h.last_theory_position || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Smart Reminder Scheduler */}
      {reminder && (
        <form onSubmit={saveReminder} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#1E40AF]" /> Lập lịch ôn tập thông minh & Nhắc nhở định kỳ
              </h3>
              <p className="text-xs text-slate-500">
                Hình thành thói quen ôn tập đều đặn và tự động nhắc khi có bài điểm thấp hoặc bài kiểm tra mới.
              </p>
            </div>
            {savedMsg && (
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> {savedMsg}
              </span>
            )}
          </div>

          {alerts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {alerts.map((a, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs">
                  <div className="font-semibold text-slate-900">{a.title}</div>
                  <div className="text-slate-600 mt-0.5">{a.detail}</div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1.5">Giờ học mỗi ngày</label>
              <div className="relative">
                <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="time"
                  value={reminder.study_time}
                  onChange={(e) => setReminder({ ...reminder, study_time: e.target.value })}
                  className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1.5">Thời lượng mong muốn (phút)</label>
              <input
                type="number"
                min={10}
                max={240}
                value={reminder.target_minutes}
                onChange={(e) => setReminder({ ...reminder, target_minutes: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1.5">Chương ưu tiên ôn tập</label>
              <select
                value={reminder.target_chapter_id || ''}
                onChange={(e) => setReminder({ ...reminder, target_chapter_id: Number(e.target.value) || null })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              >
                <option value="">Tất cả chuyên đề</option>
                {chapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1.5">Mục tiêu số đề/tuần</label>
              <input
                type="number"
                min={1}
                max={20}
                value={reminder.target_exam_count}
                onChange={(e) => setReminder({ ...reminder, target_exam_count: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Ngày học trong tuần</label>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map((d) => {
                const active = (reminder.days_of_week || []).includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      const cur: string[] = reminder.days_of_week || [];
                      const next = active ? cur.filter((x) => x !== d) : [...cur, d];
                      setReminder({ ...reminder, days_of_week: next });
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                      active ? 'border-[#1E40AF] bg-blue-50 text-[#1E40AF]' : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100 text-xs">
            <div className="space-y-2">
              <div className="font-semibold text-slate-800 mb-2">Kênh nhận nhắc nhở</div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(reminder.web_enabled)}
                  onChange={(e) => setReminder({ ...reminder, web_enabled: e.target.checked ? 1 : 0 })}
                />
                <span>Thông báo trực tiếp trên website STUDY HUB</span>
              </label>
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(reminder.browser_enabled)}
                    onChange={(e) => setReminder({ ...reminder, browser_enabled: e.target.checked ? 1 : 0 })}
                  />
                  <span>Thông báo đẩy trình duyệt (Web Push)</span>
                </label>
                <button
                  type="button"
                  onClick={requestBrowserPush}
                  className="px-2.5 py-1 border border-slate-300 rounded text-[11px] hover:bg-slate-50 inline-flex items-center gap-1"
                >
                  <Bell className="w-3 h-3" /> Cấp quyền trình duyệt
                </button>
              </div>
              <div className="space-y-1.5">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(reminder.email_enabled)}
                    onChange={(e) => setReminder({ ...reminder, email_enabled: e.target.checked ? 1 : 0 })}
                  />
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-500" /> Gửi email nhắc lịch học (khi máy chủ SMTP được cấu hình)
                  </span>
                </label>
                {Boolean(reminder.email_enabled) && (
                  <input
                    type="email"
                    value={reminder.email_address || ''}
                    onChange={(e) => setReminder({ ...reminder, email_address: e.target.value })}
                    placeholder="Email nhận nhắc nhở..."
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-slate-800 mb-2">Bật/tắt từng loại nhắc nhở tự động</div>
              {[
                ['remind_schedule', 'Nhắc khi đến giờ học đã lên lịch'],
                ['remind_incomplete_plan', 'Nhắc khi chưa hoàn thành kế hoạch ngày'],
                ['remind_review_chapter', 'Nhắc ôn lại chương đã học'],
                ['remind_low_score', 'Nhắc làm lại các bài có điểm thấp (< 5,0)'],
                ['remind_inactive', 'Nhắc khi lâu ngày chưa truy cập'],
                ['remind_new_exam', 'Thông báo khi giáo viên giao bài mới'],
                ['remind_new_message', 'Thông báo khi có tin nhắn mới'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(reminder[key])}
                    onChange={(e) => setReminder({ ...reminder, [key]: e.target.checked ? 1 : 0 })}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-semibold rounded-lg"
            >
              Lưu cấu hình nhắc lịch
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

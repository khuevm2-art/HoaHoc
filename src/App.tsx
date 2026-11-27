import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  ClipboardCheck,
  FlaskConical,
  FolderOpen,
  HardDrive,
  Home,
  Menu,
  Search,
  User as UserIcon,
  X,
} from 'lucide-react';
import { apiFetch } from './api';
import { ExamCenter } from './components/ExamCenter';
import { LibraryView } from './components/LibraryView';
import { ProfileView } from './components/ProfileView';
import { ProgressAndReminders } from './components/ProgressAndReminders';
import { StudentDashboard } from './components/StudentDashboard';
import { TheoryReader } from './components/TheoryReader';
import { getLocalUser } from './lib/localStore';
import { User } from './types';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Trang chủ', icon: Home },
  { id: 'theory', label: 'Ôn tập theo chương', icon: BookOpen },
  { id: 'exams', label: 'Bài kiểm tra', icon: ClipboardCheck },
  { id: 'progress', label: 'Kết quả học tập', icon: BarChart3 },
  { id: 'library', label: 'Thư viện', icon: FolderOpen },
  { id: 'profile', label: 'Hồ sơ & Dữ liệu', icon: UserIcon },
];

export default function App() {
  const [user, setUser] = useState<User>(() => getLocalUser());
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [viewPayload, setViewPayload] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reminderAlert, setReminderAlert] = useState<{ title: string; message: string } | null>(null);
  const [quickSearch, setQuickSearch] = useState('');

  useEffect(() => {
    apiFetch<{ alerts?: { title: string; message: string }[] }>('/api/student/reminders')
      .then((d) => {
        if (d.alerts && d.alerts.length > 0) {
          setReminderAlert(d.alerts[0]);
        }
      })
      .catch(() => {});

    const pingTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        apiFetch('/api/student/activity/ping', {
          method: 'POST',
          body: JSON.stringify({ seconds: 60 }),
        }).catch(() => {});
      }
    }, 60000);

    return () => clearInterval(pingTimer);
  }, []);

  const handleNavigate = (view: string, payload?: any) => {
    setActiveView(view);
    setViewPayload(payload || null);
    setMobileMenuOpen(false);
  };

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;
    handleNavigate('library');
    setQuickSearch('');
  };

  const getViewTitle = () => NAV_ITEMS.find((i) => i.id === activeView)?.label || 'STUDY HUB';

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#1E40AF] text-white flex items-center justify-center shadow-sm">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 tracking-tight leading-tight">STUDY HUB</div>
            <div className="text-[11px] font-medium text-slate-500">Ôn tập Hóa học 12</div>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800 rounded-lg"
          aria-label="Đóng menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id || (activeView === 'results' && item.id === 'progress');
          return (
            <button
              key={item.id}
              onClick={() => handleNavigate(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                active
                  ? 'bg-blue-50 text-[#1E40AF] font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 bg-slate-50/70">
        <button
          onClick={() => handleNavigate('profile')}
          className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition text-left"
        >
          <div
            className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
            style={{ backgroundColor: user.avatar_color || '#1E40AF' }}
          >
            {user.full_name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-slate-900 truncate">{user.full_name}</div>
            <div className="text-[11px] text-slate-500 truncate">Lớp {user.class_code} · Lưu trên thiết bị</div>
          </div>
        </button>
      </div>
    </div>
  );

  const renderMainContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <StudentDashboard user={user} onNavigate={handleNavigate} />;
      case 'theory':
        return <TheoryReader user={user} initialChapterId={viewPayload?.chapterId} />;
      case 'exams':
        return <ExamCenter initialExamId={viewPayload?.examId ?? viewPayload?.startExamId} />;
      case 'progress':
      case 'results':
        return <ProgressAndReminders />;
      case 'library':
        return <LibraryView />;
      case 'profile':
        return <ProfileView user={user} onUserUpdated={setUser} />;
      default:
        return <StudentDashboard user={user} onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-xl z-10 flex flex-col">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              aria-label="Mở menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">{getViewTitle()}</h1>
              <p className="hidden sm:block text-xs text-slate-500">
                Hóa học 12 · Chuyên đề Ester – Lipid, Carbohydrate, Nitrogen, Polymer
              </p>
            </div>
          </div>

          <form onSubmit={handleQuickSearchSubmit} className="hidden md:flex items-center max-w-xs w-full relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Tìm tài liệu, chuyên đề..."
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-100 border border-transparent focus:bg-white focus:border-blue-500 rounded-lg outline-none transition"
            />
          </form>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
              <HardDrive className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tự động lưu trên thiết bị</span>
              <span className="sm:hidden">Đã lưu</span>
            </span>
          </div>
        </header>

        {reminderAlert && (
          <div className="mx-4 sm:mx-6 mt-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Bell className="w-4 h-4 text-amber-600 shrink-0" />
              <div className="text-xs sm:text-sm text-amber-900 truncate">
                <strong className="font-semibold">{reminderAlert.title}:</strong> {reminderAlert.message}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  setReminderAlert(null);
                  handleNavigate('exams');
                }}
                className="px-2.5 py-1 text-xs font-semibold bg-amber-600 text-white rounded-lg hover:bg-amber-700"
              >
                Ôn ngay
              </button>
              <button
                onClick={() => setReminderAlert(null)}
                className="p-1 text-amber-700 hover:bg-amber-100 rounded-lg"
                aria-label="Đóng nhắc nhở"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{renderMainContent()}</main>
      </div>
    </div>
  );
}

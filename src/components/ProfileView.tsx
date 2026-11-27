import React, { useState } from 'react';
import { FileSpreadsheet, RotateCcw, Save, UserCheck } from 'lucide-react';
import { apiFetch, triggerBlobDownload } from '../api';
import { resetLocalStore } from '../lib/localStore';
import { User } from '../types';

export const ProfileView: React.FC<{ user: User; onUserUpdated: (u: User) => void }> = ({ user, onUserUpdated }) => {
  const [fullName, setFullName] = useState(user.full_name);
  const [classCode, setClassCode] = useState(user.class_code || '12A1');
  const [bio, setBio] = useState(user.bio || '');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const res = await apiFetch<{ user: User }>('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ fullName, classCode, bio }),
      });
      onUserUpdated(res.user);
      setMsg('Đã lưu thông tin học tập trên thiết bị này.');
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const handleExportExcel = async () => {
    try {
      await triggerBlobDownload('/api/student/export-excel', 'KetQua_HoaHoc12_CaNhan.xlsx');
      setMsg('Đã xuất file Excel kết quả làm bài.');
    } catch (e: any) {
      setErr(e.message);
    }
  };

  const handleReset = () => {
    const fresh = resetLocalStore();
    onUserUpdated(fresh);
    setFullName(fresh.full_name);
    setClassCode(fresh.class_code);
    setBio(fresh.bio || '');
    setConfirmReset(false);
    setMsg('Đã xóa toàn bộ dữ liệu làm bài cũ trên thiết bị.');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
          <div
            className="w-12 h-12 rounded-full text-white font-bold flex items-center justify-center text-lg"
            style={{ backgroundColor: user.avatar_color }}
          >
            {user.full_name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{user.full_name}</h2>
            <p className="text-xs text-slate-500">
              Lớp {user.class_code} · Dữ liệu lưu trực tiếp trên trình duyệt của thiết bị này
            </p>
          </div>
        </div>

        {msg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4" /> {msg}
          </div>
        )}
        {err && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{err}</div>}

        <form onSubmit={handleSave} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Họ và tên hiển thị</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Lớp học</label>
            <input
              type="text"
              value={classCode}
              onChange={(e) => setClassCode(e.target.value)}
              placeholder="12A1"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Mục tiêu ôn tập Hóa học 12</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#1E40AF] text-white text-xs font-semibold rounded-lg hover:bg-[#1E3A8A] inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" /> Lưu thông tin
          </button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-900">Quản lý dữ liệu trên thiết bị</h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Toàn bộ tiến độ đọc lý thuyết Phần A, điểm số các lần làm bài kiểm tra và ghi chú nhắc học được lưu an toàn ngay
          trong trình duyệt của máy tính/điện thoại bạn đang dùng, không cần tạo tài khoản.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportExcel}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4" /> Xuất kết quả ra Excel (.xlsx)
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2 border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Đặt lại dữ liệu trên thiết bị
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5">
              <span className="text-xs text-rose-800 font-medium">Xóa toàn bộ điểm & tiến độ?</span>
              <button
                type="button"
                onClick={handleReset}
                className="px-2.5 py-1 bg-rose-600 text-white text-xs font-semibold rounded hover:bg-rose-700"
              >
                Xác nhận xóa
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 bg-white border border-slate-300 text-slate-700 text-xs rounded hover:bg-slate-50"
              >
                Hủy
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

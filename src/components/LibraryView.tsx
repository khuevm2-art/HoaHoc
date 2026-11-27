import React, { useEffect, useState } from 'react';
import { Download, FolderOpen, Search, Star } from 'lucide-react';
import { apiFetch, triggerBlobDownload } from '../api';
import { ChapterItem, LibraryResource } from '../types';

const RESOURCE_TYPE_LABELS: Record<string, string> = {
  PDF_THEORY: 'Tài liệu PDF Lý thuyết',
  SUMMARY: 'Tài liệu tóm tắt',
  MINDMAP: 'Sơ đồ tư duy',
  FORMULA_SHEET: 'Bảng công thức',
  VIDEO: 'Video bài giảng',
  IMAGE: 'Hình ảnh minh họa',
  REFERENCE: 'Tài liệu tham khảo',
  OUTLINE: 'Đề cương ôn tập',
};

export const LibraryView: React.FC = () => {
  const [resources, setResources] = useState<LibraryResource[]>([]);
  const [chapters, setChapters] = useState<ChapterItem[]>([]);
  const [search, setSearch] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [resourceType, setResourceType] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);
  const [previewItem, setPreviewItem] = useState<LibraryResource | null>(null);
  const [error, setError] = useState('');

  const load = () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('q', search.trim());
    if (chapterId) params.set('chapterId', chapterId);
    if (resourceType) params.set('resourceType', resourceType);
    apiFetch<{ resources: LibraryResource[] }>(`/api/library?${params.toString()}`)
      .then((d) => setResources(d.resources || []))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    apiFetch<{ chapters: ChapterItem[] }>('/api/chapters')
      .then((d) => setChapters(d.chapters || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [search, chapterId, resourceType]);

  const toggleFav = async (id: string | number) => {
    const res = await apiFetch<{ is_favorite: boolean }>(`/api/library/${id}/favorite`, { method: 'POST' });
    setResources((prev) => prev.map((r) => (r.id === id ? { ...r, is_favorite: res.is_favorite } : r)));
  };

  const handleDownload = async (item: LibraryResource) => {
    try {
      await triggerBlobDownload(
        `/api/library/${item.id}/download`,
        `${item.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.${item.resource_type === 'PDF_THEORY' ? 'pdf' : 'txt'}`
      );
    } catch (err: any) {
      setError(err.message);
    }
  };

  const shown = onlyFav ? resources.filter((r) => r.is_favorite) : resources;

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-[#1E40AF]" /> Thư viện Tài liệu Học tập
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chỉ hiển thị và cho phép tải các tài liệu được giáo viên đánh dấu công khai (độc lập với ngân hàng đề thi).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên tài liệu, chủ đề..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <select
            value={chapterId}
            onChange={(e) => setChapterId(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2"
          >
            <option value="">Tất cả chuyên đề</option>
            {chapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <select
            value={resourceType}
            onChange={(e) => setResourceType(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2"
          >
            <option value="">Tất cả loại tài liệu</option>
            {Object.entries(RESOURCE_TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input type="checkbox" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} />
          <span>Chỉ hiện tài liệu đã đánh dấu yêu thích</span>
        </label>
      </div>

      {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {shown.map((item) => (
          <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-1.5">
                <span className="font-semibold text-[#0284C7]">{RESOURCE_TYPE_LABELS[item.resource_type] || item.resource_type}</span>
                <button onClick={() => toggleFav(item.id)} title="Đánh dấu yêu thích">
                  <Star className={`w-4 h-4 ${item.is_favorite ? 'text-amber-500 fill-amber-400' : 'text-slate-300'}`} />
                </button>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-600 mt-1.5 line-clamp-3">{item.description}</p>
              <div className="text-[11px] text-slate-400 mt-2">
                {item.chapter_title || item.subject_name} · GV: {item.teacher_name || 'Hệ thống'}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setPreviewItem(item)}
                className="px-3 py-1.5 border border-slate-300 text-xs font-medium rounded-lg hover:bg-slate-50"
              >
                Xem trực tuyến
              </button>
              <button
                onClick={() => handleDownload(item)}
                className="px-3 py-1.5 bg-[#1E40AF] text-white text-xs font-medium rounded-lg hover:bg-[#1E3A8A] inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Tải xuống
              </button>
            </div>
          </div>
        ))}
      </div>

      {previewItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 space-y-4">
            <div className="flex justify-between items-start gap-2">
              <div>
                <div className="text-xs font-medium text-[#0284C7]">
                  {RESOURCE_TYPE_LABELS[previewItem.resource_type] || previewItem.resource_type}
                </div>
                <h4 className="text-lg font-bold text-slate-900 mt-0.5">{previewItem.title}</h4>
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                className="px-3 py-1 border border-slate-300 rounded-lg text-xs"
              >
                Đóng
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{previewItem.description}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => handleDownload(previewItem)}
                className="px-4 py-2 bg-[#1E40AF] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Tải tài liệu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

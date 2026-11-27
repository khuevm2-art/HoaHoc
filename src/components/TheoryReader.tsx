import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Download,
  Eraser,
  Eye,
  FileText,
  Highlighter,
  Lightbulb,
  Search,
  Sparkles,
  StickyNote,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { apiFetch, fetchAuthorizedBlob, triggerBlobDownload } from '../api';
import { ChapterItem, TheorySection, User } from '../types';
import { ChemistryText, HighlightColor } from './ChemistryText';

interface Props {
  user: User;
  initialChapterId?: number;
}

const PEN_OPTIONS: {
  id: HighlightColor;
  label: string;
  swatch: string;
  activeClass: string;
}[] = [
  {
    id: 'yellow',
    label: 'Ghi nhớ',
    swatch: 'bg-amber-300 border-amber-500',
    activeClass: 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-300/60',
  },
  {
    id: 'blue',
    label: 'Công thức',
    swatch: 'bg-sky-300 border-sky-500',
    activeClass: 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-300/60',
  },
  {
    id: 'rose',
    label: 'Dễ nhầm',
    swatch: 'bg-rose-300 border-rose-500',
    activeClass: 'border-rose-500 bg-rose-50 text-rose-900 ring-2 ring-rose-300/60',
  },
];

export const TheoryReader: React.FC<Props> = ({ user, initialChapterId }) => {
  const [chapters, setChapters] = useState<ChapterItem[]>([]);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(initialChapterId ?? null);
  const [sections, setSections] = useState<TheorySection[]>([]);
  const [hasPartAPdf, setHasPartAPdf] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<number | null>(null);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [completedSections, setCompletedSections] = useState<number[]>([]);
  const [zoom, setZoom] = useState(105);
  const [searchQuery, setSearchQuery] = useState('');
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Highlight & Personal Notes state (stored on device)
  const [activePen, setActivePen] = useState<HighlightColor | null>(null);
  const [autoHighlightCues, setAutoHighlightCues] = useState(true);
  const [userHighlights, setUserHighlights] = useState<Record<string, HighlightColor>>({});
  const [sectionNotes, setSectionNotes] = useState<Record<number, string>>({});
  const [openNoteIds, setOpenNoteIds] = useState<Record<number, boolean>>({});
  const [noteSavedId, setNoteSavedId] = useState<number | null>(null);

  const readerRef = useRef<HTMLDivElement>(null);
  const noteSaveTimer = useRef<number | null>(null);

  useEffect(() => {
    apiFetch<{ chapters: ChapterItem[] }>('/api/chapters')
      .then((res) => {
        setChapters(res.chapters);
        if (!selectedChapterId && res.chapters.length > 0) {
          setSelectedChapterId(res.chapters[0].id);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedChapterId) return;
    apiFetch<{
      sections: TheorySection[];
      hasPartAPdf: boolean;
      highlights?: Record<string, HighlightColor>;
      sectionNotes?: Record<number, string>;
      progress: {
        last_section_id: number | null;
        scroll_offset: number;
        zoom_level: number;
        bookmarks: number[];
        completed_sections: number[];
      } | null;
    }>(`/api/chapters/${selectedChapterId}/theory`)
      .then((data) => {
        setSections(data.sections);
        setHasPartAPdf(data.hasPartAPdf);
        const prog = data.progress;
        setBookmarks(prog?.bookmarks || []);
        setCompletedSections(prog?.completed_sections || []);
        setZoom(prog?.zoom_level || 105);
        setUserHighlights(data.highlights || {});
        const loadedNotes = data.sectionNotes || {};
        setSectionNotes(loadedNotes);
        // Auto-expand personal note boxes that already have content
        const expanded: Record<number, boolean> = {};
        for (const sec of data.sections) {
          if (loadedNotes[sec.id] && loadedNotes[sec.id].trim()) {
            expanded[sec.id] = true;
          }
        }
        setOpenNoteIds(expanded);

        const targetSec = prog?.last_section_id || data.sections[0]?.id || null;
        setActiveSectionId(targetSec);
        if (prog?.scroll_offset && readerRef.current) {
          setTimeout(() => {
            if (readerRef.current) readerRef.current.scrollTop = prog.scroll_offset;
          }, 80);
        }
      })
      .catch(() => {});
  }, [selectedChapterId]);

  // Track study seconds every 20s while reading Part A
  useEffect(() => {
    if (user.role !== 'STUDENT' || !selectedChapterId) return;
    const timer = setInterval(() => {
      apiFetch(`/api/chapters/${selectedChapterId}/progress`, {
        method: 'PUT',
        body: JSON.stringify({
          lastSectionId: activeSectionId,
          scrollOffset: readerRef.current?.scrollTop || 0,
          zoomLevel: zoom,
          bookmarks,
          completedSections,
          studySecondsDelta: 20,
        }),
      }).catch(() => {});
    }, 20000);
    return () => clearInterval(timer);
  }, [user.role, selectedChapterId, activeSectionId, zoom, bookmarks, completedSections]);

  const saveProgressNow = async (
    nextBookmarks: number[],
    nextCompleted: number[],
    nextZoom = zoom,
    nextSec = activeSectionId
  ) => {
    if (user.role !== 'STUDENT' || !selectedChapterId) return;
    try {
      await apiFetch(`/api/chapters/${selectedChapterId}/progress`, {
        method: 'PUT',
        body: JSON.stringify({
          lastSectionId: nextSec,
          scrollOffset: readerRef.current?.scrollTop || 0,
          zoomLevel: nextZoom,
          bookmarks: nextBookmarks,
          completedSections: nextCompleted,
          studySecondsDelta: 0,
        }),
      });
    } catch {
      // ignore
    }
  };

  const persistAnnotations = (
    nextHighlights: Record<string, HighlightColor>,
    nextNotes: Record<number, string>
  ) => {
    apiFetch('/api/theory/annotations', {
      method: 'PUT',
      body: JSON.stringify({
        highlights: nextHighlights,
        sectionNotes: nextNotes,
      }),
    }).catch(() => {});
  };

  const handleToggleLineHighlight = (lineKey: string) => {
    if (!activePen) return;
    const next = { ...userHighlights };
    if (next[lineKey] === activePen) {
      delete next[lineKey];
    } else {
      next[lineKey] = activePen;
    }
    setUserHighlights(next);
    persistAnnotations(next, sectionNotes);
  };

  const clearSectionHighlights = (secId: number) => {
    const prefix = `${secId}:`;
    const next: Record<string, HighlightColor> = {};
    for (const [k, v] of Object.entries(userHighlights)) {
      if (!k.startsWith(prefix)) next[k] = v;
    }
    setUserHighlights(next);
    persistAnnotations(next, sectionNotes);
    setStatusMsg('Đã xoá các dòng highlight trong mục này.');
  };

  const handlePersonalNoteChange = (secId: number, value: string) => {
    const nextNotes = { ...sectionNotes, [secId]: value };
    setSectionNotes(nextNotes);
    if (noteSaveTimer.current) {
      window.clearTimeout(noteSaveTimer.current);
    }
    noteSaveTimer.current = window.setTimeout(() => {
      persistAnnotations(userHighlights, nextNotes);
      setNoteSavedId(secId);
      window.setTimeout(() => setNoteSavedId((cur) => (cur === secId ? null : cur)), 1800);
    }, 350);
  };

  const toggleBookmark = (secId: number) => {
    const next = bookmarks.includes(secId) ? bookmarks.filter((x) => x !== secId) : [...bookmarks, secId];
    setBookmarks(next);
    saveProgressNow(next, completedSections);
    setStatusMsg(next.includes(secId) ? 'Đã đánh dấu kiến thức quan trọng.' : 'Đã bỏ đánh dấu.');
  };

  const toggleComplete = (secId: number) => {
    const next = completedSections.includes(secId)
      ? completedSections.filter((x) => x !== secId)
      : [...completedSections, secId];
    setCompletedSections(next);
    saveProgressNow(bookmarks, next);
  };

  const openPartAPdf = async () => {
    if (!selectedChapterId) return;
    setLoadingPdf(true);
    try {
      if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
      const blob = await fetchAuthorizedBlob(`/api/chapters/${selectedChapterId}/part-a-pdf`);
      const url = URL.createObjectURL(blob);
      setPdfPreviewUrl(url);
      setShowPdfModal(true);
    } catch (err: any) {
      setStatusMsg(err.message);
    } finally {
      setLoadingPdf(false);
    }
  };

  const downloadPartAPdf = async () => {
    if (!selectedChapterId) return;
    const ch = chapters.find((c) => c.id === selectedChapterId);
    try {
      await triggerBlobDownload(
        `/api/chapters/${selectedChapterId}/part-a-pdf`,
        `LyThuyet_PhanA_${ch?.code || selectedChapterId}.pdf`
      );
      setStatusMsg('Đã tải xuống file PDF Phần A.');
    } catch (err: any) {
      setStatusMsg(err.message);
    }
  };

  const filteredSections = sections.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const notesText = (s.notes || []).map((n) => `${n.title} ${n.items.join(' ')}`).join(' ').toLowerCase();
    return s.title.toLowerCase().includes(q) || s.content.toLowerCase().includes(q) || notesText.includes(q);
  });

  const activeChapter = chapters.find((c) => c.id === selectedChapterId);

  return (
    <div className="space-y-5">
      {/* Chapter Selector Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Ôn tập Lý thuyết theo Chương (Phần A)</h2>
            <p className="text-xs text-slate-500">
              Hiển thị chuẩn công thức hoá học · Có bút highlight 3 màu, hộp Lưu ý tránh bẫy & ghi chú riêng lưu trên máy
            </p>
          </div>
          {hasPartAPdf && (
            <div className="flex items-center gap-2">
              <button
                onClick={openPartAPdf}
                disabled={loadingPdf}
                className="px-3.5 py-2 text-xs font-medium border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 rounded-lg inline-flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4 text-[#0284C7]" />
                {loadingPdf ? 'Đang tải...' : 'Xem PDF Phần A gốc'}
              </button>
              <button
                onClick={downloadPartAPdf}
                className="px-3.5 py-2 text-xs font-medium bg-[#1E40AF] hover:bg-[#1E3A8A] text-white rounded-lg inline-flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Tải PDF Phần A
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {chapters.map((ch) => (
            <button
              key={ch.id}
              onClick={() => setSelectedChapterId(ch.id)}
              className={`p-3 rounded-lg border text-left transition ${
                selectedChapterId === ch.id
                  ? 'border-[#1E40AF] bg-blue-50/70'
                  : 'border-slate-200 hover:bg-slate-50 bg-white'
              }`}
            >
              <div className="text-xs font-bold text-slate-900 truncate">{ch.title}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {ch.section_count} mục · Tiến độ {ch.progress?.percent_complete ?? 0}%
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Outline + Study Tools */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-4 h-fit">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm khái niệm, phản ứng, lưu ý..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E40AF]"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 border-y border-slate-100 py-2">
            <span>Cỡ chữ hiển thị: {zoom}%</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  const z = Math.max(85, zoom - 10);
                  setZoom(z);
                  saveProgressNow(bookmarks, completedSections, z);
                }}
                className="p-1.5 rounded border border-slate-200 hover:bg-slate-50"
                title="Thu nhỏ"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  const z = Math.min(140, zoom + 10);
                  setZoom(z);
                  saveProgressNow(bookmarks, completedSections, z);
                }}
                className="p-1.5 rounded border border-slate-200 hover:bg-slate-50"
                title="Phóng to"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Highlighter Pen Controls */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 inline-flex items-center gap-1.5">
                <Highlighter className="w-3.5 h-3.5 text-amber-600" /> Bút Highlight dòng
              </span>
              {activePen && (
                <button
                  onClick={() => setActivePen(null)}
                  className="text-[11px] font-medium text-slate-600 hover:text-slate-900 underline"
                >
                  Tắt bút
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {PEN_OPTIONS.map((pen) => {
                const isSelected = activePen === pen.id;
                return (
                  <button
                    key={pen.id}
                    type="button"
                    onClick={() => setActivePen(isSelected ? null : pen.id)}
                    className={`px-2 py-1.5 rounded-lg border text-[11px] font-medium flex items-center justify-center gap-1.5 transition ${
                      isSelected ? pen.activeClass : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full border ${pen.swatch}`} />
                    {pen.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              {activePen
                ? 'Đang bật bút: nhấp vào bất kỳ dòng lý thuyết hoặc phương trình nào bên phải để tô màu ghi nhớ.'
                : 'Chọn một màu bút rồi nhấp vào dòng cần đánh dấu bên phải (tự lưu trên máy).'}
            </p>

            <label className="flex items-center justify-between pt-2 border-t border-slate-200/80 text-[11px] text-slate-700 cursor-pointer">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" /> Tô đậm từ khoá & bẫy thi
              </span>
              <input
                type="checkbox"
                checked={autoHighlightCues}
                onChange={(e) => setAutoHighlightCues(e.target.checked)}
                className="rounded border-slate-300 text-[#1E40AF]"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Mục lục Phần A</div>
            {filteredSections.map((sec) => {
              const isActive = activeSectionId === sec.id;
              const isDone = completedSections.includes(sec.id);
              const isMarked = bookmarks.includes(sec.id);
              const hasPersonalNote = Boolean(sectionNotes[sec.id]?.trim());
              return (
                <button
                  key={sec.id}
                  onClick={() => {
                    setActiveSectionId(sec.id);
                    saveProgressNow(bookmarks, completedSections, zoom, sec.id);
                  }}
                  className={`w-full p-2.5 rounded-lg text-left text-xs border transition flex items-start justify-between gap-2 ${
                    isActive
                      ? 'border-[#1E40AF] bg-blue-50 text-[#1E40AF] font-semibold'
                      : 'border-transparent hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="leading-snug">{sec.title}</span>
                  <span className="flex items-center gap-1 shrink-0 mt-0.5">
                    {hasPersonalNote && <StickyNote className="w-3.5 h-3.5 text-sky-600" />}
                    {isMarked && <Bookmark className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />}
                    {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Reading Canvas */}
        <div
          ref={readerRef}
          className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 max-h-[78vh] overflow-y-auto space-y-6"
        >
          {statusMsg && (
            <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-[#1E40AF] flex justify-between">
              <span>{statusMsg}</span>
              <button onClick={() => setStatusMsg('')} className="font-semibold">
                Đóng
              </button>
            </div>
          )}

          {activeChapter && (
            <div className="border-b border-slate-200 pb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-[#0284C7]">
                  {activeChapter.subject_name} · Phần A: Kiến thức cần nhớ
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-1">{activeChapter.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{activeChapter.description}</p>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-600">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-100/80 text-amber-950 font-medium">
                  Hiện tượng / Màu sắc
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-rose-100/80 text-rose-900 font-medium">
                  Điểm dễ nhầm
                </span>
              </div>
            </div>
          )}

          {filteredSections.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              Không tìm thấy mục lý thuyết phù hợp.
            </div>
          ) : (
            filteredSections.map((sec) => {
              const isDone = completedSections.includes(sec.id);
              const isMarked = bookmarks.includes(sec.id);
              const hasAnyHighlight = Object.keys(userHighlights).some((k) => k.startsWith(`${sec.id}:`));
              const isNoteOpen = Boolean(openNoteIds[sec.id]);
              const noteText = sectionNotes[sec.id] || '';

              return (
                <article
                  key={sec.id}
                  onMouseEnter={() => setActiveSectionId(sec.id)}
                  className={`p-5 sm:p-6 rounded-xl border transition space-y-4 ${
                    activeSectionId === sec.id ? 'border-[#0284C7] bg-slate-50/30' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                    <h4 className="text-base font-bold text-slate-900">{sec.title}</h4>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {hasAnyHighlight && (
                        <button
                          onClick={() => clearSectionHighlights(sec.id)}
                          className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-medium text-slate-600 hover:bg-slate-50 inline-flex items-center gap-1"
                          title="Xoá hết highlight trong mục này"
                        >
                          <Eraser className="w-3 h-3" /> Xoá tô màu
                        </button>
                      )}
                      <button
                        onClick={() => setOpenNoteIds((prev) => ({ ...prev, [sec.id]: !prev[sec.id] }))}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition ${
                          noteText.trim() || isNoteOpen
                            ? 'border-sky-300 bg-sky-50 text-sky-800'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <StickyNote className="w-3.5 h-3.5" />
                        {noteText.trim() ? 'Lưu ý của em (đã ghi)' : 'Ghi lưu ý riêng'}
                      </button>
                      <button
                        onClick={() => toggleBookmark(sec.id)}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition ${
                          isMarked
                            ? 'border-amber-300 bg-amber-50 text-amber-800'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isMarked ? 'fill-amber-500 text-amber-600' : ''}`} />
                        {isMarked ? 'Đã đánh dấu' : 'Đánh dấu'}
                      </button>
                      {user.role === 'STUDENT' && (
                        <button
                          onClick={() => toggleComplete(sec.id)}
                          className={`px-2.5 py-1 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition ${
                            isDone
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isDone ? 'Đã nắm vững' : 'Đánh dấu đã học'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Main Theory Body with accurate chemistry rendering & interactive highlighter */}
                  <div style={{ fontSize: `${zoom}%` }}>
                    <ChemistryText
                      text={sec.content}
                      className="text-slate-800"
                      highlightImportant={autoHighlightCues}
                      highlightKeyPrefix={String(sec.id)}
                      userHighlights={userHighlights}
                      activePenColor={activePen}
                      onToggleLineHighlight={handleToggleLineHighlight}
                    />
                  </div>

                  {/* Structured Built-in Warnings & Tips Callout Boxes */}
                  {sec.notes && sec.notes.length > 0 && (
                    <div className="space-y-3 pt-2">
                      {sec.notes.map((note, nIdx) => {
                        const isWarn = note.type === 'warning';
                        return (
                          <div
                            key={nIdx}
                            className={`rounded-xl border-l-4 border p-4 ${
                              isWarn
                                ? 'bg-amber-50/75 border-amber-200 border-l-amber-500 text-amber-950'
                                : 'bg-sky-50/75 border-sky-200 border-l-sky-500 text-sky-950'
                            }`}
                          >
                            <div
                              className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wide mb-2 ${
                                isWarn ? 'text-amber-800' : 'text-sky-800'
                              }`}
                            >
                              {isWarn ? (
                                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                              ) : (
                                <Lightbulb className="w-4 h-4 shrink-0 text-sky-600" />
                              )}
                              <span>{note.title}</span>
                            </div>
                            <ul className="space-y-1.5 text-[13.5px] leading-relaxed">
                              {note.items.map((item, iIdx) => (
                                <li key={iIdx} className="flex items-start gap-2">
                                  <span className="font-bold mt-0.5">{isWarn ? '!' : '•'}</span>
                                  <div className="flex-1">
                                    <ChemistryText text={item} highlightImportant={false} />
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Interactive Personal Student Note Box */}
                  {isNoteOpen && (
                    <div className="rounded-xl bg-blue-50/40 border border-sky-200 p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#1E40AF] inline-flex items-center gap-1.5">
                          <StickyNote className="w-3.5 h-3.5" /> Lưu ý riêng của em (tự lưu trên thiết bị)
                        </span>
                        {noteSavedId === sec.id && (
                          <span className="text-[11px] font-medium text-emerald-700">Đã lưu ghi chú</span>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={noteText}
                        onChange={(e) => handlePersonalNoteChange(sec.id, e.target.value)}
                        placeholder="Ghi nhanh mẹo nhớ, công thức dễ quên hoặc lỗi sai em từng gặp ở mục này..."
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800"
                      />
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Part A PDF Modal (Strictly Sliced - Zero Part B/C Leakage) */}
      {showPdfModal && pdfPreviewUrl && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-900">Tài liệu PDF Phần A – {activeChapter?.title}</h4>
                <p className="text-xs text-slate-500">
                  Chỉ hiển thị phần Kiến thức cần nhớ (đã tách an toàn khỏi Phần B & C)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={downloadPartAPdf}
                  className="px-3 py-1.5 bg-[#1E40AF] text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Tải xuống PDF
                </button>
                <button
                  onClick={() => setShowPdfModal(false)}
                  className="px-3 py-1.5 border border-slate-300 text-xs font-medium rounded-lg hover:bg-slate-50"
                >
                  Đóng
                </button>
              </div>
            </div>
            <iframe src={pdfPreviewUrl} title="PDF Phần A" className="w-full flex-1 border-0" />
          </div>
        </div>
      )}
    </div>
  );
};

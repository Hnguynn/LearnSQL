import { useRef, useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Moon,
  Save,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { api } from '../api';
import type { UserProfile } from '../types';

export function SettingsPage({
  profile,
  onProfileUpdated,
}: {
  profile: UserProfile;
  onProfileUpdated: (p: UserProfile) => void;
}) {
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const saveSettings = async (nextTheme?: 'dark' | 'light') => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await api.patch<{ profile: UserProfile }>('/settings', {
        display_name: displayName,
        theme: nextTheme ?? profile.theme,
      });
      onProfileUpdated(res.profile);
      setNotice({ type: 'ok', text: 'Đã lưu cài đặt thành công.' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi lưu cài đặt' });
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await api.post<{ message: string }>('/settings/restore/json', parsed);
      setNotice({ type: 'ok', text: res.message });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'File backup JSON không hợp lệ' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReset = async () => {
    setNotice(null);
    try {
      const res = await api.post<{ message: string }>('/settings/reset');
      setNotice({ type: 'ok', text: res.message });
      setConfirmReset(false);
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Lỗi đặt lại tiến độ' });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Cài đặt & Sao lưu dữ liệu
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Toàn bộ tiến độ được lưu cục bộ trong SQLite (`database/app.sqlite`), không cần Internet.
        </p>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            notice.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice.text}</span>
        </div>
      )}

      {/* Profile & Theme */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold">Thông tin học viên & Giao diện</h2>
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Tên hiển thị
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
            />
            <button
              type="button"
              disabled={saving}
              onClick={() => saveSettings()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              Lưu
            </button>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Chế độ màu
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => saveSettings('dark')}
              className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-medium ${
                profile.theme === 'dark'
                  ? 'border-blue-500 bg-blue-600/10 text-blue-600 dark:text-blue-400'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Moon className="h-4 w-4" />
              Dark Mode (Mặc định)
            </button>
            <button
              type="button"
              onClick={() => saveSettings('light')}
              className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-medium ${
                profile.theme === 'light'
                  ? 'border-blue-500 bg-blue-600/10 text-blue-600 dark:text-blue-400'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Sun className="h-4 w-4" />
              Light Mode
            </button>
          </div>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold">Sao lưu & Khôi phục dữ liệu (Local)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <a
            href="/api/settings/backup/json"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Download className="h-4 w-4 text-blue-500" />
            Xuất Backup JSON
          </a>

          <a
            href="/api/settings/backup/sqlite"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Database className="h-4 w-4 text-emerald-500" />
            Tải file SQLite (.sqlite)
          </a>
        </div>

        <div className="pt-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleRestoreFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Upload className="h-4 w-4" />
            Khôi phục dữ liệu từ file JSON Backup
          </button>
        </div>
      </div>

      {/* Danger zone */}
      <div className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50/50 p-6 dark:border-rose-500/30 dark:bg-rose-500/5">
        <h2 className="text-base font-bold text-rose-700 dark:text-rose-400">Vùng nguy hiểm</h2>
        <p className="text-xs text-rose-700/80 dark:text-rose-300/80">
          Xóa toàn bộ lịch sử trả lời, tiến độ ngày học, streak và lịch ôn tập. Dữ liệu bài học và ngân hàng câu hỏi vẫn được giữ nguyên.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/40 dark:bg-transparent dark:text-rose-400"
          >
            <Trash2 className="h-4 w-4" />
            Đặt lại toàn bộ tiến độ
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Xác nhận xóa tiến độ
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Hủy
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

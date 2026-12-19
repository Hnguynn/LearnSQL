import { Router } from 'express';
import { getDb } from '../db/connection.js';
import {
  exportJsonBackup,
  getSqliteFileBuffer,
  resetUserProgress,
  restoreJsonBackup,
  type BackupPayload,
} from '../services/backupService.js';

export const settingsRouter = Router();

settingsRouter.get('/', (_req, res) => {
  try {
    const db = getDb();
    const profile = db.prepare('SELECT * FROM user_profile WHERE id = 1').get();
    res.json({ profile });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tải cài đặt' });
  }
});

settingsRouter.patch('/', (req, res) => {
  try {
    const db = getDb();
    const { display_name, theme } = req.body ?? {};
    const current = db.prepare('SELECT * FROM user_profile WHERE id = 1').get() as {
      display_name: string;
      theme: 'dark' | 'light';
    };

    const nextName =
      typeof display_name === 'string' && display_name.trim() ? display_name.trim() : current.display_name;
    const nextTheme = theme === 'light' || theme === 'dark' ? theme : current.theme;

    db.prepare(`
      UPDATE user_profile
      SET display_name = ?, theme = ?, updated_at = datetime('now', 'localtime')
      WHERE id = 1
    `).run(nextName, nextTheme);

    const updated = db.prepare('SELECT * FROM user_profile WHERE id = 1').get();
    res.json({ profile: updated });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Lỗi lưu cài đặt' });
  }
});

settingsRouter.get('/backup/json', (_req, res) => {
  try {
    const payload = exportJsonBackup();
    const fileName = `sql-daily-backup-${new Date().toISOString().slice(0, 10)}.json`;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send(JSON.stringify(payload, null, 2));
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi xuất JSON backup' });
  }
});

settingsRouter.get('/backup/sqlite', (_req, res) => {
  try {
    const buffer = getSqliteFileBuffer();
    const fileName = `sql-daily-${new Date().toISOString().slice(0, 10)}.sqlite`;
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tải file SQLite' });
  }
});

settingsRouter.post('/restore/json', (req, res) => {
  try {
    restoreJsonBackup(req.body as BackupPayload);
    res.json({ ok: true, message: 'Khôi phục dữ liệu từ backup JSON thành công!' });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Lỗi khôi phục dữ liệu' });
  }
});

settingsRouter.post('/reset', (_req, res) => {
  try {
    resetUserProgress();
    res.json({ ok: true, message: 'Đã đặt lại toàn bộ tiến độ học tập.' });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi đặt lại tiến độ' });
  }
});

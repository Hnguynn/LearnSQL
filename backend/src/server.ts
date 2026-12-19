import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { getDb, ROOT_DIR } from './db/connection.js';
import { dashboardRouter } from './routes/dashboard.js';
import { dailyRouter } from './routes/daily.js';
import { knowledgeRouter } from './routes/knowledge.js';
import { questionsRouter } from './routes/questions.js';
import { reviewRouter } from './routes/review.js';
import { statsRouter } from './routes/stats.js';
import { settingsRouter } from './routes/settings.js';

const PORT = Number(process.env.PORT ?? 3001);

// Ensure database is initialized & seeded on startup
getDb();

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Mount API routes
app.use('/api/dashboard', dashboardRouter);
app.use('/api/daily', dailyRouter);
app.use('/api/knowledge', knowledgeRouter);
app.use('/api/questions', questionsRouter);
app.use('/api/review', reviewRouter);
app.use('/api/stats', statsRouter);
app.use('/api/settings', settingsRouter);

// Serve built frontend in production mode
const frontendDist = path.join(ROOT_DIR, 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('/{*splat}', (req, res) => {
    if (!req.path.startsWith('/api/')) {
      res.sendFile(path.join(frontendDist, 'index.html'));
    } else {
      res.status(404).json({ error: 'API endpoint not found' });
    }
  });
}

app.listen(PORT, () => {
  console.log(`SQL Daily Learning Platform backend listening on http://localhost:${PORT}`);
});

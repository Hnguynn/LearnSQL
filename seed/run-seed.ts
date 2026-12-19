import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { TOPICS, LESSONS } from './topics-lessons.js';
import { DOCUMENT_QUESTIONS } from './questions-doc.js';
import { EXTRA_QUESTIONS } from './questions-extra.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DB_PATH = path.join(ROOT_DIR, 'database', 'app.sqlite');
const SCHEMA_PATH = path.join(ROOT_DIR, 'database', 'schema.sql');

export function seedDatabase(targetDbPath: string = DB_PATH, verbose = true): void {
  fs.mkdirSync(path.dirname(targetDbPath), { recursive: true });
  const db = new DatabaseSync(targetDbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf-8');
  db.exec(schemaSql);

  // Check if already seeded
  const existingTopics = db.prepare('SELECT COUNT(*) AS cnt FROM topics').get() as { cnt: number };
  if (existingTopics.cnt > 0) {
    if (verbose) {
      console.log(`Database already seeded (${existingTopics.cnt} topics found). Skipping duplicate seed.`);
    }
    db.close();
    return;
  }

  db.exec('BEGIN TRANSACTION;');
  try {
    // 1. Default profile & statistics
    db.prepare(`
      INSERT OR IGNORE INTO user_profile (id, display_name, theme, daily_goal_lessons, daily_goal_questions)
      VALUES (1, 'Học viên SQL', 'dark', 2, 2)
    `).run();

    db.prepare(`
      INSERT OR IGNORE INTO user_statistics (id, current_streak, longest_streak, total_study_days, total_questions_answered, total_correct, milestones_reached_json)
      VALUES (1, 0, 0, 0, 0, 0, '[]')
    `).run();

    // 2. Topics
    const insertTopic = db.prepare(`
      INSERT INTO topics (slug, name, description, order_index, mastery_level, mastery_score)
      VALUES (?, ?, ?, ?, 'Beginner', 0)
    `);
    const topicIdBySlug = new Map<string, number>();
    for (const t of TOPICS) {
      const res = insertTopic.run(t.slug, t.name, t.description, t.order_index);
      topicIdBySlug.set(t.slug, Number(res.lastInsertRowid));
    }

    // 3. Lessons (36 lessons: 2 per day x 18 days)
    const insertLesson = db.prepare(`
      INSERT INTO lessons (
        topic_id, day_number, slot_number, title, theory_md, syntax_sql,
        example_sql, component_breakdown_json, common_mistakes_json, real_world_example
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const lessonIdByDaySlot = new Map<string, number>();
    const firstLessonByTopic = new Map<string, number>();

    for (const l of LESSONS) {
      const topicId = topicIdBySlug.get(l.topic_slug);
      if (!topicId) throw new Error(`Unknown topic_slug in lesson: ${l.topic_slug}`);
      const res = insertLesson.run(
        topicId,
        l.day_number,
        l.slot_number,
        l.title,
        l.theory_md,
        l.syntax_sql,
        l.example_sql,
        JSON.stringify(l.component_breakdown),
        JSON.stringify(l.common_mistakes),
        l.real_world_example
      );
      const lessonId = Number(res.lastInsertRowid);
      lessonIdByDaySlot.set(`${l.day_number}-${l.slot_number}`, lessonId);
      if (!firstLessonByTopic.has(l.topic_slug)) {
        firstLessonByTopic.set(l.topic_slug, lessonId);
      }
    }

    // 4. Questions (Document + System)
    const insertQuestion = db.prepare(`
      INSERT INTO questions (
        topic_id, lesson_id, doc_ref, source, question_type, difficulty,
        title, prompt_md, schema_hint, solution_sql, explanation_md,
        requires_order, required_patterns_json, order_index
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertOption = db.prepare(`
      INSERT INTO question_options (question_id, label, content, is_correct)
      VALUES (?, ?, ?, ?)
    `);

    const allQuestions = [...DOCUMENT_QUESTIONS, ...EXTRA_QUESTIONS];
    let orderIdx = 1;
    for (const q of allQuestions) {
      const topicId = topicIdBySlug.get(q.topic_slug);
      if (!topicId) throw new Error(`Unknown topic_slug in question: ${q.topic_slug}`);
      const lessonId =
        q.day_number && q.slot_number
          ? lessonIdByDaySlot.get(`${q.day_number}-${q.slot_number}`) ?? firstLessonByTopic.get(q.topic_slug) ?? null
          : firstLessonByTopic.get(q.topic_slug) ?? null;

      const res = insertQuestion.run(
        topicId,
        lessonId,
        q.doc_ref,
        q.source,
        q.question_type,
        q.difficulty,
        q.title,
        q.prompt_md,
        q.schema_hint,
        q.solution_sql,
        q.explanation_md,
        q.requires_order ? 1 : 0,
        q.required_patterns ? JSON.stringify(q.required_patterns) : null,
        // Store day_number * 10 + slot_number for daily-assigned questions at the end? No, store orderIdx cleanly and resolve via lesson_id
        orderIdx++
      );
      const qId = Number(res.lastInsertRowid);

      if (q.options && q.options.length > 0) {
        for (const opt of q.options) {
          insertOption.run(qId, opt.label, opt.content, opt.is_correct ? 1 : 0);
        }
      }
    }

    db.exec('COMMIT;');
    if (verbose) {
      console.log(`Seeded successfully: ${TOPICS.length} topics, ${LESSONS.length} lessons, ${allQuestions.length} questions (${DOCUMENT_QUESTIONS.length} document + ${EXTRA_QUESTIONS.length} system).`);
    }
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  } finally {
    db.close();
  }
}

// Allow direct CLI execution
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  seedDatabase();
}

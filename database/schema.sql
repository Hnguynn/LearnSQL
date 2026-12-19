PRAGMA foreign_keys = ON;

-- 1. User Profile (local single-user)
CREATE TABLE IF NOT EXISTS user_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  display_name TEXT NOT NULL DEFAULT 'Học viên SQL',
  theme TEXT NOT NULL DEFAULT 'dark' CHECK (theme IN ('dark', 'light')),
  daily_goal_lessons INTEGER NOT NULL DEFAULT 2,
  daily_goal_questions INTEGER NOT NULL DEFAULT 2,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 2. SQL Topics (18 topics)
CREATE TABLE IF NOT EXISTS topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  mastery_level TEXT NOT NULL DEFAULT 'Beginner'
    CHECK (mastery_level IN ('Beginner', 'Learning', 'Developing', 'Proficient', 'Mastered')),
  mastery_score REAL NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 3. Lessons (36 lessons: 2 per day for 18 days)
CREATE TABLE IF NOT EXISTS lessons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL,
  slot_number INTEGER NOT NULL CHECK (slot_number IN (1, 2)),
  title TEXT NOT NULL,
  theory_md TEXT NOT NULL,
  syntax_sql TEXT NOT NULL,
  example_sql TEXT NOT NULL,
  component_breakdown_json TEXT NOT NULL, -- JSON array of { token, meaning }
  common_mistakes_json TEXT NOT NULL,     -- JSON array of strings
  real_world_example TEXT NOT NULL,
  is_completed INTEGER NOT NULL DEFAULT 0 CHECK (is_completed IN (0, 1)),
  completed_at TEXT,
  UNIQUE(day_number, slot_number)
);

-- 4. Questions (Document + System supplemental)
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  lesson_id INTEGER REFERENCES lessons(id) ON DELETE SET NULL,
  doc_ref TEXT,                           -- e.g. 'Bài 1', 'Bài 82', NULL for system
  source TEXT NOT NULL DEFAULT 'document' CHECK (source IN ('document', 'system')),
  question_type TEXT NOT NULL DEFAULT 'sql' CHECK (question_type IN ('sql', 'multiple_choice')),
  difficulty TEXT NOT NULL DEFAULT 'Easy' CHECK (difficulty IN ('Easy', 'Medium', 'Hard', 'Advanced')),
  title TEXT NOT NULL,
  prompt_md TEXT NOT NULL,
  schema_hint TEXT,
  solution_sql TEXT,
  explanation_md TEXT NOT NULL,
  requires_order INTEGER NOT NULL DEFAULT 0 CHECK (requires_order IN (0, 1)),
  required_patterns_json TEXT,            -- JSON array of regex/keyword requirements
  order_index INTEGER NOT NULL DEFAULT 0
);

-- 5. Question Options (for multiple choice questions)
CREATE TABLE IF NOT EXISTS question_options (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  label TEXT NOT NULL,                    -- 'A', 'B', 'C', 'D'
  content TEXT NOT NULL,
  is_correct INTEGER NOT NULL DEFAULT 0 CHECK (is_correct IN (0, 1))
);

-- 6. User Answers (attempt history)
CREATE TABLE IF NOT EXISTS user_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  submitted_sql TEXT,
  selected_option_id INTEGER REFERENCES question_options(id) ON DELETE SET NULL,
  is_correct INTEGER NOT NULL CHECK (is_correct IN (0, 1)),
  error_message TEXT,
  execution_ms INTEGER DEFAULT 0,
  context TEXT NOT NULL DEFAULT 'practice' CHECK (context IN ('daily', 'practice', 'review')),
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 7. Daily Progress (exactly 2 lessons + 2 questions per study day)
CREATE TABLE IF NOT EXISTS daily_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  study_date TEXT NOT NULL UNIQUE,        -- YYYY-MM-DD
  day_number INTEGER NOT NULL,
  lesson1_id INTEGER NOT NULL REFERENCES lessons(id),
  lesson1_done INTEGER NOT NULL DEFAULT 0 CHECK (lesson1_done IN (0, 1)),
  lesson2_id INTEGER NOT NULL REFERENCES lessons(id),
  lesson2_done INTEGER NOT NULL DEFAULT 0 CHECK (lesson2_done IN (0, 1)),
  question1_id INTEGER NOT NULL REFERENCES questions(id),
  question1_done INTEGER NOT NULL DEFAULT 0 CHECK (question1_done IN (0, 1)),
  question2_id INTEGER NOT NULL REFERENCES questions(id),
  question2_done INTEGER NOT NULL DEFAULT 0 CHECK (question2_done IN (0, 1)),
  is_completed INTEGER NOT NULL DEFAULT 0 CHECK (is_completed IN (0, 1)),
  completed_at TEXT
);

-- 8. Spaced Repetition Review Schedule
CREATE TABLE IF NOT EXISTS review_schedule (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id INTEGER NOT NULL UNIQUE REFERENCES questions(id) ON DELETE CASCADE,
  repetition_stage INTEGER NOT NULL DEFAULT 0, -- 0=wrong/new, 1=1d, 2=3d, 3=7d, 4=14d, 5=30d
  ease_status TEXT NOT NULL DEFAULT 'learning'
    CHECK (ease_status IN ('wrong', 'learning', 'developing', 'mastered')),
  next_review_date TEXT NOT NULL,              -- YYYY-MM-DD
  last_reviewed_at TEXT,
  correct_count INTEGER NOT NULL DEFAULT 0,
  wrong_count INTEGER NOT NULL DEFAULT 0
);

-- 9. Study Sessions (for heatmap & analytics)
CREATE TABLE IF NOT EXISTS study_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  study_date TEXT NOT NULL,                    -- YYYY-MM-DD
  activity_type TEXT NOT NULL CHECK (activity_type IN ('lesson', 'daily_quiz', 'practice', 'review')),
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  items_completed INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 10. User Statistics (single row aggregate)
CREATE TABLE IF NOT EXISTS user_statistics (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  total_study_days INTEGER NOT NULL DEFAULT 0,
  total_questions_answered INTEGER NOT NULL DEFAULT 0,
  total_correct INTEGER NOT NULL DEFAULT 0,
  last_completed_date TEXT,
  milestones_reached_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_lessons_topic ON lessons(topic_id);
CREATE INDEX IF NOT EXISTS idx_lessons_day ON lessons(day_number, slot_number);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_questions_lesson ON questions(lesson_id);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_questions_source ON questions(source);
CREATE INDEX IF NOT EXISTS idx_user_answers_question ON user_answers(question_id);
CREATE INDEX IF NOT EXISTS idx_user_answers_created ON user_answers(created_at);
CREATE INDEX IF NOT EXISTS idx_user_answers_context ON user_answers(context);
CREATE INDEX IF NOT EXISTS idx_daily_progress_date ON daily_progress(study_date);
CREATE INDEX IF NOT EXISTS idx_review_schedule_due ON review_schedule(next_review_date, ease_status);
CREATE INDEX IF NOT EXISTS idx_study_sessions_date ON study_sessions(study_date);

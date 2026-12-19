export type MasteryLevel = 'Beginner' | 'Learning' | 'Developing' | 'Proficient' | 'Mastered';
export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Advanced';

export interface UserProfile {
  id: number;
  display_name: string;
  theme: 'dark' | 'light';
  daily_goal_lessons: number;
  daily_goal_questions: number;
}

export interface TopicSummary {
  id: number;
  slug: string;
  name: string;
  description: string;
  order_index: number;
  mastery_level: MasteryLevel;
  mastery_score: number;
  total_questions?: number;
  completed_lessons?: number;
  total_lessons?: number;
}

export interface LessonComponentBreakdown {
  token: string;
  meaning: string;
}

export interface Lesson {
  id: number;
  topic_id: number;
  topic_name: string;
  topic_slug: string;
  day_number: number;
  slot_number: 1 | 2;
  title: string;
  theory_md: string;
  syntax_sql: string;
  example_sql: string;
  component_breakdown: LessonComponentBreakdown[];
  common_mistakes: string[];
  real_world_example: string;
  is_completed: boolean;
  completed_at: string | null;
}

export interface QuestionOption {
  id: number;
  label: string;
  content: string;
}

export interface QuestionSummary {
  id: number;
  topic_id: number;
  topic_name: string;
  topic_slug: string;
  lesson_id: number | null;
  doc_ref: string | null;
  source: 'document' | 'system';
  question_type: 'sql' | 'multiple_choice';
  difficulty: Difficulty;
  title: string;
  prompt_md: string;
  schema_hint: string | null;
  requires_order: boolean;
  attempt_count?: number;
  last_is_correct?: number | null;
  repetition_stage?: number | null;
  ease_status?: string | null;
  next_review_date?: string | null;
  correct_count?: number;
  wrong_count?: number;
  options?: QuestionOption[];
}

export interface QuestionHistoryItem {
  id: number;
  submitted_sql: string | null;
  selected_option_id: number | null;
  is_correct: number;
  error_message: string | null;
  execution_ms: number;
  context: string;
  created_at: string;
}

export interface QuestionDetail extends QuestionSummary {
  solution_sql: string | null;
  explanation_md: string;
  options: QuestionOption[];
  history: QuestionHistoryItem[];
}

export interface QueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  executionMs: number;
  executedSql?: string;
}

export interface EvaluationResult {
  is_correct: boolean;
  error_message: string | null;
  user_result: QueryResult | null;
  expected_result: QueryResult | null;
  solution_sql: string | null;
  explanation_md: string;
  correct_option_id?: number | null;
  execution_ms: number;
}

export interface HeatmapCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  completed_day: boolean;
}

export interface WeeklyPerfPoint {
  date: string;
  label: string;
  correct: number;
  wrong: number;
}

export interface DashboardData {
  profile: UserProfile;
  metrics: {
    current_streak: number;
    longest_streak: number;
    total_study_days: number;
    total_questions: number;
    total_correct: number;
    accuracy: number;
    mastered_topics: number;
    total_topics: number;
    milestones_reached: number[];
    due_reviews: number;
    wrong_reviews: number;
  };
  today: {
    study_date: string;
    day_number: number;
    lesson1_title: string;
    lesson1_done: boolean;
    lesson2_title: string;
    lesson2_done: boolean;
    question1_title: string;
    question1_done: boolean;
    question2_title: string;
    question2_done: boolean;
    completed_tasks: number;
    total_tasks: number;
    is_completed: boolean;
    quiz_unlocked: boolean;
  };
  heatmap: HeatmapCell[];
  weekly_performance: WeeklyPerfPoint[];
  topic_mastery: TopicSummary[];
}

export interface DailyProgressData {
  study_date: string;
  day_number: number;
  lesson1: Lesson;
  lesson1_done: boolean;
  lesson2: Lesson;
  lesson2_done: boolean;
  question1: QuestionDetail;
  question1_done: boolean;
  question2: QuestionDetail;
  question2_done: boolean;
  quiz_unlocked: boolean;
  completed_tasks: number;
  total_tasks: number;
  is_completed: boolean;
  completed_at: string | null;
}

export interface SchemaTableInfo {
  name: string;
  columns: { name: string; type: string; pk: boolean }[];
  rowCount: number;
  sampleRows: Record<string, unknown>[];
}

export interface ReviewSummary {
  wrong: number;
  due_today: number;
  not_mastered: number;
  mastered: number;
  total_tracked: number;
  intervals_days: number[];
}

export interface ReviewItem {
  question_id: number;
  repetition_stage: number;
  ease_status: 'wrong' | 'learning' | 'developing' | 'mastered';
  next_review_date: string;
  last_reviewed_at: string | null;
  correct_count: number;
  wrong_count: number;
  title: string;
  doc_ref: string | null;
  source: 'document' | 'system';
  question_type: 'sql' | 'multiple_choice';
  difficulty: Difficulty;
  prompt_md: string;
  topic_name: string;
  topic_slug: string;
  is_due: boolean;
}

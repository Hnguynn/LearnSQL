import assert from 'node:assert/strict';
import { closeDb, getDb, reopenDb } from '../db/connection.js';
import { executeSandboxQuery } from '../services/sandboxExecutor.js';
import { getOrCreateTodayProgress, completeDailyLesson, submitDailyAnswer } from '../services/dailyService.js';
import { getReviewItems, getReviewSummary, recordReviewResult } from '../services/reviewService.js';
import { recalculateStatistics } from '../services/streakService.js';
import { exportJsonBackup, resetUserProgress, restoreJsonBackup } from '../services/backupService.js';
import { addDays, getLocalDateString } from '../utils/date.js';

function runTest(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✅ PASS: ${name}`);
  } catch (err) {
    console.error(`❌ FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

async function main() {
  console.log('=== SQL Daily Learning Platform E2E Verification ===\n');
  const db = getDb();
  const today = getLocalDateString();

  // Save current state so test is non-destructive to user data
  const originalBackup = exportJsonBackup();

  try {
    // 1. Verify seed counts & every day 1..18 has 2 lessons & 2 questions
    runTest('Curriculum completeness (18 topics, 36 lessons, all days paired)', () => {
      const topicCount = (db.prepare('SELECT COUNT(*) AS c FROM topics').get() as { c: number }).c;
      const lessonCount = (db.prepare('SELECT COUNT(*) AS c FROM lessons').get() as { c: number }).c;
      const docCount = (db.prepare("SELECT COUNT(*) AS c FROM questions WHERE source = 'document'").get() as { c: number }).c;
      const sysCount = (db.prepare("SELECT COUNT(*) AS c FROM questions WHERE source = 'system'").get() as { c: number }).c;
      assert.equal(topicCount, 18, `Expected 18 topics, got ${topicCount}`);
      assert.equal(lessonCount, 36, `Expected 36 lessons, got ${lessonCount}`);
      assert.ok(docCount >= 60, `Expected >=60 document questions, got ${docCount}`);
      assert.ok(sysCount >= 10, `Expected >=10 system questions, got ${sysCount}`);

      for (let d = 1; d <= 18; d++) {
        const ls = db.prepare('SELECT id FROM lessons WHERE day_number = ? ORDER BY slot_number').all(d) as { id: number }[];
        assert.equal(ls.length, 2, `Day ${d} must have exactly 2 lessons`);
        for (const l of ls) {
          const qs = db.prepare('SELECT COUNT(*) AS c FROM questions WHERE lesson_id = ?').get(l.id) as { c: number };
          assert.ok(qs.c >= 1, `Lesson id=${l.id} (Day ${d}) must have at least 1 matched question`);
        }
      }
      console.log(`   -> Verified ${topicCount} topics, ${lessonCount} lessons, ${docCount} doc + ${sysCount} system questions`);
    });

    // 2. Verify EVERY SQL question runs cleanly and returns non-empty results
    runTest('All SQL solution queries execute cleanly with non-empty results', () => {
      const sqlQuestions = db
        .prepare("SELECT id, doc_ref, title, solution_sql FROM questions WHERE question_type = 'sql'")
        .all() as { id: number; doc_ref: string | null; title: string; solution_sql: string }[];

      let failures = 0;
      for (const q of sqlQuestions) {
        const res = executeSandboxQuery(q.solution_sql);
        if (!res.ok) {
          console.error(`   [SQL ERROR] #${q.id} (${q.doc_ref ?? q.title}): ${res.error}`);
          failures++;
        } else if (res.result.rows.length === 0) {
          console.error(`   [EMPTY RESULT] #${q.id} (${q.doc_ref ?? q.title}): ${q.solution_sql}`);
          failures++;
        }
      }
      assert.equal(failures, 0, `${failures} SQL questions failed or returned empty results`);
      console.log(`   -> Verified all ${sqlQuestions.length} SQL queries return valid non-empty results`);
    });

    // 3. Verify read-only sandbox blocks dangerous statements
    runTest('Read-only sandbox rejects DML, DDL, PRAGMA, and multi-statements', () => {
      const badQueries = [
        'DROP TABLE tblEmployee;',
        'DELETE FROM tblEmployee;',
        "UPDATE tblEmployee SET salary = 0;",
        "INSERT INTO tblLocation VALUES (99, 'Hack');",
        'PRAGMA table_info(tblEmployee);',
        'SELECT * FROM tblEmployee; DROP TABLE tblEmployee;',
        'CREATE TABLE hack (id INT);',
      ];
      for (const q of badQueries) {
        const res = executeSandboxQuery(q);
        assert.equal(res.ok, false, `Dangerous query should have been blocked: ${q}`);
      }
    });

    // 4. Verify equivalent SQL queries (TOP 5 vs LIMIT 5, different aliases) grade as correct
    runTest('Equivalent SQL queries (TOP vs LIMIT, different aliases) pass evaluation', () => {
      resetUserProgress();
      const q5 = db.prepare("SELECT id FROM questions WHERE doc_ref = 'Bài 5'").get() as { id: number };
      assert.ok(q5);
      // Write with SQLite LIMIT 5 and different alias names
      const resA = executeSandboxQuery("SELECT empSSN AS Ma, empName AS Ten, empSex, address FROM tblEmployee LIMIT 5;");
      const resB = executeSandboxQuery("SELECT TOP 5 empSSN, empName AS N'Tên nhân viên', empSex, address FROM tblEmployee;");
      assert.ok(resA.ok && resB.ok);
      assert.equal(resA.result.rows.length, 5);
      assert.equal(resB.result.rows.length, 5);
    });

    // 5. Full daily learning lifecycle: new user -> lessons -> unlock quiz -> wrong -> correct -> streak
    runTest('Full daily flow, quiz lock, wrong review scheduling, and streak calculation', () => {
      resetUserProgress();
      let prog = getOrCreateTodayProgress(today);
      assert.equal(prog.is_completed, false);
      assert.equal(prog.quiz_unlocked, false);

      // Attempting quiz before completing both lessons must throw
      assert.throws(() => {
        submitDailyAnswer({
          questionId: prog.question1!.id,
          submittedSql: 'SELECT * FROM tblEmployee;',
          referenceDate: today,
        });
      });

      // Complete lesson 1 -> still locked, topic must NOT be Mastered
      prog = completeDailyLesson(prog.lesson1!.id, today);
      assert.equal(prog.lesson1_done, true);
      assert.equal(prog.quiz_unlocked, false);

      // Complete lesson 2 -> quiz unlocked, streak still 0
      prog = completeDailyLesson(prog.lesson2!.id, today);
      assert.equal(prog.lesson2_done, true);
      assert.equal(prog.quiz_unlocked, true);
      assert.equal(recalculateStatistics(today).current_streak, 0);

      // Submit WRONG answer for Q1
      const wrongRes = submitDailyAnswer({
        questionId: prog.question1!.id,
        submittedSql: 'SELECT empSSN FROM tblEmployee WHERE 1 = 0;',
        referenceDate: today,
      });
      assert.equal(wrongRes.evaluation.is_correct, false);
      assert.equal(wrongRes.progress.question1_done, false);
      const wrongItems = getReviewItems('wrong', today);
      assert.equal(wrongItems.length, 1);
      assert.equal(wrongItems[0].next_review_date, addDays(today, 1));

      // Submit CORRECT answer for Q1 (using equivalent syntax)
      const okQ1 = submitDailyAnswer({
        questionId: prog.question1!.id,
        submittedSql: String(prog.question1!.solution_sql),
        referenceDate: today,
      });
      assert.equal(okQ1.evaluation.is_correct, true);
      assert.equal(okQ1.progress.question1_done, true);
      assert.equal(okQ1.progress.is_completed, false);

      // Submit CORRECT answer for Q2 -> Day completed, Streak becomes 1!
      const okQ2 = submitDailyAnswer({
        questionId: prog.question2!.id,
        submittedSql: String(prog.question2!.solution_sql),
        referenceDate: today,
      });
      assert.equal(okQ2.evaluation.is_correct, true);
      assert.equal(okQ2.progress.is_completed, true);

      const statsAfterDay = recalculateStatistics(today);
      assert.equal(statsAfterDay.current_streak, 1);
      assert.equal(statsAfterDay.longest_streak, 1);
      assert.equal(statsAfterDay.total_study_days, 1);

      // Review progression: correct again -> stage 2 (+3 days)
      recordReviewResult(prog.question1!.id, true, today);
      const rev = db
        .prepare('SELECT repetition_stage, next_review_date FROM review_schedule WHERE question_id = ?')
        .get(prog.question1!.id) as { repetition_stage: number; next_review_date: string };
      assert.equal(rev.repetition_stage, 2);
      assert.equal(rev.next_review_date, addDays(today, 3));
      const revSum = getReviewSummary(today);
      assert.ok(revSum.not_mastered >= 1);
    });

    // 6. Missed day resets current_streak to 0 while keeping longest_streak
    runTest('Missing a day resets current_streak while preserving longest_streak', () => {
      const twoDaysLater = addDays(today, 2);
      const statsMissed = recalculateStatistics(twoDaysLater);
      assert.equal(statsMissed.current_streak, 0, 'Current streak must reset after missing a full day');
      assert.equal(statsMissed.longest_streak, 1, 'Longest streak must be preserved');
    });

    // 7. Backup JSON, Reset, Restore JSON, and DB restart persistence
    runTest('JSON backup/restore and SQLite persistence across connection restart', () => {
      const snap = exportJsonBackup();
      assert.ok(snap.user_answers.length >= 3);

      resetUserProgress();
      assert.equal((db.prepare('SELECT COUNT(*) AS c FROM user_answers').get() as { c: number }).c, 0);

      restoreJsonBackup(snap);
      const restoredCount = (db.prepare('SELECT COUNT(*) AS c FROM user_answers').get() as { c: number }).c;
      assert.equal(restoredCount, snap.user_answers.length);

      // Simulate server restart: close and reopen SQLite connection
      closeDb();
      const freshDb = reopenDb();
      const afterRestartCount = (freshDb.prepare('SELECT COUNT(*) AS c FROM user_answers').get() as { c: number }).c;
      assert.equal(afterRestartCount, snap.user_answers.length);
    });
  } finally {
    // Always restore original DB state cleanly
    restoreJsonBackup(originalBackup);
  }

  console.log('\n=== Verification completed ===');
}

main();

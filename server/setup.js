import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { createConnection } from 'mariadb';
import {
  CURRICULUM_MODULES,
  FLASHCARDS_DATA,
  INITIAL_EVENTS,
  INITIAL_MEMOS,
  INITIAL_QUIZ_ATTEMPTS,
  INITIAL_USERS,
  QUIZ_BANKS,
  FINAL_EXAM_QUESTIONS,
} from '../src/course-data.js';
import { databaseConfig, databaseName, pool } from './db.js';
import { hashPassword } from './passwords.js';

const checkSeedPassword = (name) => {
  const password = process.env[name];
  if (!password || password.startsWith('replace_') || password.length < 12) {
    throw new Error(`${name} must be set in .env to a unique password of at least 12 characters.`);
  }
  return password;
};

const seedDatabase = async () => {
  const studentHash = await hashPassword(checkSeedPassword('SEED_STUDENT_PASSWORD'));
  const teacherHash = await hashPassword(checkSeedPassword('SEED_TEACHER_PASSWORD'));

  for (const user of INITIAL_USERS) {
    const passwordHash = user.isActivated
      ? user.role === 'teacher' ? teacherHash : studentHash
      : null;
    await pool.query(
      `INSERT IGNORE INTO app_users
        (user_id, full_name, email, role, password_hash, is_activated, retake_grants)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        user.fullName,
        user.email,
        user.role,
        passwordHash,
        user.isActivated,
        user.retakeGrants || 0,
      ],
    );
    await pool.query('INSERT IGNORE INTO user_settings (user_id) VALUES (?)', [user.id]);
  }

  for (const module of CURRICULUM_MODULES) {
    await pool.query(
      `INSERT INTO modules (module_id, code, title, subtitle, duration, summary)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE code=VALUES(code), title=VALUES(title),
         subtitle=VALUES(subtitle), duration=VALUES(duration), summary=VALUES(summary)`,
      [module.id, module.code, module.title, module.subtitle, module.duration, module.summary],
    );
    await pool.query('DELETE FROM lesson_sections WHERE module_id = ?', [module.id]);
    for (const [index, section] of module.sections.entries()) {
      const { heading, ...content } = section;
      await pool.query(
        `INSERT INTO lesson_sections (module_id, sort_order, heading, content_json)
         VALUES (?, ?, ?, ?)`,
        [module.id, index + 1, heading, JSON.stringify(content)],
      );
    }
  }

  for (const card of FLASHCARDS_DATA) {
    const module = CURRICULUM_MODULES.find((item) => item.code === card.mod);
    if (!module) throw new Error(`Flashcard ${card.id} references unknown module ${card.mod}.`);
    await pool.query(
      `INSERT INTO flashcards (flashcard_id, module_id, topic, front, back)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE module_id=VALUES(module_id), topic=VALUES(topic),
         front=VALUES(front), back=VALUES(back)`,
      [card.id, module.id, card.topic, card.front, card.back],
    );
  }

  const questionSets = [
    ...Object.entries(QUIZ_BANKS).map(([moduleId, questions]) => ({
      key: `quiz-${moduleId}`,
      moduleId: Number(moduleId),
      title: `Module ${CURRICULUM_MODULES.find((module) => module.id === Number(moduleId)).code} Quiz`,
      type: 'quiz',
      questions,
    })),
    {
      key: 'final-exam',
      moduleId: null,
      title: 'Comprehensive Logic Gates Final Exam',
      type: 'final_exam',
      questions: FINAL_EXAM_QUESTIONS,
    },
  ];

  for (const set of questionSets) {
    await pool.query(
      `INSERT INTO question_sets (set_key, module_id, title, set_type)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE module_id=VALUES(module_id), title=VALUES(title), set_type=VALUES(set_type)`,
      [set.key, set.moduleId, set.title, set.type],
    );
    await pool.query('DELETE FROM questions WHERE set_key = ?', [set.key]);
    for (const [index, question] of set.questions.entries()) {
      await pool.query(
        `INSERT INTO questions
          (question_id, set_key, sort_order, question_text, options_json,
           correct_index, explanation, ic_diagram, question_number)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          question.id,
          set.key,
          index + 1,
          question.question,
          JSON.stringify(question.options),
          question.correctIndex,
          question.explanation,
          question.icDiagram || null,
          question.number || null,
        ],
      );
    }
  }

  for (const event of INITIAL_EVENTS) {
    await pool.query(
      `INSERT IGNORE INTO calendar_events
        (event_id, title, description, event_date, event_time, is_announcement, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [event.id, event.title, event.description, event.date, event.time, event.isAnnouncement, event.createdBy],
    );
  }

  for (const memo of INITIAL_MEMOS) {
    await pool.query(
      `INSERT IGNORE INTO study_memos (user_id, lesson_tag, memo_text)
       VALUES (?, ?, ?)`,
      [memo.userId, memo.lessonTag, memo.text],
    );
  }

  for (const attempt of INITIAL_QUIZ_ATTEMPTS) {
    await pool.query(
      `INSERT IGNORE INTO quiz_attempts
        (attempt_id, user_id, module_id, score, total, percentage, passed,
         answers_json, time_used_seconds, taken_at)
       VALUES (101, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      [
        attempt.userId,
        attempt.moduleId,
        attempt.score,
        attempt.total,
        attempt.percentage,
        attempt.passed,
        JSON.stringify(attempt.answers),
        attempt.takenAt,
      ],
    );
  }
};

const run = async () => {
  const adminConnection = await createConnection({
    host: databaseConfig.host,
    port: databaseConfig.port,
    user: databaseConfig.user,
    password: databaseConfig.password,
  });

  try {
    await adminConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  } finally {
    await adminConnection.end();
  }

  const schema = await readFile(new URL('../database/schema.sql', import.meta.url), 'utf8');
  for (const statement of schema.split(/;\s*(?:\r?\n|$)/).map((part) => part.trim()).filter(Boolean)) {
    await pool.query(statement);
  }

  await seedDatabase();
  console.log(`MariaDB database "${databaseName}" is ready and the application data is seeded.`);
};

run()
  .catch((error) => {
    console.error('MariaDB setup failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

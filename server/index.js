import 'dotenv/config';
import express from 'express';
import { pool } from './db.js';
import { createSessionToken, hashPassword, hashSessionToken, verifyPassword } from './passwords.js';

const app = express();
const port = Number(process.env.API_PORT || 3001);
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const sessionCookie = 'logic_gates_session';

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

const parseJson = (value) => {
  if (typeof value !== 'string') return value;
  return JSON.parse(value);
};

const publicUser = (user) => ({
  id: user.user_id,
  fullName: user.full_name,
  email: user.email,
  role: user.role,
  isActivated: Boolean(user.is_activated),
  retakeGrants: Number(user.retake_grants || 0),
});

const readCookie = (request, name) => {
  const cookies = request.headers.cookie || '';
  const entry = cookies.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
};

const setSessionCookie = (response, token) => {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader(
    'Set-Cookie',
    `${sessionCookie}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${sessionLifetimeMs / 1000}${secure}`,
  );
};

const clearSessionCookie = (response) => {
  response.setHeader(
    'Set-Cookie',
    `${sessionCookie}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`,
  );
};

const requireAuth = async (request, response, next) => {
  try {
    const token = readCookie(request, sessionCookie);
    if (!token) return response.status(401).json({ error: 'Please sign in to continue.' });

    const sessions = await pool.query(
      `SELECT u.*
       FROM auth_sessions s
       JOIN app_users u ON u.user_id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > NOW()
       LIMIT 1`,
      [hashSessionToken(token)],
    );
    if (!sessions.length || !sessions[0].is_activated) {
      clearSessionCookie(response);
      return response.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    }

    request.user = sessions[0];
    return next();
  } catch (error) {
    return next(error);
  }
};

const requireTeacher = (request, response, next) => {
  if (request.user.role !== 'teacher') {
    return response.status(403).json({ error: 'Teacher access is required for this action.' });
  }
  return next();
};

const createSession = async (response, userId) => {
  const token = createSessionToken();
  const expiresAt = new Date(Date.now() + sessionLifetimeMs);
  await pool.query(
    'INSERT INTO auth_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
    [hashSessionToken(token), userId, expiresAt],
  );
  setSessionCookie(response, token);
};

const loadCatalog = async () => {
  const modules = await pool.query(
    `SELECT module_id AS id, code, title, subtitle, duration, summary
     FROM modules ORDER BY module_id`,
  );
  const sectionRows = await pool.query(
    `SELECT module_id, heading, content_json
     FROM lesson_sections ORDER BY module_id, sort_order`,
  );
  const sectionsByModule = new Map();
  for (const section of sectionRows) {
    const sections = sectionsByModule.get(section.module_id) || [];
    sections.push({ heading: section.heading, ...parseJson(section.content_json) });
    sectionsByModule.set(section.module_id, sections);
  }
  const curriculumModules = modules.map((module) => ({
    ...module,
    sections: sectionsByModule.get(module.id) || [],
  }));

  const flashcards = await pool.query(
    `SELECT f.flashcard_id AS id, m.code AS \`mod\`, f.topic, f.front, f.back
     FROM flashcards f JOIN modules m ON m.module_id = f.module_id
     ORDER BY f.flashcard_id`,
  );
  const sets = await pool.query(
    `SELECT set_key, module_id, title, set_type FROM question_sets ORDER BY set_key`,
  );
  const questions = await pool.query(
    `SELECT question_id AS id, set_key, sort_order, question_text AS question,
            options_json, correct_index AS correctIndex, explanation, ic_diagram AS icDiagram,
            question_number AS number
     FROM questions ORDER BY set_key, sort_order`,
  );
  const questionsBySet = new Map();
  for (const row of questions) {
    const items = questionsBySet.get(row.set_key) || [];
    items.push({
      id: row.id,
      question: row.question,
      options: parseJson(row.options_json),
      correctIndex: Number(row.correctIndex),
      explanation: row.explanation,
      ...(row.icDiagram ? { icDiagram: row.icDiagram } : {}),
      ...(row.number ? { number: Number(row.number) } : {}),
    });
    questionsBySet.set(row.set_key, items);
  }

  const quizBanks = {};
  let finalExamQuestions = [];
  for (const set of sets) {
    if (set.set_type === 'final_exam') {
      finalExamQuestions = questionsBySet.get(set.set_key) || [];
    } else {
      quizBanks[set.module_id] = questionsBySet.get(set.set_key) || [];
    }
  }

  return { modules: curriculumModules, flashcards, quizBanks, finalExamQuestions };
};

const loadBootstrap = async (user) => {
  const isTeacher = user.role === 'teacher';
  const userId = user.user_id;
  const catalogPromise = loadCatalog();
  const usersPromise = pool.query(
    `SELECT user_id, full_name, email, role, is_activated, retake_grants
     FROM app_users ${isTeacher ? '' : 'WHERE user_id = ?'} ORDER BY full_name`,
    isTeacher ? [] : [userId],
  );
  const quizPromise = pool.query(
    `SELECT attempt_id AS id, user_id AS userId, module_id AS moduleId, score, total,
            percentage, passed, answers_json, time_used_seconds AS timeUsedSeconds, taken_at AS takenAt
     FROM quiz_attempts ${isTeacher ? '' : 'WHERE user_id = ?'} ORDER BY taken_at DESC`,
    isTeacher ? [] : [userId],
  );
  const examPromise = pool.query(
    `SELECT attempt_id AS id, user_id AS userId, score, total, percentage, grade_label AS gradeLabel,
            answers_json, time_used_seconds AS timeUsedSeconds, taken_at AS takenAt
     FROM exam_attempts ${isTeacher ? '' : 'WHERE user_id = ?'} ORDER BY taken_at DESC`,
    isTeacher ? [] : [userId],
  );
  const [catalog, users, quizAttempts, examAttempts, events, memos, progress, stars, examProgress, settingRows] =
    await Promise.all([
      catalogPromise,
      usersPromise,
      quizPromise,
      examPromise,
      pool.query(
        `SELECT event_id AS id, title, description, DATE_FORMAT(event_date, '%Y-%m-%d') AS date,
                TIME_FORMAT(event_time, '%H:%i') AS time, is_announcement AS isAnnouncement,
                created_by AS createdBy
         FROM calendar_events ORDER BY event_date, event_time`,
      ),
      pool.query(
        `SELECT memo_id AS id, user_id AS userId, lesson_tag AS lessonTag, memo_text AS text,
                updated_at AS updatedAt
         FROM study_memos WHERE user_id = ? ORDER BY updated_at DESC`,
        [userId],
      ),
      pool.query(
        'SELECT flashcard_id AS id FROM flashcard_progress WHERE user_id = ? AND is_known = TRUE',
        [userId],
      ),
      pool.query(
        'SELECT flashcard_id AS id FROM flashcard_stars WHERE user_id = ?',
        [userId],
      ),
      pool.query(
        'SELECT answers_json, time_left_seconds FROM exam_progress WHERE user_id = ? LIMIT 1',
        [userId],
      ),
      pool.query(
        'SELECT dark_mode AS darkMode, sidebar_collapsed AS sidebarCollapsed FROM user_settings WHERE user_id = ?',
        [userId],
      ),
    ]);

  const normalizeAttempt = (attempt) => ({
    ...attempt,
    id: Number(attempt.id),
    moduleId: attempt.moduleId == null ? undefined : Number(attempt.moduleId),
    score: Number(attempt.score),
    total: Number(attempt.total),
    percentage: Number(attempt.percentage),
    passed: attempt.passed == null ? undefined : Boolean(attempt.passed),
    answers: parseJson(attempt.answers_json),
    timeUsedSeconds: Number(attempt.timeUsedSeconds),
    takenAt: String(attempt.takenAt),
    answers_json: undefined,
  });
  const setting = settingRows[0] || { darkMode: false, sidebarCollapsed: false };

  return {
    user: publicUser(user),
    users: users.map(publicUser),
    ...catalog,
    quizAttempts: quizAttempts.map(normalizeAttempt),
    examAttempts: examAttempts.map(normalizeAttempt),
    events: events.map((event) => ({ ...event, isAnnouncement: Boolean(event.isAnnouncement) })),
    memos: memos.map((memo) => ({ ...memo, id: Number(memo.id), updatedAt: String(memo.updatedAt) })),
    knownFlashcardIds: progress.map((row) => Number(row.id)),
    starredFlashcardIds: stars.map((row) => Number(row.id)),
    inProgressExam: examProgress[0]
      ? {
          answers: parseJson(examProgress[0].answers_json),
          timeLeft: Number(examProgress[0].time_left_seconds),
        }
      : null,
    settings: {
      darkMode: Boolean(setting.darkMode),
      sidebarCollapsed: Boolean(setting.sidebarCollapsed),
    },
  };
};

app.get('/api/health', async (request, response) => {
  await pool.query('SELECT 1');
  response.json({ status: 'ok' });
});

app.post('/api/auth/login', async (request, response) => {
  const identifier = String(request.body?.identifier || '').trim().toLowerCase();
  const password = String(request.body?.password || '');
  if (!identifier || !password) return response.status(400).json({ error: 'Enter your account ID or email and password.' });

  const users = await pool.query(
    `SELECT * FROM app_users
     WHERE LOWER(user_id) = ? OR LOWER(full_name) = ? OR LOWER(email) = ?
     LIMIT 1`,
    [identifier, identifier, identifier],
  );
  const user = users[0];
  if (!user) return response.status(401).json({ error: 'Account ID, name, or email was not found.' });
  if (!user.is_activated) {
    return response.status(403).json({ error: 'This account has not been activated yet.' });
  }
  if (!(await verifyPassword(password, user.password_hash))) {
    return response.status(401).json({ error: 'Incorrect password. Please try again.' });
  }

  await pool.query('DELETE FROM auth_sessions WHERE expires_at <= NOW()');
  await createSession(response, user.user_id);
  return response.json({ user: publicUser(user) });
});

app.post('/api/auth/activate', async (request, response) => {
  const userId = String(request.body?.userId || '').trim();
  const fullName = String(request.body?.fullName || '').trim();
  const email = String(request.body?.email || '').trim() || null;
  const password = String(request.body?.password || '');
  if (!userId || !fullName || password.length < 12) {
    return response.status(400).json({ error: 'Provide your registered ID, full name, and a password of at least 12 characters.' });
  }

  const rows = await pool.query('SELECT * FROM app_users WHERE LOWER(user_id) = ? LIMIT 1', [userId.toLowerCase()]);
  const user = rows[0];
  if (!user) return response.status(404).json({ error: 'ID does not match a pre-registered account.' });
  if (user.full_name.toLowerCase() !== fullName.toLowerCase()) {
    return response.status(403).json({ error: 'Full name does not match the registered account.' });
  }
  if (user.is_activated) {
    return response.status(409).json({ error: 'This account is already activated. Please sign in.' });
  }

  const passwordHash = await hashPassword(password);
  await pool.query(
    `UPDATE app_users SET email = COALESCE(?, email), password_hash = ?, is_activated = TRUE
     WHERE user_id = ?`,
    [email, passwordHash, user.user_id],
  );
  await pool.query('INSERT IGNORE INTO user_settings (user_id) VALUES (?)', [user.user_id]);
  await createSession(response, user.user_id);
  const updated = { ...user, email: email || user.email, is_activated: true };
  return response.status(201).json({ user: publicUser(updated) });
});

app.post('/api/auth/logout', async (request, response) => {
  const token = readCookie(request, sessionCookie);
  if (token) await pool.query('DELETE FROM auth_sessions WHERE token_hash = ?', [hashSessionToken(token)]);
  clearSessionCookie(response);
  response.status(204).end();
});

app.put('/api/auth/password', requireAuth, async (request, response) => {
  const currentPassword = String(request.body?.currentPassword || '');
  const newPassword = String(request.body?.newPassword || '');
  if (newPassword.length < 12) {
    return response.status(400).json({ error: 'New password must be at least 12 characters long.' });
  }
  if (!(await verifyPassword(currentPassword, request.user.password_hash))) {
    return response.status(403).json({ error: 'Current password is incorrect.' });
  }
  const passwordHash = await hashPassword(newPassword);
  await pool.query('UPDATE app_users SET password_hash = ? WHERE user_id = ?', [passwordHash, request.user.user_id]);
  response.json({ status: 'updated' });
});

app.get('/api/bootstrap', requireAuth, async (request, response) => {
  response.json(await loadBootstrap(request.user));
});

app.put('/api/settings', requireAuth, async (request, response) => {
  const { darkMode, sidebarCollapsed } = request.body || {};
  if (typeof darkMode !== 'boolean' || typeof sidebarCollapsed !== 'boolean') {
    return response.status(400).json({ error: 'Both settings must be boolean values.' });
  }
  await pool.query(
    `INSERT INTO user_settings (user_id, dark_mode, sidebar_collapsed)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE dark_mode=VALUES(dark_mode), sidebar_collapsed=VALUES(sidebar_collapsed)`,
    [request.user.user_id, darkMode, sidebarCollapsed],
  );
  response.json({ darkMode, sidebarCollapsed });
});

app.put('/api/flashcard-progress', requireAuth, async (request, response) => {
  const topic = String(request.body?.topic || '');
  const knownIds = request.body?.knownIds;
  if (!topic || !Array.isArray(knownIds) || knownIds.some((id) => !Number.isInteger(id))) {
    return response.status(400).json({ error: 'A topic and list of flashcard IDs are required.' });
  }

  const cards = await pool.query('SELECT flashcard_id FROM flashcards WHERE topic = ?', [topic]);
  const cardIds = cards.map((card) => Number(card.flashcard_id));
  if (!cardIds.length || knownIds.some((id) => !cardIds.includes(id))) {
    return response.status(400).json({ error: 'The progress list contains cards outside this topic.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query(
      `DELETE FROM flashcard_progress WHERE user_id = ? AND flashcard_id IN
       (SELECT flashcard_id FROM flashcards WHERE topic = ?)`,
      [request.user.user_id, topic],
    );
    for (const id of new Set(knownIds)) {
      await connection.query(
        'INSERT INTO flashcard_progress (user_id, flashcard_id, is_known) VALUES (?, ?, TRUE)',
        [request.user.user_id, id],
      );
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  response.json({ knownIds: [...new Set(knownIds)] });
});

app.put('/api/flashcard-stars', requireAuth, async (request, response) => {
  const flashcardId = Number(request.body?.flashcardId);
  const isStarred = request.body?.isStarred;
  if (!Number.isInteger(flashcardId) || typeof isStarred !== 'boolean') {
    return response.status(400).json({ error: 'A flashcard ID and starred status are required.' });
  }

  const cards = await pool.query('SELECT flashcard_id FROM flashcards WHERE flashcard_id = ?', [flashcardId]);
  if (!cards.length) return response.status(404).json({ error: 'Flashcard was not found.' });
  if (isStarred) {
    await pool.query(
      'INSERT IGNORE INTO flashcard_stars (user_id, flashcard_id) VALUES (?, ?)',
      [request.user.user_id, flashcardId],
    );
  } else {
    await pool.query(
      'DELETE FROM flashcard_stars WHERE user_id = ? AND flashcard_id = ?',
      [request.user.user_id, flashcardId],
    );
  }
  response.json({ flashcardId, isStarred });
});

app.post('/api/quiz-attempts', requireAuth, async (request, response) => {
  const moduleId = Number(request.body?.moduleId);
  const answers = request.body?.answers;
  const timeUsedSeconds = Number(request.body?.timeUsedSeconds);
  if (!Number.isInteger(moduleId) || !answers || typeof answers !== 'object' ||
      !Number.isInteger(timeUsedSeconds) || timeUsedSeconds < 0) {
    return response.status(400).json({ error: 'The quiz attempt data is invalid.' });
  }

  const questions = await pool.query(
    `SELECT sort_order, correct_index FROM questions
     WHERE set_key = ? ORDER BY sort_order`,
    [`quiz-${moduleId}`],
  );
  if (!questions.length) return response.status(404).json({ error: 'Quiz question set was not found.' });

  let score = 0;
  questions.forEach((question, index) => {
    if (answers[index] === Number(question.correct_index)) score += 1;
  });
  const total = questions.length;
  const percentage = Math.round((score / total) * 100);
  const result = await pool.query(
    `INSERT INTO quiz_attempts
      (user_id, module_id, score, total, percentage, passed, answers_json, time_used_seconds)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      request.user.user_id,
      moduleId,
      score,
      total,
      percentage,
      percentage >= 75,
      JSON.stringify(answers),
      timeUsedSeconds,
    ],
  );
  response.status(201).json({
    id: Number(result.insertId),
    userId: request.user.user_id,
    moduleId,
    score,
    total,
    percentage,
    passed: percentage >= 75,
    answers,
    timeUsedSeconds,
    takenAt: new Date().toISOString(),
  });
});

app.put('/api/exam-progress', requireAuth, async (request, response) => {
  const answers = request.body?.answers;
  const timeLeft = Number(request.body?.timeLeft);
  if (!answers || typeof answers !== 'object' || !Number.isInteger(timeLeft) || timeLeft < 0 || timeLeft > 4500) {
    return response.status(400).json({ error: 'The in-progress exam data is invalid.' });
  }
  await pool.query(
    `INSERT INTO exam_progress (user_id, answers_json, time_left_seconds)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE answers_json=VALUES(answers_json), time_left_seconds=VALUES(time_left_seconds)`,
    [request.user.user_id, JSON.stringify(answers), timeLeft],
  );
  response.json({ status: 'saved' });
});

app.delete('/api/exam-progress', requireAuth, async (request, response) => {
  await pool.query('DELETE FROM exam_progress WHERE user_id = ?', [request.user.user_id]);
  response.status(204).end();
});

app.post('/api/exam-attempts', requireAuth, async (request, response) => {
  const answers = request.body?.answers;
  const timeUsedSeconds = Number(request.body?.timeUsedSeconds);
  if (!answers || typeof answers !== 'object' || !Number.isInteger(timeUsedSeconds) || timeUsedSeconds < 0) {
    return response.status(400).json({ error: 'The exam attempt data is invalid.' });
  }

  if (request.user.role !== 'teacher') {
    const [quizRows, examRows, userRows] = await Promise.all([
      pool.query('SELECT COUNT(DISTINCT module_id) AS completed FROM quiz_attempts WHERE user_id = ?', [request.user.user_id]),
      pool.query('SELECT COUNT(*) AS used FROM exam_attempts WHERE user_id = ?', [request.user.user_id]),
      pool.query('SELECT retake_grants FROM app_users WHERE user_id = ?', [request.user.user_id]),
    ]);
    const maxAttempts = 1 + Number(userRows[0]?.retake_grants || 0);
    if (Number(quizRows[0].completed) < 3 || Number(examRows[0].used) >= maxAttempts) {
      return response.status(403).json({ error: 'The final exam is not currently available for this account.' });
    }
  }

  const questions = await pool.query(
    'SELECT sort_order, correct_index FROM questions WHERE set_key = ? ORDER BY sort_order',
    ['final-exam'],
  );
  if (!questions.length) return response.status(404).json({ error: 'Final exam question set was not found.' });

  let score = 0;
  questions.forEach((question, index) => {
    if (answers[index] === Number(question.correct_index)) score += 1;
  });
  const total = questions.length;
  const percentage = Math.round((score / total) * 100);
  const gradeLabel = percentage < 50 ? 'Repeat'
    : percentage < 75 ? 'Good'
      : percentage < 90 ? 'Passed'
        : percentage < 100 ? 'Brilliant' : 'Perfect';

  const connection = await pool.getConnection();
  let result;
  try {
    await connection.beginTransaction();
    result = await connection.query(
      `INSERT INTO exam_attempts
        (user_id, score, total, percentage, grade_label, answers_json, time_used_seconds)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        request.user.user_id,
        score,
        total,
        percentage,
        gradeLabel,
        JSON.stringify(answers),
        timeUsedSeconds,
      ],
    );
    await connection.query('DELETE FROM exam_progress WHERE user_id = ?', [request.user.user_id]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  response.status(201).json({
    id: Number(result.insertId),
    userId: request.user.user_id,
    score,
    total,
    percentage,
    gradeLabel,
    answers,
    timeUsedSeconds,
    takenAt: new Date().toISOString(),
  });
});

app.post('/api/events', requireAuth, requireTeacher, async (request, response) => {
  const { title, description, date, time, isAnnouncement = true, createdBy } = request.body || {};
  if (!String(title || '').trim() || !date || !time) {
    return response.status(400).json({ error: 'Event title, date, and time are required.' });
  }
  const result = await pool.query(
    `INSERT INTO calendar_events
      (title, description, event_date, event_time, is_announcement, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      String(title).trim(),
      String(description || ''),
      date,
      time,
      Boolean(isAnnouncement),
      String(createdBy || request.user.full_name),
    ],
  );
  response.status(201).json({
    id: Number(result.insertId),
    title: String(title).trim(),
    description: String(description || ''),
    date,
    time,
    isAnnouncement: Boolean(isAnnouncement),
    createdBy: String(createdBy || request.user.full_name),
  });
});

app.delete('/api/events/:id', requireAuth, requireTeacher, async (request, response) => {
  const eventId = Number(request.params.id);
  if (!Number.isInteger(eventId)) return response.status(400).json({ error: 'Event ID is invalid.' });
  const result = await pool.query('DELETE FROM calendar_events WHERE event_id = ?', [eventId]);
  if (!result.affectedRows) return response.status(404).json({ error: 'Event was not found.' });
  response.status(204).end();
});

app.put('/api/users/:id', requireAuth, requireTeacher, async (request, response) => {
  const oldId = request.params.id;
  const nextId = String(request.body?.id || oldId).trim();
  const fullName = String(request.body?.fullName || '').trim();
  const password = String(request.body?.password || '');
  if (!nextId || !fullName) return response.status(400).json({ error: 'Student ID and full name are required.' });
  if (password && password.length < 12) {
    return response.status(400).json({ error: 'Temporary password must be at least 12 characters long.' });
  }
  const existing = await pool.query('SELECT role FROM app_users WHERE user_id = ?', [oldId]);
  if (!existing.length || existing[0].role !== 'student') {
    return response.status(404).json({ error: 'Student account was not found.' });
  }
  const passwordHash = password ? await hashPassword(password) : null;
  await pool.query(
    `UPDATE app_users
     SET user_id = ?, full_name = ?, password_hash = COALESCE(?, password_hash),
         is_activated = IF(? IS NULL, is_activated, TRUE)
     WHERE user_id = ?`,
    [nextId, fullName, passwordHash, passwordHash, oldId],
  );
  const rows = await pool.query(
    `SELECT user_id, full_name, email, role, is_activated, retake_grants
     FROM app_users WHERE user_id = ?`,
    [nextId],
  );
  response.json(publicUser(rows[0]));
});

app.post('/api/users/:id/retakes', requireAuth, requireTeacher, async (request, response) => {
  const result = await pool.query(
    `UPDATE app_users SET retake_grants = retake_grants + 1
     WHERE user_id = ? AND role = 'student'`,
    [request.params.id],
  );
  if (!result.affectedRows) return response.status(404).json({ error: 'Student account was not found.' });
  const rows = await pool.query('SELECT retake_grants FROM app_users WHERE user_id = ?', [request.params.id]);
  response.json({ retakeGrants: Number(rows[0].retake_grants) });
});

app.post('/api/memos', requireAuth, async (request, response) => {
  const text = String(request.body?.text || '').trim();
  const lessonTag = String(request.body?.lessonTag || 'General Note');
  if (!text) return response.status(400).json({ error: 'Memo text cannot be empty.' });
  const result = await pool.query(
    'INSERT INTO study_memos (user_id, lesson_tag, memo_text) VALUES (?, ?, ?)',
    [request.user.user_id, lessonTag, text],
  );
  response.status(201).json({
    id: Number(result.insertId),
    userId: request.user.user_id,
    lessonTag,
    text,
    updatedAt: new Date().toISOString(),
  });
});

app.delete('/api/memos/:id', requireAuth, async (request, response) => {
  const memoId = Number(request.params.id);
  if (!Number.isInteger(memoId)) return response.status(400).json({ error: 'Memo ID is invalid.' });
  const result = await pool.query(
    'DELETE FROM study_memos WHERE memo_id = ? AND user_id = ?',
    [memoId, request.user.user_id],
  );
  if (!result.affectedRows) return response.status(404).json({ error: 'Memo was not found for this account.' });
  response.status(204).end();
});

app.use('/api', (request, response) => {
  response.status(404).json({ error: 'API route was not found.' });
});

app.use((error, request, response, next) => {
  console.error('API request failed:', error);
  if (response.headersSent) return next(error);
  response.status(500).json({ error: 'The server could not complete the request.' });
});

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`Learning app API listening on http://127.0.0.1:${port}`);
});

const shutdown = async () => {
  server.close();
  await pool.end();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

CREATE TABLE IF NOT EXISTS app_users (
  user_id VARCHAR(64) NOT NULL PRIMARY KEY,
  full_name VARCHAR(160) NOT NULL,
  email VARCHAR(254) NULL UNIQUE,
  role ENUM('student', 'teacher') NOT NULL,
  password_hash VARCHAR(255) NULL,
  is_activated BOOLEAN NOT NULL DEFAULT FALSE,
  retake_grants INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash CHAR(64) NOT NULL PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_auth_sessions_expiry (expires_at),
  CONSTRAINT fk_auth_sessions_user FOREIGN KEY (user_id)
    REFERENCES app_users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_settings (
  user_id VARCHAR(64) NOT NULL PRIMARY KEY,
  dark_mode BOOLEAN NOT NULL DEFAULT FALSE,
  sidebar_collapsed BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_user_settings_user FOREIGN KEY (user_id)
    REFERENCES app_users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS modules (
  module_id INT NOT NULL PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  title VARCHAR(240) NOT NULL,
  subtitle TEXT NOT NULL,
  duration VARCHAR(40) NOT NULL,
  summary TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lesson_sections (
  section_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  module_id INT NOT NULL,
  sort_order SMALLINT UNSIGNED NOT NULL,
  heading VARCHAR(240) NOT NULL,
  content_json JSON NOT NULL,
  UNIQUE KEY uq_lesson_section_order (module_id, sort_order),
  CONSTRAINT fk_lesson_sections_module FOREIGN KEY (module_id)
    REFERENCES modules(module_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS flashcards (
  flashcard_id INT NOT NULL PRIMARY KEY,
  module_id INT NOT NULL,
  topic VARCHAR(80) NOT NULL,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  KEY idx_flashcards_topic (topic),
  CONSTRAINT fk_flashcards_module FOREIGN KEY (module_id)
    REFERENCES modules(module_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS question_sets (
  set_key VARCHAR(40) NOT NULL PRIMARY KEY,
  module_id INT NULL,
  title VARCHAR(240) NOT NULL,
  set_type ENUM('quiz', 'final_exam') NOT NULL,
  CONSTRAINT fk_question_sets_module FOREIGN KEY (module_id)
    REFERENCES modules(module_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS questions (
  question_id VARCHAR(80) NOT NULL PRIMARY KEY,
  set_key VARCHAR(40) NOT NULL,
  sort_order SMALLINT UNSIGNED NOT NULL,
  question_text TEXT NOT NULL,
  options_json JSON NOT NULL,
  correct_index TINYINT UNSIGNED NOT NULL,
  explanation TEXT NOT NULL,
  ic_diagram VARCHAR(16) NULL,
  question_number SMALLINT UNSIGNED NULL,
  UNIQUE KEY uq_question_order (set_key, sort_order),
  CONSTRAINT fk_questions_set FOREIGN KEY (set_key)
    REFERENCES question_sets(set_key) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS flashcard_progress (
  user_id VARCHAR(64) NOT NULL,
  flashcard_id INT NOT NULL,
  is_known BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, flashcard_id),
  CONSTRAINT fk_flashcard_progress_user FOREIGN KEY (user_id)
    REFERENCES app_users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_flashcard_progress_card FOREIGN KEY (flashcard_id)
    REFERENCES flashcards(flashcard_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS flashcard_stars (
  user_id VARCHAR(64) NOT NULL,
  flashcard_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, flashcard_id),
  CONSTRAINT fk_flashcard_stars_user FOREIGN KEY (user_id)
    REFERENCES app_users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_flashcard_stars_card FOREIGN KEY (flashcard_id)
    REFERENCES flashcards(flashcard_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quiz_attempts (
  attempt_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  module_id INT NOT NULL,
  score SMALLINT UNSIGNED NOT NULL,
  total SMALLINT UNSIGNED NOT NULL,
  percentage DECIMAL(5,2) NOT NULL,
  passed BOOLEAN NOT NULL,
  answers_json JSON NOT NULL,
  time_used_seconds INT UNSIGNED NOT NULL,
  taken_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_quiz_attempts_user_module (user_id, module_id, taken_at),
  CONSTRAINT fk_quiz_attempts_user FOREIGN KEY (user_id)
    REFERENCES app_users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_quiz_attempts_module FOREIGN KEY (module_id)
    REFERENCES modules(module_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS exam_attempts (
  attempt_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  score SMALLINT UNSIGNED NOT NULL,
  total SMALLINT UNSIGNED NOT NULL,
  percentage DECIMAL(5,2) NOT NULL,
  grade_label VARCHAR(32) NOT NULL,
  answers_json JSON NOT NULL,
  time_used_seconds INT UNSIGNED NOT NULL,
  taken_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_exam_attempts_user_taken (user_id, taken_at),
  CONSTRAINT fk_exam_attempts_user FOREIGN KEY (user_id)
    REFERENCES app_users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS exam_progress (
  user_id VARCHAR(64) NOT NULL PRIMARY KEY,
  answers_json JSON NOT NULL,
  time_left_seconds INT UNSIGNED NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_exam_progress_user FOREIGN KEY (user_id)
    REFERENCES app_users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS calendar_events (
  event_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(240) NOT NULL,
  description TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_time TIME NOT NULL DEFAULT '08:00:00',
  is_announcement BOOLEAN NOT NULL DEFAULT TRUE,
  created_by VARCHAR(160) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_calendar_events_date (event_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS study_memos (
  memo_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  lesson_tag VARCHAR(80) NOT NULL,
  memo_text TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_study_memos_user_updated (user_id, updated_at),
  CONSTRAINT fk_study_memos_user FOREIGN KEY (user_id)
    REFERENCES app_users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

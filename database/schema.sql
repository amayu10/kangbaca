-- ============================================================
-- Kang Baca - MySQL Schema
-- Database: kang_baca
-- Engine   : MySQL 8.x (Laragon)
-- ============================================================

CREATE DATABASE IF NOT EXISTS kang_baca
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kang_baca;

-- ============================================================
-- 1. Users (menggantikan Supabase Auth + Profiles)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id           VARCHAR(36)  NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  username     VARCHAR(100) NOT NULL UNIQUE,
  email        VARCHAR(255) NOT NULL UNIQUE,
  password     VARCHAR(255) NOT NULL,                 -- hash scrypt (lihat src/lib/auth/password.ts)
  avatar_url   TEXT,
  role         ENUM('user','admin') NOT NULL DEFAULT 'user',
  status       ENUM('active','suspended') NOT NULL DEFAULT 'active',
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 2. Comics
-- ============================================================
CREATE TABLE IF NOT EXISTS comics (
  id              VARCHAR(36)   NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  title           VARCHAR(500)  NOT NULL,
  slug            VARCHAR(500)  NOT NULL UNIQUE,
  synopsis        TEXT,
  cover_url       TEXT          NOT NULL,
  banner_url      TEXT,
  author          VARCHAR(255)  DEFAULT '',
  artist          VARCHAR(255)  DEFAULT '',
  type            ENUM('manga','manhwa','manhua') NOT NULL DEFAULT 'manhwa',
  status          ENUM('ongoing','completed')     NOT NULL DEFAULT 'ongoing',
  rating          DECIMAL(4,2)  NOT NULL DEFAULT 0.00,
  views_count     BIGINT        NOT NULL DEFAULT 0,
  latest_chapter  DECIMAL(7,1),
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_slug    (slug),
  INDEX idx_rating  (rating DESC),
  INDEX idx_updated (updated_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 3. Genres & Junction
-- ============================================================
CREATE TABLE IF NOT EXISTS genres (
  id    VARCHAR(36)  NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  name  VARCHAR(100) NOT NULL UNIQUE,
  slug  VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS comic_genres (
  comic_id  VARCHAR(36) NOT NULL,
  genre_id  VARCHAR(36) NOT NULL,
  PRIMARY KEY (comic_id, genre_id),
  FOREIGN KEY (comic_id) REFERENCES comics(id) ON DELETE CASCADE,
  FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 4. Chapters
-- ============================================================
CREATE TABLE IF NOT EXISTS chapters (
  id              VARCHAR(36)   NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  comic_id        VARCHAR(36)   NOT NULL,
  chapter_number  DECIMAL(7,1)  NOT NULL,
  title           VARCHAR(500),
  pages           JSON          NOT NULL,              -- array of URL strings
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE  KEY uq_comic_chapter (comic_id, chapter_number),
  INDEX   idx_comic_id (comic_id),
  FOREIGN KEY (comic_id) REFERENCES comics(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 5. Bookmarks
-- ============================================================
CREATE TABLE IF NOT EXISTS bookmarks (
  id         VARCHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  user_id    VARCHAR(36) NOT NULL,
  comic_id   VARCHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_comic (user_id, comic_id),
  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
  FOREIGN KEY (comic_id) REFERENCES comics(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 6. Reading History
-- ============================================================
CREATE TABLE IF NOT EXISTS reading_history (
  id                  VARCHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  user_id             VARCHAR(36) NOT NULL,
  comic_id            VARCHAR(36) NOT NULL,
  chapter_id          VARCHAR(36) NOT NULL,
  last_scroll_position INT        NOT NULL DEFAULT 0,
  progress_percentage  INT        NOT NULL DEFAULT 0,
  updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_comic (user_id, comic_id),
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (comic_id)   REFERENCES comics(id)   ON DELETE CASCADE,
  FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 7. Ratings
-- ============================================================
CREATE TABLE IF NOT EXISTS ratings (
  id         VARCHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  user_id    VARCHAR(36) NOT NULL,
  comic_id   VARCHAR(36) NOT NULL,
  score      TINYINT     NOT NULL CHECK (score BETWEEN 1 AND 5),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_comic (user_id, comic_id),
  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
  FOREIGN KEY (comic_id) REFERENCES comics(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 8. Comments
-- ============================================================
CREATE TABLE IF NOT EXISTS comments (
  id         VARCHAR(36) NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  user_id    VARCHAR(36) NOT NULL,
  chapter_id VARCHAR(36) NOT NULL,
  comic_id   VARCHAR(36) NOT NULL,
  parent_id  VARCHAR(36) DEFAULT NULL,
  content    TEXT        NOT NULL,
  is_spoiler TINYINT(1)  NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_chapter (chapter_id),
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE,
  FOREIGN KEY (comic_id)   REFERENCES comics(id)   ON DELETE CASCADE,
  FOREIGN KEY (parent_id)  REFERENCES comments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 9. Seed: Genres
-- ============================================================
INSERT IGNORE INTO genres (id, name, slug) VALUES
  ('g-01', 'Action',        'action'),
  ('g-02', 'Fantasy',       'fantasy'),
  ('g-03', 'Adventure',     'adventure'),
  ('g-04', 'Romance',       'romance'),
  ('g-05', 'Comedy',        'comedy'),
  ('g-06', 'Drama',         'drama'),
  ('g-07', 'Isekai',        'isekai'),
  ('g-08', 'Martial Arts',  'martial-arts'),
  ('g-09', 'Supernatural',  'supernatural'),
  ('g-10', 'Sci-Fi',        'sci-fi'),
  ('g-11', 'Mystery',       'mystery'),
  ('g-12', 'Slice of Life', 'slice-of-life');

-- ============================================================
-- 10. Seed: Admin User
--     username : admin
--     password : admin123
-- ============================================================
INSERT IGNORE INTO users (id, username, email, password, avatar_url, role, status)
VALUES (
  'admin-root',
  'admin',
  'admin@kangbaca.com',
  'scrypt$35e3bb0e12f27688313a2671689edb00$305a532e2ea2e093715e17bc30b617101ecc6acd594447ad49c12a0bda3a83a08b384ab905eb91f00e6c4ae7ab9b51c469cbfb5afb071b2d3708225490c2279a',
  '',
  'admin',
  'active'
);

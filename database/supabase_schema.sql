-- ============================================================
-- Kang Baca - Supabase (PostgreSQL) Schema
-- Cocok untuk dijalankan langsung di Supabase SQL Editor
-- ============================================================

-- 0. Ekstensi UUID & Function auto updated_at
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 1. Users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username     VARCHAR(100) NOT NULL UNIQUE,
  email        VARCHAR(255) NOT NULL UNIQUE,
  password     VARCHAR(255) NOT NULL,
  avatar_url   TEXT DEFAULT '',
  role         VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status       VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trigger_users_updated_at ON users;
CREATE TRIGGER trigger_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 2. Comics
-- ============================================================
CREATE TABLE IF NOT EXISTS comics (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           VARCHAR(500) NOT NULL,
  slug            VARCHAR(500) NOT NULL UNIQUE,
  synopsis        TEXT,
  cover_url       TEXT NOT NULL,
  banner_url      TEXT,
  author          VARCHAR(255) DEFAULT '',
  artist          VARCHAR(255) DEFAULT '',
  type            VARCHAR(20) NOT NULL DEFAULT 'manhwa' CHECK (type IN ('manga', 'manhwa', 'manhua')),
  status          VARCHAR(20) NOT NULL DEFAULT 'ongoing' CHECK (status IN ('ongoing', 'completed')),
  rating          NUMERIC(4,2) NOT NULL DEFAULT 0.00,
  views_count     BIGINT NOT NULL DEFAULT 0,
  latest_chapter  NUMERIC(7,1),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comics_slug ON comics(slug);
CREATE INDEX IF NOT EXISTS idx_comics_rating ON comics(rating DESC);
CREATE INDEX IF NOT EXISTS idx_comics_updated_at ON comics(updated_at DESC);

DROP TRIGGER IF EXISTS trigger_comics_updated_at ON comics;
CREATE TRIGGER trigger_comics_updated_at
  BEFORE UPDATE ON comics
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 3. Genres & Junction
-- ============================================================
CREATE TABLE IF NOT EXISTS genres (
  id    VARCHAR(36) PRIMARY KEY,
  name  VARCHAR(100) NOT NULL UNIQUE,
  slug  VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS comic_genres (
  comic_id  UUID NOT NULL REFERENCES comics(id) ON DELETE CASCADE,
  genre_id  VARCHAR(36) NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  PRIMARY KEY (comic_id, genre_id)
);

-- ============================================================
-- 4. Chapters
-- ============================================================
CREATE TABLE IF NOT EXISTS chapters (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comic_id        UUID NOT NULL REFERENCES comics(id) ON DELETE CASCADE,
  chapter_number  NUMERIC(7,1) NOT NULL,
  title           VARCHAR(500),
  pages           JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_comic_chapter UNIQUE (comic_id, chapter_number)
);

CREATE INDEX IF NOT EXISTS idx_chapters_comic_id ON chapters(comic_id);
CREATE INDEX IF NOT EXISTS idx_chapters_number ON chapters(comic_id, chapter_number ASC);

-- ============================================================
-- 5. Bookmarks
-- ============================================================
CREATE TABLE IF NOT EXISTS bookmarks (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  comic_id   UUID NOT NULL REFERENCES comics(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_user_comic_bookmark UNIQUE (user_id, comic_id)
);

-- ============================================================
-- 6. Reading History
-- ============================================================
CREATE TABLE IF NOT EXISTS reading_history (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  comic_id            UUID NOT NULL REFERENCES comics(id) ON DELETE CASCADE,
  chapter_id          UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  last_scroll_position INT NOT NULL DEFAULT 0,
  progress_percentage  INT NOT NULL DEFAULT 0,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_user_comic_history UNIQUE (user_id, comic_id)
);

DROP TRIGGER IF EXISTS trigger_reading_history_updated_at ON reading_history;
CREATE TRIGGER trigger_reading_history_updated_at
  BEFORE UPDATE ON reading_history
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 7. Ratings
-- ============================================================
CREATE TABLE IF NOT EXISTS ratings (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  comic_id   UUID NOT NULL REFERENCES comics(id) ON DELETE CASCADE,
  score      SMALLINT NOT NULL CHECK (score BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_user_comic_rating UNIQUE (user_id, comic_id)
);

-- ============================================================
-- 8. Comments
-- ============================================================
CREATE TABLE IF NOT EXISTS comments (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  comic_id   UUID NOT NULL REFERENCES comics(id) ON DELETE CASCADE,
  parent_id  UUID REFERENCES comments(id) ON DELETE CASCADE,
  content    TEXT NOT NULL,
  is_spoiler BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comments_chapter ON comments(chapter_id);

-- ============================================================
-- 9. Site Visits (Analytics)
-- ============================================================
CREATE TABLE IF NOT EXISTS site_visits (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  visitor_id VARCHAR(64) NOT NULL,
  path        VARCHAR(255) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_visits_created ON site_visits(created_at);

-- ============================================================
-- 10. Row Level Security (RLS)
-- Aktifkan RLS tapi berikan akses READ publik untuk komik & chapter
-- ============================================================
ALTER TABLE comics ENABLE ROW LEVEL SECURITY;
ALTER TABLE genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE comic_genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_visits ENABLE ROW LEVEL SECURITY;

-- Policy: Publik boleh membaca Comics, Genres, Comic Genres, Chapters, Comments
CREATE POLICY "Public read comics" ON comics FOR SELECT USING (true);
CREATE POLICY "Public read genres" ON genres FOR SELECT USING (true);
CREATE POLICY "Public read comic_genres" ON comic_genres FOR SELECT USING (true);
CREATE POLICY "Public read chapters" ON chapters FOR SELECT USING (true);
CREATE POLICY "Public read comments" ON comments FOR SELECT USING (true);

-- Policy: Publik boleh insert site_visits
CREATE POLICY "Public insert site_visits" ON site_visits FOR INSERT WITH CHECK (true);

-- Catatan: Operasi Admin (INSERT/UPDATE/DELETE) dilakukan melalui API Route Next.js
-- menggunakan SUPABASE_SERVICE_ROLE_KEY yang otomatis membypass RLS secara aman.

-- ============================================================
-- 11. Initial Seed: Genres
-- ============================================================
INSERT INTO genres (id, name, slug) VALUES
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
  ('g-12', 'Slice of Life', 'slice-of-life')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 12. Initial Seed: Admin User (admin / admin123)
-- ============================================================
INSERT INTO users (id, username, email, password, avatar_url, role, status)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'admin',
  'admin@kangbaca.com',
  'scrypt$35e3bb0e12f27688313a2671689edb00$305a532e2ea2e093715e17bc30b617101ecc6acd594447ad49c12a0bda3a83a08b384ab905eb91f00e6c4ae7ab9b51c469cbfb5afb071b2d3708225490c2279a',
  '',
  'admin',
  'active'
)
ON CONFLICT (username) DO NOTHING;

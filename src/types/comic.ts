export type ComicType = 'manga' | 'manhwa' | 'manhua';
export type ComicStatus = 'ongoing' | 'completed';
export type UserRole = 'user' | 'admin';

export interface Profile {
  id: string;
  username: string;
  email?: string;
  avatar_url?: string | null;
  role: UserRole;
  status?: 'active' | 'suspended';
  password?: string;
  created_at?: string;
}

export interface Genre {
  id: string;
  name: string;
  slug: string;
}

export interface Comic {
  id: string;
  title: string;
  slug: string;
  synopsis: string;
  cover_url: string;
  banner_url?: string;
  author: string;
  artist: string;
  type: ComicType;
  status: ComicStatus;
  rating: number;
  views_count: number;
  genres?: Genre[];
  latest_chapter?: number;
  updated_at: string;
  created_at: string;
}

export interface Chapter {
  id: string;
  comic_id: string;
  chapter_number: number;
  title?: string;
  pages: string[];
  created_at: string;
  comic?: Comic;
}

export interface Bookmark {
  id: string;
  user_id: string;
  comic_id: string;
  created_at: string;
  comic?: Comic;
  has_new_chapter?: boolean;
}

export interface ReadingHistory {
  id: string;
  user_id: string;
  comic_id: string;
  chapter_id: string;
  last_scroll_position: number;
  progress_percentage: number;
  updated_at: string;
  comic?: Comic;
  chapter?: Chapter;
}

export interface Rating {
  id: string;
  user_id: string;
  comic_id: string;
  score: number;
  created_at: string;
}

export interface Comment {
  id: string;
  user_id: string;
  chapter_id?: string;
  comic_id?: string;
  parent_id?: string | null;
  content: string;
  is_spoiler: boolean;
  image_url?: string;
  created_at: string;
  user?: {
    username: string;
    avatar_url: string;
    role: UserRole;
  };
  replies?: Comment[];
}

export type ReaderMode = 'webtoon' | 'single' | 'double';
export type ReaderFit = 'width' | 'height' | 'original';
export type ReaderDirection = 'ltr' | 'rtl';

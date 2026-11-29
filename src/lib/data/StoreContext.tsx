'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Comic, Chapter, Comment, Bookmark, ReadingHistory, Profile, ReaderMode, ReaderFit, ReaderDirection, UserRole } from '@/types/comic';
import { INITIAL_COMICS, INITIAL_CHAPTERS, INITIAL_COMMENTS, INITIAL_USERS } from './initialData';
import { apiSync } from '@/lib/api/client';


interface ReaderSettings {
  mode: ReaderMode;
  fit: ReaderFit;
  direction: ReaderDirection;
}

interface StoreContextType {
  // Comics & Chapters
  comics: Comic[];
  chapters: Chapter[];
  addComic: (comic: Omit<Comic, 'id' | 'views_count' | 'created_at' | 'updated_at'>) => void;
  updateComic: (id: string, updates: Partial<Comic>) => void;
  deleteComic: (id: string) => void;
  addChapter: (chapter: Omit<Chapter, 'id' | 'created_at'>) => void;
  updateChapter: (id: string, updates: Partial<Chapter>) => void;
  deleteChapter: (id: string) => void;

  // Bookmarks
  bookmarks: Bookmark[];
  toggleBookmark: (comicId: string) => void;
  isBookmarked: (comicId: string) => boolean;

  // Reading History
  readingHistory: ReadingHistory[];
  updateReadingProgress: (comicId: string, chapterId: string, scrollPosition: number, percentage: number) => void;
  getProgress: (comicId: string) => ReadingHistory | undefined;

  // Ratings
  userRatings: Record<string, number>;
  rateComic: (comicId: string, score: number) => void;

  // Comments
  comments: Comment[];
  addComment: (chapterId: string, comicId: string, content: string, isSpoiler: boolean, parentId?: string | null, imageUrl?: string) => void;
  deleteComment: (id: string) => void;

  // Users & Auth
  users: Profile[];
  currentUser: Profile | null;
  setCurrentUser: (user: Profile | null) => void;
  login: (identifier: string, password?: string) => Promise<{ success: boolean; user?: Profile; error?: string }>;
  register: (username: string, email: string, password?: string) => Promise<{ success: boolean; user?: Profile; error?: string }>;
  addAdminUser: (data: { username: string; email: string; password?: string }) => Promise<{ success: boolean; user?: Profile; error?: string }>;
  updateUserRole: (userId: string, role: UserRole) => void;
  deleteUser: (userId: string) => void;
  loginAsDemoUser: (role?: 'user' | 'admin') => void;
  logout: () => void;

  // Reader Settings
  readerSettings: ReaderSettings;
  updateReaderSettings: (settings: Partial<ReaderSettings>) => void;

  // Data management
  resetToDefaultData: () => void;
  clearReadingHistory: () => void;
  isInitialized: boolean;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const STORAGE_KEYS = {
  COMICS: 'kangbaca_comics_v3',
  CHAPTERS: 'kangbaca_chapters_v3',
  BOOKMARKS: 'kangbaca_bookmarks_v3',
  HISTORY: 'kangbaca_history_v3',
  COMMENTS: 'kangbaca_comments_v3',
  RATINGS: 'kangbaca_ratings_v3',
  USER: 'kangbaca_user_v3',
  USERS: 'kangbaca_users_v3',
  SETTINGS: 'kangbaca_reader_settings_v3',
  DELETED_COMICS: 'kangbaca_deleted_comics_v3',
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [comics, setComics] = useState<Comic[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [readingHistory, setReadingHistory] = useState<ReadingHistory[]>([]);
  const historyRef = useRef<ReadingHistory[]>([]);
  const [comments, setComments] = useState<Comment[]>(INITIAL_COMMENTS);
  const [userRatings, setUserRatings] = useState<Record<string, number>>({});
  const [users, setUsers] = useState<Profile[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);

  const [readerSettings, setReaderSettings] = useState<ReaderSettings>({
    mode: 'webtoon',
    fit: 'width',
    direction: 'ltr',
  });

  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize from LocalStorage
  /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration-safe restore from localStorage */
  useEffect(() => {
    try {
      // Clear legacy storage from v1 and v2 so all dummy comics & KangReader are purged
      [
        'kangbaca_comics_v2', 'kangbaca_chapters_v2', 'kangbaca_user_v2', 'kangbaca_users_v2',
        'kangbaca_comments_v2', 'kangbaca_bookmarks_v2', 'kangbaca_history_v2', 'kangbaca_ratings_v2',
        'kangbaca_comics_v1', 'kangbaca_chapters_v1', 'kangbaca_user_v1'
      ].forEach((key) => {
        try { localStorage.removeItem(key); } catch {}
      });

      // Ambil daftar id komik yang telah dihapus user secara permanen
      const deletedComicIds = new Set<string>();
      try {
        const storedDeleted = localStorage.getItem(STORAGE_KEYS.DELETED_COMICS);
        if (storedDeleted) {
          const parsedDeleted = JSON.parse(storedDeleted);
          if (Array.isArray(parsedDeleted)) {
            parsedDeleted.forEach((id: string) => deletedComicIds.add(id));
          }
        }
      } catch {}

      let restoredComics: Comic[] | null = null;
      const storedComics = localStorage.getItem(STORAGE_KEYS.COMICS);
      if (storedComics !== null) {
        // Data komik sudah ada di browser ini (termasuk jika user sengaja menghapus semua komik hingga [])
        try {
          const parsed = JSON.parse(storedComics);
          if (Array.isArray(parsed)) {
            restoredComics = parsed.filter((c: Comic) => !deletedComicIds.has(c.id));
          }
        } catch {}
      } else {
        // Pengguna baru pertama kali membuka situs
        restoredComics = INITIAL_COMICS.filter((c) => !deletedComicIds.has(c.id));
      }

      let restoredChapters: Chapter[] | null = null;
      const storedChapters = localStorage.getItem(STORAGE_KEYS.CHAPTERS);
      if (storedChapters !== null) {
        try {
          const parsed = JSON.parse(storedChapters);
          if (Array.isArray(parsed)) {
            restoredChapters = parsed.filter((ch: Chapter) => !deletedComicIds.has(ch.comic_id));
          }
        } catch {}
      } else {
        restoredChapters = INITIAL_CHAPTERS.filter((ch) => !deletedComicIds.has(ch.comic_id));
      }

      if (restoredComics !== null) setComics(restoredComics);
      if (restoredChapters !== null) setChapters(restoredChapters);

      const storedBookmarks = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
      if (storedBookmarks) {
        try { setBookmarks(JSON.parse(storedBookmarks)); } catch {}
      }

      const storedHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (storedHistory) {
        try { setReadingHistory(JSON.parse(storedHistory)); } catch {}
      }

      const storedComments = localStorage.getItem(STORAGE_KEYS.COMMENTS);
      if (storedComments) {
        try { setComments(JSON.parse(storedComments)); } catch {}
      }

      const storedRatings = localStorage.getItem(STORAGE_KEYS.RATINGS);
      if (storedRatings) {
        try { setUserRatings(JSON.parse(storedRatings)); } catch {}
      }

      const storedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
      if (storedUsers) {
        try { setUsers(JSON.parse(storedUsers)); } catch {}
      }

      const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed?.username === 'KangReader' || parsed?.username === 'KangBaca_Admin') {
          localStorage.removeItem(STORAGE_KEYS.USER);
          setCurrentUser(null);
        } else {
          setCurrentUser(parsed);
        }
      } else {
        setCurrentUser(null);
      }

      const storedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (storedSettings) {
        try { setReaderSettings(JSON.parse(storedSettings)); } catch {}
      }

      // Sync comics & chapters from database (Supabase)
      fetch('/api/comics')
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.comics)) {
            // Ambil blacklist deleted terkini
            let activeDeleted = new Set<string>();
            try {
              const cur = localStorage.getItem(STORAGE_KEYS.DELETED_COMICS);
              if (cur) activeDeleted = new Set(JSON.parse(cur));
            } catch {}

            const activeDbComics = data.comics.filter((c: Comic) => !activeDeleted.has(c.id));
            const activeDbChapters = Array.isArray(data.chapters)
              ? data.chapters.filter((ch: Chapter) => !activeDeleted.has(ch.comic_id))
              : [];

            if (activeDbComics.length > 0) {
              setComics((prev) => {
                const dbMap = new Map(activeDbComics.map((c: Comic) => [c.id, c]));
                const merged = [...activeDbComics];
                prev.forEach((local) => {
                  if (!dbMap.has(local.id) && !activeDeleted.has(local.id)) {
                    merged.push(local);
                  }
                });
                return merged;
              });
            }
            if (activeDbChapters.length > 0) {
              setChapters((prev) => {
                const dbChapterMap = new Map(activeDbChapters.map((ch: Chapter) => [ch.id, ch]));
                const merged = [...activeDbChapters];
                prev.forEach((local) => {
                  if (!dbChapterMap.has(local.id) && !activeDeleted.has(local.comic_id)) {
                    merged.push(local);
                  }
                });
                return merged;
              });
            }
          }
        })
        .catch((err) => console.warn('[StoreContext] Fetch DB comics failed:', err));
    } catch (e) {
      console.warn('Storage read failed', e);
    } finally {
      setIsInitialized(true);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Save changes to LocalStorage
  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(STORAGE_KEYS.COMICS, JSON.stringify(comics));
    } catch (e) {
      console.warn('Comics save failed', e);
    }
  }, [comics, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(STORAGE_KEYS.CHAPTERS, JSON.stringify(chapters));
    } catch (e) {
      console.warn('Chapters save failed', e);
    }
  }, [chapters, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
    } catch (e) {
      console.warn('Bookmarks save failed', e);
    }
  }, [bookmarks, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(readingHistory));
    } catch (e) {
      console.warn('History save failed', e);
    }
  }, [readingHistory, isInitialized]);

  // Keep a synchronous mirror so progress survives tab unload (pagehide flush)
  useEffect(() => {
    historyRef.current = readingHistory;
  }, [readingHistory]);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
    } catch (e) {
      console.warn('Comments save failed', e);
    }
  }, [comments, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(STORAGE_KEYS.RATINGS, JSON.stringify(userRatings));
    } catch (e) {
      console.warn('Ratings save failed', e);
    }
  }, [userRatings, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch (e) {
      console.warn('Users save failed', e);
    }
  }, [users, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch (e) {
      console.warn('User save failed', e);
    }
  }, [currentUser, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(readerSettings));
    } catch (e) {
      console.warn('Settings save failed', e);
    }
  }, [readerSettings, isInitialized]);

  // Cross-tab sync: an admin tab may add, edit, or delete comics while a public
  // tab is already open. Mirror those writes so the public pages update without
  // a manual reload.
  useEffect(() => {
    const applyStorageChange = (key: string, newValue: string | null) => {
      if (!newValue) return;
      try {
        const parsed = JSON.parse(newValue);
        if (!Array.isArray(parsed)) return;
        switch (key) {
          case STORAGE_KEYS.COMICS:
            setComics(parsed);
            break;
          case STORAGE_KEYS.CHAPTERS:
            setChapters(parsed);
            break;
          case STORAGE_KEYS.BOOKMARKS:
            setBookmarks(parsed);
            break;
          case STORAGE_KEYS.HISTORY:
            setReadingHistory(parsed);
            break;
          case STORAGE_KEYS.COMMENTS:
            setComments(parsed);
            break;
        }
      } catch {}
    };

    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.storageArea !== localStorage) return;
      applyStorageChange(e.key, e.newValue);
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Comic Actions
  const addComic = (comicData: Omit<Comic, 'id' | 'views_count' | 'created_at' | 'updated_at'>) => {
    const newComic: Comic = {
      ...comicData,
      id: `comic-${Date.now()}`,
      views_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setComics((prev) => [newComic, ...prev]);
    void apiSync('/api/comics', 'POST', newComic);
  };

  const updateComic = (id: string, updates: Partial<Comic>) => {
    const current = comics.find((c) => c.id === id);
    setComics((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates, updated_at: new Date().toISOString() } : c))
    );
    if (current) {
      void apiSync(`/api/comics/${id}`, 'PATCH', {
        ...current,
        ...updates,
        updated_at: new Date().toISOString(),
      });
    }
  };

  const deleteComic = (id: string) => {
    // 1. Catat ke daftar komik yang dihapus agar tidak pernah dipulihkan oleh database sync
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.DELETED_COMICS);
      const list: string[] = stored ? JSON.parse(stored) : [];
      if (!list.includes(id)) {
        list.push(id);
        localStorage.setItem(STORAGE_KEYS.DELETED_COMICS, JSON.stringify(list));
      }
    } catch {}

    const removedChapterIds = chapters.filter((ch) => ch.comic_id === id).map((ch) => ch.id);
    const nextComics = comics.filter((c) => c.id !== id);
    const nextChapters = chapters.filter((ch) => ch.comic_id !== id);
    const nextBookmarks = bookmarks.filter((b) => b.comic_id !== id);
    const nextHistory = readingHistory.filter((h) => h.comic_id !== id);
    const nextComments = comments.filter((cm) => cm.comic_id !== id && !removedChapterIds.includes(cm.chapter_id ?? ''));

    setComics(nextComics);
    setChapters(nextChapters);
    setBookmarks(nextBookmarks);
    setReadingHistory(nextHistory);
    setComments(nextComments);

    // 2. Simpan langsung secara sinkron ke localStorage agar tidak hilang saat reload cepat
    try {
      localStorage.setItem(STORAGE_KEYS.COMICS, JSON.stringify(nextComics));
      localStorage.setItem(STORAGE_KEYS.CHAPTERS, JSON.stringify(nextChapters));
      localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(nextBookmarks));
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(nextHistory));
      localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(nextComments));
    } catch (e) {
      console.warn('LocalStorage save failed on deleteComic', e);
    }

    void apiSync(`/api/comics/${id}`, 'DELETE');
  };

  // Chapter Actions
  const addChapter = (chapterData: Omit<Chapter, 'id' | 'created_at'>) => {
    // Reuse the existing id when re-publishing the same chapter number so the
    // local copy and the database row stay the same record.
    const existing = chapters.find(
      (c) => c.comic_id === chapterData.comic_id && c.chapter_number === chapterData.chapter_number
    );
    const newChapter: Chapter = {
      ...chapterData,
      id: existing?.id ?? `ch-${chapterData.comic_id}-${chapterData.chapter_number}-${Date.now()}`,
      created_at: existing?.created_at ?? new Date().toISOString(),
    };

    setChapters((prev) => {
      // replace if existing chapter_number for same comic, otherwise append
      const filtered = prev.filter(
        (c) => !(c.comic_id === newChapter.comic_id && c.chapter_number === newChapter.chapter_number)
      );
      return [...filtered, newChapter].sort((a, b) => a.chapter_number - b.chapter_number);
    });

    // update latest chapter & updated_at on comic
    setComics((prev) =>
      prev.map((c) => {
        if (c.id === chapterData.comic_id) {
          const latest = Math.max(c.latest_chapter || 0, chapterData.chapter_number);
          return {
            ...c,
            latest_chapter: latest,
            updated_at: new Date().toISOString(),
          };
        }
        return c;
      })
    );

    void apiSync('/api/chapters', 'POST', newChapter);
  };

  const updateChapter = (id: string, updates: Partial<Chapter>) => {
    let affectedComicId: string | undefined;
    const current = chapters.find((c) => c.id === id);

    setChapters((prev) => {
      const target = prev.find((c) => c.id === id);
      if (target) {
        affectedComicId = updates.comic_id || target.comic_id;
      }
      const next = prev.map((c) => (c.id === id ? { ...c, ...updates } : c));
      return next.sort((a, b) => a.chapter_number - b.chapter_number);
    });

    if (current) {
      void apiSync(`/api/chapters/${id}`, 'PATCH', { ...current, ...updates });
    }

    if (affectedComicId) {
      const comicId = affectedComicId;
      setComics((prev) =>
        prev.map((c) => {
          if (c.id === comicId) {
            const allForComic = chapters
              .map((ch) => (ch.id === id ? { ...ch, ...updates } : ch))
              .filter((ch) => ch.comic_id === comicId);
            const latest = allForComic.length > 0 ? Math.max(...allForComic.map((ch) => ch.chapter_number)) : 0;
            return {
              ...c,
              latest_chapter: latest,
              updated_at: new Date().toISOString(),
            };
          }
          return c;
        })
      );
    }
  };

  const deleteChapter = (id: string) => {
    const target = chapters.find((c) => c.id === id);
    setChapters((prev) => prev.filter((c) => c.id !== id));
    void apiSync(`/api/chapters/${id}`, 'DELETE');

    if (target) {
      setComics((prev) =>
        prev.map((c) => {
          if (c.id === target.comic_id) {
            const remaining = chapters.filter((ch) => ch.comic_id === target.comic_id && ch.id !== id);
            const latest = remaining.length > 0 ? Math.max(...remaining.map((ch) => ch.chapter_number)) : 0;
            return {
              ...c,
              latest_chapter: latest,
              updated_at: new Date().toISOString(),
            };
          }
          return c;
        })
      );
    }
  };

  // Bookmark Actions
  const toggleBookmark = (comicId: string) => {
    if (!currentUser) return;
    const userId = currentUser.id;
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.comic_id === comicId && b.user_id === userId);
      if (exists) {
        return prev.filter((b) => !(b.comic_id === comicId && b.user_id === userId));
      } else {
        const comic = comics.find((c) => c.id === comicId);
        return [
          {
            id: `bm-${Date.now()}`,
            user_id: userId,
            comic_id: comicId,
            comic,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ];
      }
    });
  };

  const isBookmarked = (comicId: string) => {
    if (!currentUser) return false;
    return bookmarks.some((b) => b.comic_id === comicId && b.user_id === currentUser.id);
  };

  // Reading History (Throttled update per PRD FR-RD-05)
  const updateReadingProgress = (
    comicId: string,
    chapterId: string,
    scrollPosition: number,
    percentage: number
  ) => {
    const userId = currentUser ? currentUser.id : 'guest';
    const comic = comics.find((c) => c.id === comicId);
    const chapter = chapters.find((ch) => ch.id === chapterId);
    const prev = historyRef.current;
    const existingIndex = prev.findIndex(
      (h) => h.comic_id === comicId && h.user_id === userId
    );

    const entry: ReadingHistory = {
      id: existingIndex >= 0 ? prev[existingIndex].id : `hist-${Date.now()}`,
      user_id: userId,
      comic_id: comicId,
      chapter_id: chapterId,
      last_scroll_position: Math.round(scrollPosition),
      progress_percentage: Math.min(100, Math.max(0, Math.round(percentage))),
      updated_at: new Date().toISOString(),
      comic,
      chapter,
    };

    const next = existingIndex >= 0
      ? prev.map((h, i) => (i === existingIndex ? entry : h))
      : [entry, ...prev];

    historyRef.current = next;
    setReadingHistory(next);

    // Write synchronously so the pagehide flush is not lost on unload
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(next));
    } catch (e) {
      console.warn('History save failed', e);
    }
  };

  const getProgress = (comicId: string) => {
    const userId = currentUser ? currentUser.id : 'guest';
    return readingHistory.find((h) => h.comic_id === comicId && h.user_id === userId);
  };

  // Rating
  const rateComic = (comicId: string, score: number) => {
    const clampedScore = Math.max(1, Math.min(5, score));
    setUserRatings((prev) => ({ ...prev, [comicId]: clampedScore }));

    // update local average rating
    setComics((prev) =>
      prev.map((c) => {
        if (c.id === comicId) {
          const currentRating = c.rating || 4.5;
          const newAvg = Number(((currentRating * 9 + clampedScore) / 10).toFixed(2));
          return { ...c, rating: newAvg };
        }
        return c;
      })
    );
  };

  // Comments (Nested & Spoiler Support)
  const addComment = (
    chapterId: string,
    comicId: string,
    content: string,
    isSpoiler: boolean,
    parentId: string | null = null,
    imageUrl: string = ''
  ) => {
    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      user_id: currentUser ? currentUser.id : 'guest',
      chapter_id: chapterId,
      comic_id: comicId,
      parent_id: parentId,
      content,
      is_spoiler: isSpoiler,
      image_url: imageUrl || undefined,
      created_at: new Date().toISOString(),
      user: {
        username: currentUser ? currentUser.username : 'Tamu Pembaca',
        avatar_url: currentUser?.avatar_url || '',
        role: currentUser?.role || 'user',
      },
    };

    setComments((prev) => {
      if (!parentId) {
        return [newComment, ...prev];
      }
      // If reply, insert into parent comment
      return prev.map((c) => {
        if (c.id === parentId) {
          return {
            ...c,
            replies: [...(c.replies || []), newComment],
          };
        }
        return c;
      });
    });
  };

  const deleteComment = (id: string) => {
    setComments((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      return filtered.map((c) => ({
        ...c,
        replies: c.replies ? c.replies.filter((r) => r.id !== id) : [],
      }));
    });
  };

  // User Authentication & Management
  const login = async (identifier: string, password?: string): Promise<{ success: boolean; user?: Profile; error?: string }> => {
    const clean = identifier.trim().toLowerCase();
    if (!clean) {
      return { success: false, error: 'Silakan masukkan username atau email.' };
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = await res.json() as {
        success: boolean;
        user?: Profile;
        error?: string;
        code?: string;
        offline?: boolean;
      };

      if (!data.success) {
        // Database offline: fall back to accounts registered on this device
        if (data.code === 'USER_NOT_FOUND' && data.offline) {
          const localFound = users.find(
            (u) => u.username.toLowerCase() === clean || u.email?.toLowerCase() === clean
          );
          if (localFound) {
            if (localFound.status === 'suspended') {
              return { success: false, error: 'Akun ini telah ditangguhkan.' };
            }
            if (localFound.role === 'admin') {
              if (!password) return { success: false, error: 'Harap masukkan password administrator.' };
              // Offline admin: tidak ada credential lokal yang disimpan — arahkan ke DB
              return { success: false, error: 'Login admin offline tidak tersedia. Aktifkan database.' };
            }
            setCurrentUser(localFound);
            return { success: true, user: localFound };
          }
        }
        return { success: false, error: data.error || 'Login gagal.' };
      }

      const user = data.user!;
      setCurrentUser(user);
      // Sync ke local users list
      setUsers((prev) => {
        const exists = prev.find((u) => u.id === user.id);
        return exists ? prev.map((u) => (u.id === user.id ? user : u)) : [user, ...prev];
      });
      return { success: true, user };
    } catch (err) {
      console.error('[login]', err);
      // Network/server error — attempt pure offline fallback using local users list
      const localClean = identifier.trim().toLowerCase();
      const localFound = users.find(
        (u) => u.username.toLowerCase() === localClean || u.email?.toLowerCase() === localClean
      );
      if (localFound) {
        if (localFound.status === 'suspended') {
          return { success: false, error: 'Akun ini telah ditangguhkan.' };
        }
        if (localFound.role === 'admin') {
          if (!password) return { success: false, error: 'Harap masukkan password administrator.' };
          // Admin offline: tidak ada credential lokal tersimpan — arahkan ke DB
          return { success: false, error: 'Login admin offline tidak tersedia. Aktifkan database.' };
        }
        setCurrentUser(localFound);
        return { success: true, user: localFound };
      }
      return {
        success: false,
        error: 'Tidak dapat menghubungi server. Periksa koneksi lalu coba lagi.',
      };
    }
  };

  const register = async (username: string, email: string, password?: string): Promise<{ success: boolean; user?: Profile; error?: string }> => {
    const unique = (u: Profile) =>
      u.username.toLowerCase() === username.trim().toLowerCase() ||
      u.email?.toLowerCase() === email.trim().toLowerCase();
    if (users.some(unique)) {
      return { success: false, error: 'Username atau email sudah digunakan.' };
    }
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password: password || '' }),
      });
      const data = await res.json() as { success: boolean; user?: Profile; error?: string };
      if (!data.success) return { success: false, error: data.error };
      setUsers((prev) => [data.user!, ...prev]);
      setCurrentUser(data.user!);
      return { success: true, user: data.user };
    } catch (err) {
      console.error('[register]', err);
      // Offline fallback: create user locally
      const localUser: Profile = {
        id: `local-${Date.now()}`,
        username: username.trim(),
        email: email.trim(),
        avatar_url: '',
        role: 'user',
        status: 'active',
        created_at: new Date().toISOString(),
      };
      setUsers((prev) => [localUser, ...prev]);
      setCurrentUser(localUser);
      return { success: true, user: localUser };
    }
  };

  const addAdminUser = async (data: { username: string; email: string; password?: string }): Promise<{ success: boolean; user?: Profile; error?: string }> => {
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: data.username, email: data.email, password: data.password || 'admin', role: 'admin' }),
      });
      const result = await res.json() as { success: boolean; user?: Profile; error?: string };
      if (!result.success) return { success: false, error: result.error };
      setUsers((prev) => [result.user!, ...prev]);
      return { success: true, user: result.user };
    } catch (err) {
      console.error('[addAdminUser]', err);
      // Offline fallback: create admin user locally (password tidak disimpan di state)
      const localAdmin: Profile = {
        id: `local-admin-${Date.now()}`,
        username: data.username.trim(),
        email: data.email.trim(),
        avatar_url: '',
        role: 'admin',
        status: 'active',
        created_at: new Date().toISOString(),
      };
      setUsers((prev) => [localAdmin, ...prev]);
      return { success: true, user: localAdmin };
    }
  };

  const updateUserRole = (userId: string, newRole: UserRole) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, role: newRole } : null));
    }
    // Sync ke Supabase (Database)
    fetch(`/api/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole }),
    }).catch((err) => console.error('[updateUserRole]', err));
  };

  const deleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (currentUser?.id === userId) {
      setCurrentUser(null);
    }
    // Sync ke Supabase (Database)
    fetch(`/api/users/${userId}`, { method: 'DELETE' })
      .catch((err) => console.error('[deleteUser]', err));
  };

  // User Auth Simulation (hanya untuk development/demo — dinonaktifkan di production)
  const loginAsDemoUser = (role: 'user' | 'admin' = 'user') => {
    if (process.env.NODE_ENV === 'production') return; // disabled in production
    if (role === 'admin') {
      const existingAdmin = users.find((u) => u.role === 'admin') || INITIAL_USERS[0];
      setCurrentUser(existingAdmin);
    } else {
      const existingUser = users.find((u) => u.role === 'user');
      if (existingUser) setCurrentUser(existingUser);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    void apiSync('/api/auth/logout', 'POST');
  };

  const updateReaderSettings = (updates: Partial<ReaderSettings>) => {
    setReaderSettings((prev) => ({ ...prev, ...updates }));
  };

  const resetToDefaultData = () => {
    setComics(INITIAL_COMICS);
    setChapters(INITIAL_CHAPTERS);
    setComments(INITIAL_COMMENTS);
    setBookmarks([]);
    setReadingHistory([]);
    setUserRatings({});
    try {
      localStorage.removeItem(STORAGE_KEYS.COMICS);
      localStorage.removeItem(STORAGE_KEYS.CHAPTERS);
      localStorage.removeItem(STORAGE_KEYS.COMMENTS);
      localStorage.removeItem(STORAGE_KEYS.BOOKMARKS);
      localStorage.removeItem(STORAGE_KEYS.HISTORY);
      localStorage.removeItem(STORAGE_KEYS.RATINGS);
      localStorage.removeItem(STORAGE_KEYS.DELETED_COMICS);
      localStorage.removeItem('kangbaca_comics_v1');
      localStorage.removeItem('kangbaca_chapters_v1');
    } catch (e) {
      console.warn(e);
    }
  };

  const clearReadingHistory = () => {
    const userId = currentUser ? currentUser.id : 'guest';
    setReadingHistory((prev) => prev.filter((h) => h.user_id !== userId));
  };

  const userBookmarks = currentUser
    ? bookmarks.filter((b) => b.user_id === currentUser.id)
    : [];
  const userReadingHistory = readingHistory.filter(
    (h) => h.user_id === (currentUser ? currentUser.id : 'guest')
  );

  return (
    <StoreContext.Provider
      value={{
        comics,
        chapters,
        addComic,
        updateComic,
        deleteComic,
        addChapter,
        updateChapter,
        deleteChapter,
        bookmarks: userBookmarks,
        toggleBookmark,
        isBookmarked,
        readingHistory: userReadingHistory,
        updateReadingProgress,
        getProgress,
        userRatings,
        rateComic,
        comments,
        addComment,
        deleteComment,
        users,
        currentUser,
        setCurrentUser,
        login,
        register,
        addAdminUser,
        updateUserRole,
        deleteUser,
        loginAsDemoUser,
        logout,
        readerSettings,
        updateReaderSettings,
        resetToDefaultData,
        clearReadingHistory,
        isInitialized,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};

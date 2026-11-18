-- ============================================================
-- Seed 4 Dummy Manhwa for KangBaca
-- Database: kang_baca
-- ============================================================

USE kang_baca;

-- 1. Insert Comics
INSERT INTO comics (id, title, slug, synopsis, cover_url, banner_url, author, artist, type, status, rating, views_count, latest_chapter)
VALUES
(
  'cm-solo-leveling',
  'Solo Leveling',
  'solo-leveling',
  'Di dunia di mana monster bermunculan dari Dungeon misterius, Sung Jin-Woo dijuluki sebagai Hunter Terlemah di Dunia (Rank E). Suatu hari saat terjebak dalam Dungeon Ganda mematikan, Jin-Woo memilih berkorban demi rekan-rekannya. Tepat sebelum kematian menjemput, ia menerima berkah Quest misterius yang memungkinkan dirinya untuk menaikkan level tanpa batas!',
  'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
  'Chugong',
  'DUBU (REDICE STUDIO)',
  'manhwa',
  'ongoing',
  4.95,
  1254300,
  3.0
),
(
  'cm-tbate',
  'The Beginning After The End',
  'the-beginning-after-the-end',
  'Raja Grey memiliki kekuatan, kekayaan, dan prestise yang tak tertandingi di dunia yang dipimpin oleh kemampuan bela diri. Namun, kesepian tetap mengintai di balik kejayaannya. Terlahir kembali ke dunia baru yang dipenuhi sihir dan monster bernama Arthur Leywin, ia memiliki kesempatan kedua untuk menjalani hidupnya dan melindungi orang-orang yang dicintainya.',
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1200&auto=format&fit=crop&q=80',
  'TurtleMe',
  'Fuyuki23',
  'manhwa',
  'ongoing',
  4.88,
  982000,
  2.0
),
(
  'cm-orv',
  'Omniscient Reader\'s Viewpoint',
  'omniscient-readers-viewpoint',
  'Dokja Kim adalah seorang karyawan biasa yang hobi membaca novel web apokaliptik berjudul Tiga Cara Bertahan Hidup di Dunia Hancur. Ketika chapter terakhir selesai dibaca, dunia nyata tiba-tiba berubah persis seperti skenario novel tersebut! Sebagai satu-satunya orang yang mengetahui akhir ceritanya, Dokja memulai perjuangan hidup di dunia baru.',
  'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80',
  'sing N song',
  'Sleepy-C',
  'manhwa',
  'ongoing',
  4.92,
  1128500,
  2.0
),
(
  'cm-tower-of-god',
  'Tower of God',
  'tower-of-god',
  'Apa yang kamu inginkan? Uang dan kekayaan? Kehormatan dan kebanggaan? Otoritas dan kekuasaan? Atau sesuatu yang melampaui semua itu? Apapun yang kamu cari, ada di puncak Menara! Bam, seorang bocah laki-laki yang hidup dalam kegelapan di bawah menara, memutuskan untuk memanjat menara misterius demi mengejar teman masa kecilnya, Rachel.',
  'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
  'SIU',
  'SIU',
  'manhwa',
  'ongoing',
  4.85,
  893400,
  2.0
)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  synopsis = VALUES(synopsis),
  cover_url = VALUES(cover_url),
  banner_url = VALUES(banner_url),
  author = VALUES(author),
  artist = VALUES(artist),
  type = VALUES(type),
  status = VALUES(status),
  rating = VALUES(rating),
  views_count = VALUES(views_count),
  latest_chapter = VALUES(latest_chapter);

-- 2. Link Genres
INSERT IGNORE INTO comic_genres (comic_id, genre_id) VALUES
  ('cm-solo-leveling', 'g-01'), -- Action
  ('cm-solo-leveling', 'g-02'), -- Fantasy
  ('cm-solo-leveling', 'g-03'), -- Adventure
  ('cm-tbate', 'g-02'),          -- Fantasy
  ('cm-tbate', 'g-07'),          -- Isekai
  ('cm-tbate', 'g-01'),          -- Action
  ('cm-orv', 'g-01'),            -- Action
  ('cm-orv', 'g-09'),            -- Supernatural
  ('cm-orv', 'g-11'),            -- Mystery
  ('cm-tower-of-god', 'g-03'),   -- Adventure
  ('cm-tower-of-god', 'g-02'),   -- Fantasy
  ('cm-tower-of-god', 'g-11');   -- Mystery

-- 3. Insert Chapters
INSERT INTO chapters (id, comic_id, chapter_number, title, pages)
VALUES
(
  'ch-solo-1',
  'cm-solo-leveling',
  1.0,
  'Kebangkitan Sang Hunter Terlemah',
  '["https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P01.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P02.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P03.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P04.jpg"]'
),
(
  'ch-solo-2',
  'cm-solo-leveling',
  2.0,
  'Ujian Dungeon Ganda',
  '["https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P01.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P02.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P03.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P04.jpg"]'
),
(
  'ch-solo-3',
  'cm-solo-leveling',
  3.0,
  'Sistem Level-Up Dimulai',
  '["https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P01.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P02.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P03.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P04.jpg"]'
),
(
  'ch-tbate-1',
  'cm-tbate',
  1.0,
  'Kelahiran Kembali Sang Raja',
  '["https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P01.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P02.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P03.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P04.jpg"]'
),
(
  'ch-tbate-2',
  'cm-tbate',
  2.0,
  'Membangkitkan Inti Mana',
  '["https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P01.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P02.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P03.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P04.jpg"]'
),
(
  'ch-orv-1',
  'cm-orv',
  1.0,
  'Skenario Utama Pertama',
  '["https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P01.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P02.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P03.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P04.jpg"]'
),
(
  'ch-orv-2',
  'cm-orv',
  2.0,
  'Satu-Satunya Pembaca',
  '["https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P01.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P02.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P03.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P04.jpg"]'
),
(
  'ch-tog-1',
  'cm-tower-of-god',
  1.0,
  'Lantai Ujian Headon',
  '["https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P01.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P02.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P03.jpg", "https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P04.jpg"]'
),
(
  'ch-tog-2',
  'cm-tower-of-god',
  2.0,
  'Ujian Bola Hitam',
  '["https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P01.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P02.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P03.jpg", "https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P04.jpg"]'
)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  pages = VALUES(pages);

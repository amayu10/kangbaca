import { Comic, Genre, Chapter, Comment, Profile } from '@/types/comic';

export const INITIAL_GENRES: Genre[] = [
  { id: 'g-01', name: 'Action', slug: 'action' },
  { id: 'g-02', name: 'Fantasy', slug: 'fantasy' },
  { id: 'g-03', name: 'Adventure', slug: 'adventure' },
  { id: 'g-04', name: 'Romance', slug: 'romance' },
  { id: 'g-05', name: 'Comedy', slug: 'comedy' },
  { id: 'g-06', name: 'Drama', slug: 'drama' },
  { id: 'g-07', name: 'Isekai', slug: 'isekai' },
  { id: 'g-08', name: 'Martial Arts', slug: 'martial-arts' },
  { id: 'g-09', name: 'Supernatural', slug: 'supernatural' },
  { id: 'g-10', name: 'Sci-Fi', slug: 'sci-fi' },
  { id: 'g-11', name: 'Mystery', slug: 'mystery' },
  { id: 'g-12', name: 'Slice of Life', slug: 'slice-of-life' },
];

const BASE_COMICS: Comic[] = [
  {
    id: 'cm-solo-leveling',
    title: 'Solo Leveling',
    slug: 'solo-leveling',
    synopsis: 'Di dunia di mana monster bermunculan dari Dungeon misterius, Sung Jin-Woo dijuluki sebagai Hunter Terlemah di Dunia (Rank E). Suatu hari saat terjebak dalam Dungeon Ganda mematikan, Jin-Woo memilih berkorban demi rekan-rekannya. Tepat sebelum kematian menjemput, ia menerima berkah Quest misterius yang memungkinkan dirinya untuk menaikkan level tanpa batas!',
    cover_url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
    author: 'Chugong',
    artist: 'DUBU (REDICE STUDIO)',
    type: 'manhwa',
    status: 'ongoing',
    rating: 4.95,
    views_count: 1254300,
    latest_chapter: 3,
    genres: [
      { id: 'g-01', name: 'Action', slug: 'action' },
      { id: 'g-02', name: 'Fantasy', slug: 'fantasy' },
      { id: 'g-03', name: 'Adventure', slug: 'adventure' },
    ],
    updated_at: '2026-11-18T08:00:00.000Z',
    created_at: '2026-09-01T00:00:00.000Z',
  },
  {
    id: 'cm-orv',
    title: "Omniscient Reader's Viewpoint",
    slug: 'omniscient-readers-viewpoint',
    synopsis: 'Dokja Kim adalah seorang karyawan biasa yang hobi membaca novel web apokaliptik berjudul Tiga Cara Bertahan Hidup di Dunia Hancur. Ketika chapter terakhir selesai dibaca, dunia nyata tiba-tiba berubah persis seperti skenario novel tersebut! Sebagai satu-satunya orang yang mengetahui akhir ceritanya, Dokja memulai perjuangan hidup di dunia baru.',
    cover_url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80',
    author: 'sing N song',
    artist: 'Sleepy-C',
    type: 'manhwa',
    status: 'ongoing',
    rating: 4.92,
    views_count: 1128500,
    latest_chapter: 2,
    genres: [
      { id: 'g-01', name: 'Action', slug: 'action' },
      { id: 'g-09', name: 'Supernatural', slug: 'supernatural' },
      { id: 'g-11', name: 'Mystery', slug: 'mystery' },
    ],
    updated_at: '2026-11-18T08:00:00.000Z',
    created_at: '2026-09-01T00:00:00.000Z',
  },
  {
    id: 'cm-tbate',
    title: 'The Beginning After The End',
    slug: 'the-beginning-after-the-end',
    synopsis: 'Raja Grey memiliki kekuatan, kekayaan, dan prestise yang tak tertandingi di dunia yang dipimpin oleh kemampuan bela diri. Namun, kesepian tetap mengintai di balik kejayaannya. Terlahir kembali ke dunia baru yang dipenuhi sihir dan monster bernama Arthur Leywin, ia memiliki kesempatan kedua untuk menjalani hidupnya dan melindungi orang-orang yang dicintainya.',
    cover_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1200&auto=format&fit=crop&q=80',
    author: 'TurtleMe',
    artist: 'Fuyuki23',
    type: 'manhwa',
    status: 'ongoing',
    rating: 4.88,
    views_count: 982000,
    latest_chapter: 2,
    genres: [
      { id: 'g-01', name: 'Action', slug: 'action' },
      { id: 'g-02', name: 'Fantasy', slug: 'fantasy' },
      { id: 'g-07', name: 'Isekai', slug: 'isekai' },
    ],
    updated_at: '2026-11-18T08:00:00.000Z',
    created_at: '2026-09-01T00:00:00.000Z',
  },
  {
    id: 'cm-tower-of-god',
    title: 'Tower of God',
    slug: 'tower-of-god',
    synopsis: 'Apa yang kamu inginkan? Uang dan kekayaan? Kehormatan dan kebanggaan? Otoritas dan kekuasaan? Atau sesuatu yang melampaui semua itu? Apapun yang kamu cari, ada di puncak Menara! Bam, seorang bocah laki-laki yang hidup dalam kegelapan di bawah menara, memutuskan untuk memanjat menara misterius demi mengejar teman masa kecilnya, Rachel.',
    cover_url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80',
    banner_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
    author: 'SIU',
    artist: 'SIU',
    type: 'manhwa',
    status: 'ongoing',
    rating: 4.85,
    views_count: 893400,
    latest_chapter: 2,
    genres: [
      { id: 'g-02', name: 'Fantasy', slug: 'fantasy' },
      { id: 'g-03', name: 'Adventure', slug: 'adventure' },
      { id: 'g-01', name: 'Action', slug: 'action' },
    ],
    updated_at: '2026-11-18T08:00:00.000Z',
    created_at: '2026-09-01T00:00:00.000Z',
  },
];

const genreBySlug: Record<string, Genre> = Object.fromEntries(
  INITIAL_GENRES.map((g) => [g.slug, g])
);

const pickGenres = (...slugs: string[]): Genre[] =>
  slugs.map((s) => genreBySlug[s]).filter((g): g is Genre => Boolean(g));

interface DummyComicInput {
  slug: string;
  title: string;
  synopsis: string;
  author: string;
  artist: string;
  type: Comic['type'];
  status: Comic['status'];
  rating: number;
  views: number;
  genres: string[];
  offsetDays: number;
}

const SEED_TIMESTAMP = Date.parse('2026-11-18T08:00:00.000Z');

const buildDummyComic = (input: DummyComicInput): Comic => {
  const updatedAt = new Date(SEED_TIMESTAMP - input.offsetDays * 86_400_000).toISOString();
  return {
    id: `cm-${input.slug}`,
    title: input.title,
    slug: input.slug,
    synopsis: input.synopsis,
    cover_url: `https://picsum.photos/seed/${input.slug}-cover/600/800`,
    banner_url: `https://picsum.photos/seed/${input.slug}-banner/1200/600`,
    author: input.author,
    artist: input.artist,
    type: input.type,
    status: input.status,
    rating: input.rating,
    views_count: input.views,
    latest_chapter: 2,
    genres: pickGenres(...input.genres),
    updated_at: updatedAt,
    created_at: updatedAt,
  };
};

const DUMMY_COMICS: Comic[] = (
  [
    {
      slug: 'return-of-the-mount-hua-sect',
      title: 'Return of the Mount Hua Sect',
      synopsis: 'Chung Myung, pendekar pedang terkuat sekte Mount Hua, tewas di puncak pertempuran melawan iblis. Ratusan tahun kemudian ia terbangun di masa depan dan mendapati sektenya nyaris runtuh. Dengan pedang dan kenangan masa lalunya, ia berniat membangkitkan kembali kejayaan Mount Hua.',
      author: 'Biga',
      artist: 'Licia',
      type: 'manhwa',
      status: 'ongoing',
      rating: 4.9,
      views: 842000,
      genres: ['action', 'martial-arts', 'comedy'],
      offsetDays: 1,
    },
    {
      slug: 'lookism',
      title: 'Lookism',
      synopsis: 'Park Hyung Suk adalah siswa yang selalu dirundung karena wajah dan tubuhnya. Suatu hari ia terbangun dengan tubuh sempurna dan kemampuan luar biasa, membuka dua kehidupan yang sangat berbeda di dunia yang menilai segalanya dari penampilan.',
      author: 'Park Tae-jun',
      artist: 'Park Tae-jun',
      type: 'manhwa',
      status: 'ongoing',
      rating: 4.87,
      views: 798000,
      genres: ['drama', 'action', 'slice-of-life'],
      offsetDays: 2,
    },
    {
      slug: 'sweet-home',
      title: 'Sweet Home',
      synopsis: 'Tragedi misterius mengubah manusia menjadi monster berdasarkan hasrat terdalam mereka. Hyun-soo yang terisolasi di apartemen tua harus bertahan hidup bersama para penghuni yang saling mencurigai, sambil berusaha menjaga kemanusiaannya sendiri.',
      author: 'Kim Carnby',
      artist: 'Hwang Young-chan',
      type: 'manhwa',
      status: 'completed',
      rating: 4.84,
      views: 765000,
      genres: ['supernatural', 'drama', 'action'],
      offsetDays: 3,
    },
    {
      slug: 'noblesse',
      title: 'Noblesse',
      synopsis: 'Seorang bangsawan misterius bernama Rai terbangun setelah tidur 820 tahun dan bersekolah di Korea Selatan bersama pelayan setianya Frankenstein. Bersama sampah-sampah di sekolah, ia harus menghadapi organisasi gelap yang memburu kaum mulia.',
      author: 'Son Je-ho',
      artist: 'Lee Kwang-su',
      type: 'manhwa',
      status: 'completed',
      rating: 4.82,
      views: 731000,
      genres: ['supernatural', 'action', 'mystery'],
      offsetDays: 4,
    },
    {
      slug: 'the-god-of-high-school',
      title: 'The God of High School',
      synopsis: 'Mori Jin, seorang remaja berbakat seni bela diri, diundang mengikuti turnamen nasional “God of High School” yang mempertemukan petarung terkuat. Turnamen itu ternyata jauh lebih besar dari yang ia bayangkan dan berkaitan dengan kekuatan para dewa.',
      author: 'Yongje Park',
      artist: 'Yongje Park',
      type: 'manhwa',
      status: 'completed',
      rating: 4.8,
      views: 712000,
      genres: ['action', 'martial-arts', 'fantasy'],
      offsetDays: 5,
    },
    {
      slug: 'eleceed',
      title: 'Eleceed',
      synopsis: 'Jiwoo, pemuda penyayang kucing dengan kecepatan luar biasa, tanpa sengaja bertemu dengan Kaiden, agen rahasia terkuat yang berubah menjadi kucing gendut. Hidup Jiwoo berubah total saat ia dilatih untuk menghadapi dunia penuh perkelahian.',
      author: 'Son Je-ho',
      artist: 'ZHENA',
      type: 'manhwa',
      status: 'ongoing',
      rating: 4.89,
      views: 690000,
      genres: ['action', 'comedy', 'supernatural'],
      offsetDays: 6,
    },
    {
      slug: 'wind-breaker',
      title: 'Wind Breaker',
      synopsis: 'Jay Jo, siswa serba bisa yang sibuk mengimbangi kehidupan sekolah, jatuh cinta pada dunia balap sepeda. Di tengah tekanan akademik dan persaingan tim, ia menemukan jalan baru lewat komunitas sepeda dan mimpi untuk menjadi yang tercepat.',
      author: 'Jo Yong-suk',
      artist: 'Jo Yong-suk',
      type: 'manhwa',
      status: 'ongoing',
      rating: 4.78,
      views: 654000,
      genres: ['drama', 'slice-of-life', 'romance'],
      offsetDays: 7,
    },
    {
      slug: 'weak-hero',
      title: 'Weak Hero',
      synopsis: 'Di sekolah yang dikuasai kekerasan, Gray Yeon adalah siswa pendiam dan berprestasi yang justru tak pernah mundur dari perkelahian. Ia menggunakan kecerdasan dan strategi untuk menghadapi geng-geng yang seharusnya jauh lebih kuat darinya.',
      author: 'SEOPASS',
      artist: 'RAZEN',
      type: 'manhwa',
      status: 'ongoing',
      rating: 4.79,
      views: 623000,
      genres: ['action', 'drama'],
      offsetDays: 8,
    },
    {
      slug: 'jujutsu-kaisen',
      title: 'Jujutsu Kaisen',
      synopsis: 'Yuji Itadori memakan jari terkutuk milik Ryomen Sukuna dan menjadi vessel bagi raja kutukan. Demi menyelamatkan teman-temannya dan dunia, ia bergabung dengan sekolah ilmu sihir muda dan berlatih melawan kutukan tingkat tinggi.',
      author: 'Gege Akutami',
      artist: 'Gege Akutami',
      type: 'manga',
      status: 'ongoing',
      rating: 4.93,
      views: 1400000,
      genres: ['action', 'supernatural', 'fantasy'],
      offsetDays: 9,
    },
    {
      slug: 'chainsaw-man',
      title: 'Chainsaw Man',
      synopsis: 'Denji hidup dalam kemiskinan dan berjuang membayar utang ayahnya dengan bantuan Pochita, iblis gergaji kecil. Setelah pengkhianatan brutal, ia berfusi dengan Pochita dan menjadi Chainsaw Man, pemburu iblis dengan motivasi yang sangat sederhana.',
      author: 'Tatsuki Fujimoto',
      artist: 'Tatsuki Fujimoto',
      type: 'manga',
      status: 'ongoing',
      rating: 4.91,
      views: 1350000,
      genres: ['action', 'supernatural', 'comedy'],
      offsetDays: 10,
    },
    {
      slug: 'fullmetal-alchemist',
      title: 'Fullmetal Alchemist',
      synopsis: 'Edward dan Alphonse Elric melanggar larangan transmutasi manusia dan harus membayar mahal. Demi mengembalikan tubuh mereka, kedua bersaudara mencari Philosopher’s Stone sambil mengungkap konspirasi besar di balik negara militer Amestris.',
      author: 'Hiromu Arakawa',
      artist: 'Hiromu Arakawa',
      type: 'manga',
      status: 'completed',
      rating: 4.97,
      views: 1280000,
      genres: ['action', 'adventure', 'fantasy'],
      offsetDays: 11,
    },
    {
      slug: 'one-punch-man',
      title: 'One Punch Man',
      synopsis: 'Saitama adalah pahlawan yang mampu mengalahkan lawan terkuat dengan satu pukulan, tetapi hidupnya terasa membosankan tanpa tantangan. Bersama muridnya Genos, ia mendaftar ke asosiasi pahlawan dan berhadapan dengan monster serta birokrasi yang tak kalah sulit.',
      author: 'ONE',
      artist: 'Yusuke Murata',
      type: 'manga',
      status: 'ongoing',
      rating: 4.94,
      views: 1220000,
      genres: ['action', 'comedy', 'sci-fi'],
      offsetDays: 12,
    },
    {
      slug: 'attack-on-titan',
      title: 'Attack on Titan',
      synopsis: 'Umat manusia bertahan di balik tembok raksasa dari ancaman Titan pemakan manusia. Setelah tembok runtuh dan ibunya tewas, Eren Yeager bersumpah membalas dendam, memicu perjalanan yang mengungkap kebenaran gelap tentang dunia dan kebebasan.',
      author: 'Hajime Isayama',
      artist: 'Hajime Isayama',
      type: 'manga',
      status: 'completed',
      rating: 4.96,
      views: 1500000,
      genres: ['action', 'drama', 'mystery'],
      offsetDays: 13,
    },
    {
      slug: 'battle-through-the-heavens',
      title: 'Battle Through the Heavens',
      synopsis: 'Xiao Yan, jenius muda klan Xiao, kehilangan seluruh kekuatannya secara misterius. Dengan bantuan jiwa tua di dalam cincinnya, ia kembali bangkit, menguasai api surgawi, dan berjuang merebut kembali kehormatan keluarganya.',
      author: 'Tian Can Tu Dou',
      artist: 'Ren Wo Xing',
      type: 'manhua',
      status: 'ongoing',
      rating: 4.7,
      views: 588000,
      genres: ['action', 'fantasy', 'martial-arts'],
      offsetDays: 14,
    },
    {
      slug: 'tales-of-demons-and-gods',
      title: 'Tales of Demons and Gods',
      synopsis: 'Nie Li, petarung terkuat yang tewas dalam pertempuran terakhir, terbangun di masa mudanya. Dengan pengetahuan dari masa depan, ia bertekad melindungi kota dan orang-orang yang dicintainya dari tragedi yang pernah menimpanya.',
      author: 'Mad Snail',
      artist: 'Mad Snail',
      type: 'manhua',
      status: 'ongoing',
      rating: 4.68,
      views: 561000,
      genres: ['action', 'fantasy', 'adventure'],
      offsetDays: 15,
    },
    {
      slug: 'versatile-mage',
      title: 'Versatile Mage',
      synopsis: 'Mo Fan terlahir kembali di dunia di mana sihir menentukan segalanya. Berbekal elemen api dan tekad baja, ia menempuh jalan sebagai mage yang tak terduga, menghadapi monster, akademi sihir, dan rahasia dunia yang jauh lebih besar.',
      author: 'Chaos',
      artist: 'Chaos',
      type: 'manhua',
      status: 'ongoing',
      rating: 4.66,
      views: 543000,
      genres: ['action', 'fantasy', 'adventure'],
      offsetDays: 16,
    },
  ] satisfies DummyComicInput[]
).map(buildDummyComic);

export const INITIAL_COMICS: Comic[] = [...BASE_COMICS, ...DUMMY_COMICS];

const samplePages1 = [
  'https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P01.jpg',
  'https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P02.jpg',
  'https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P03.jpg',
  'https://www.peppercarrot.com/0_sources/ep01_Potion-of-Flight/low-res/en_Pepper-and-Carrot_by-David-Revoy_E01P04.jpg',
];

const samplePages2 = [
  'https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P01.jpg',
  'https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P02.jpg',
  'https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P03.jpg',
  'https://www.peppercarrot.com/0_sources/ep02_Rainbow-potions/low-res/en_Pepper-and-Carrot_by-David-Revoy_E02P04.jpg',
];

const BASE_CHAPTERS: Chapter[] = [
  {
    id: 'ch-solo-1',
    comic_id: 'cm-solo-leveling',
    chapter_number: 1,
    title: 'Kebangkitan Sang Hunter Terlemah',
    pages: samplePages1,
    created_at: '2026-09-01T00:00:00.000Z',
  },
  {
    id: 'ch-solo-2',
    comic_id: 'cm-solo-leveling',
    chapter_number: 2,
    title: 'Ujian Dungeon Ganda',
    pages: samplePages2,
    created_at: '2026-09-01T00:00:00.000Z',
  },
  {
    id: 'ch-solo-3',
    comic_id: 'cm-solo-leveling',
    chapter_number: 3,
    title: 'Sistem Level-Up Dimulai',
    pages: samplePages1,
    created_at: '2026-09-01T00:00:00.000Z',
  },
  {
    id: 'ch-tbate-1',
    comic_id: 'cm-tbate',
    chapter_number: 1,
    title: 'Kelahiran Kembali Sang Raja',
    pages: samplePages1,
    created_at: '2026-09-01T00:00:00.000Z',
  },
  {
    id: 'ch-tbate-2',
    comic_id: 'cm-tbate',
    chapter_number: 2,
    title: 'Membangkitkan Inti Mana',
    pages: samplePages2,
    created_at: '2026-09-01T00:00:00.000Z',
  },
  {
    id: 'ch-orv-1',
    comic_id: 'cm-orv',
    chapter_number: 1,
    title: 'Skenario Utama Pertama',
    pages: samplePages1,
    created_at: '2026-09-01T00:00:00.000Z',
  },
  {
    id: 'ch-orv-2',
    comic_id: 'cm-orv',
    chapter_number: 2,
    title: 'Satu-Satunya Pembaca',
    pages: samplePages2,
    created_at: '2026-09-01T00:00:00.000Z',
  },
  {
    id: 'ch-tog-1',
    comic_id: 'cm-tower-of-god',
    chapter_number: 1,
    title: 'Lantai Ujian Headon',
    pages: samplePages1,
    created_at: '2026-09-01T00:00:00.000Z',
  },
  {
    id: 'ch-tog-2',
    comic_id: 'cm-tower-of-god',
    chapter_number: 2,
    title: 'Ujian Bola Hitam',
    pages: samplePages2,
    created_at: '2026-09-01T00:00:00.000Z',
  },
];

const GENERATED_CHAPTER_TITLES = ['Awal Perjalanan', 'Ujian Pertama'];

const generatedChapters: Chapter[] = DUMMY_COMICS.flatMap((comic) =>
  GENERATED_CHAPTER_TITLES.map((title, i) => ({
    id: `ch-${comic.slug}-${i + 1}`,
    comic_id: comic.id,
    chapter_number: i + 1,
    title,
    pages: i === 0 ? samplePages1 : samplePages2,
    created_at: comic.created_at,
  }))
);

export const INITIAL_CHAPTERS: Chapter[] = [...BASE_CHAPTERS, ...generatedChapters];

export const INITIAL_COMMENTS: Comment[] = [];

export const INITIAL_USERS: Profile[] = [
  {
    id: 'admin-root',
    username: 'admin',
    email: 'admin@kangbaca.com',
    avatar_url: '',
    role: 'admin',
    status: 'active',
    password: 'admin123',
    created_at: '2026-01-01T00:00:00.000Z',
  },
];

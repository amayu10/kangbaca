import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/lib/data/StoreContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'KangBaca – Baca Komik Online (Manga, Manhwa, Manhua)',
  description: 'Platform baca komik digital modern dengan Clean Dark Reader, auto-resume, dan Webtoon Vertical Mode.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning style={{ background: '#000', color: '#fff', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <StoreProvider>
          <Navbar />
          <main style={{ flex: 1 }}>{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}

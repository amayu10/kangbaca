'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const READER_ROUTE = /^\/comics\/[^/]+\/chapter-[^/]+$/;

export default function Chrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isReader = READER_ROUTE.test(pathname);

  if (isReader) {
    return <main style={{ flex: 1 }}>{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </>
  );
}

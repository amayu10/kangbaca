import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Whitelist hanya hostname yang benar-benar dipakai.
    // Tambahkan domain spesifik jika perlu, hindari hostname: "**"
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**.r2.dev",
      },
      {
        protocol: "https",
        hostname: "**.r2.cloudflarestorage.com",
      },
      // Tambahkan hostname CDN gambar komik Anda di sini, contoh:
      // { protocol: "https", hostname: "cdn.kangbaca.com" },
    ],
  },
};

export default nextConfig;

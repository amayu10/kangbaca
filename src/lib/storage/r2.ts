import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

const accountId = process.env.R2_ACCOUNT_ID || '';
const accessKeyId = process.env.R2_ACCESS_KEY_ID || '';
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || '';
const bucketName = process.env.R2_BUCKET_NAME || '';
const publicUrl = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '').replace(/\/+$/, '');

export function isR2Configured(): boolean {
  return Boolean(accountId && accessKeyId && secretAccessKey && bucketName);
}

// Inisialisasi S3Client untuk Cloudflare R2
const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

/**
 * Upload buffer gambar ke Cloudflare R2
 * @param buffer Konten binary file
 * @param key Path tujuan di R2 (misal: "comics/solo-leveling/ch-1/001.webp")
 * @param contentType MIME type gambar (misal: "image/webp")
 * @returns Public URL gambar yang tersimpan
 */
export async function uploadToR2(
  buffer: Buffer | Uint8Array,
  key: string,
  contentType: string
): Promise<string> {
  if (!isR2Configured()) {
    throw new Error(
      'Cloudflare R2 belum dikonfigurasi. Periksa R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, dan R2_BUCKET_NAME di .env.'
    );
  }

  const cleanKey = key.replace(/^\/+/, '');

  await s3Client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: cleanKey,
      Body: buffer,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );

  return getR2PublicUrl(cleanKey);
}

/**
 * Hapus object dari Cloudflare R2
 */
export async function deleteFromR2(key: string): Promise<void> {
  if (!isR2Configured()) return;

  const cleanKey = key.replace(/^\/+/, '');
  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: bucketName,
      Key: cleanKey,
    })
  );
}

/**
 * Dapatkan URL publik untuk key R2
 */
export function getR2PublicUrl(key: string): string {
  const cleanKey = key.replace(/^\/+/, '');
  if (publicUrl) {
    return `${publicUrl}/${cleanKey}`;
  }
  // Fallback jika NEXT_PUBLIC_R2_PUBLIC_URL belum diisi
  return `https://${bucketName}.${accountId}.r2.cloudflarestorage.com/${cleanKey}`;
}

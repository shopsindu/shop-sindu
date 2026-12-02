import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA_DIR } from './products';

const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const MAX_BYTES = 5 * 1024 * 1024;
export const FILE_RE = /^[a-f0-9-]{36}\.(jpg|png|gif|webp|avif)$/;
export const MIME = { jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif' };

// Identify the real image type from the file's magic bytes (never trust the client's MIME type).
function sniff(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.subarray(0, 4).toString('latin1') === 'GIF8') return 'gif';
  if (b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp';
  if (b.subarray(4, 8).toString('latin1') === 'ftyp' && ['avif', 'avis'].includes(b.subarray(8, 12).toString('latin1'))) return 'avif';
  return null;
}

export async function saveImage(file) {
  if (file.size > MAX_BYTES) throw new Error(`"${file.name}" is larger than 5 MB.`);
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) throw new Error(`"${file.name}" is not a JPG, PNG, WebP, AVIF or GIF image.`);
  const name = `${crypto.randomUUID()}.${ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  return `/uploads/${name}`;
}

export async function deleteImages(urls) {
  await Promise.all(urls.map(async u => {
    const name = String(u).replace('/uploads/', '');
    if (FILE_RE.test(name)) await fs.rm(path.join(UPLOAD_DIR, name), { force: true });
  }));
}

export async function readImage(name) {
  if (!FILE_RE.test(name)) return null;
  try { return await fs.readFile(path.join(UPLOAD_DIR, name)); } catch { return null; }
}

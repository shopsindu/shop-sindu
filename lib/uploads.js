import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA_DIR } from './products';
import { supabase, BUCKET, isReadOnlyError, READ_ONLY_MSG } from './supabase';

const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const MAX_BYTES = 5 * 1024 * 1024;
export const FILE_RE = /^[a-f0-9-]{36}\.(jpg|png|gif|webp|avif)$/;
export const MIME = { jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif' };

class UserError extends Error { status = 400; }

// Identify the real image type from the file's magic bytes (never trust the client's MIME type).
function sniff(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.subarray(0, 4).toString('latin1') === 'GIF8') return 'gif';
  if (b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp';
  if (b.subarray(4, 8).toString('latin1') === 'ftyp' && ['avif', 'avis'].includes(b.subarray(8, 12).toString('latin1'))) return 'avif';
  return null;
}

// Stores one image (Supabase Storage if configured, else local disk) and returns its URL.
export async function saveImage(file) {
  if (file.size > MAX_BYTES) throw new UserError(`"${file.name}" is larger than 5 MB.`);
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) throw new UserError(`"${file.name}" is not a JPG, PNG, WebP, AVIF or GIF image.`);
  const name = `${crypto.randomUUID()}.${ext}`;

  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/storage/v1/object/${BUCKET}/${name}`, {
      method: 'POST', body: buf,
      headers: { ...sb.headers, 'Content-Type': MIME[ext], 'Cache-Control': 'max-age=31536000' }
    });
    if (!res.ok) throw new Error(`Image storage error (${res.status}): ${await res.text()}`);
    return sb.publicBase + name;
  }
  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  } catch (e) {
    throw isReadOnlyError(e) ? new Error(READ_ONLY_MSG) : e;
  }
  return `/uploads/${name}`;
}

// True only for URLs this app produced (local /uploads/<uuid>.ext or our Supabase bucket).
export function isOurImage(url) {
  if (typeof url !== 'string') return false;
  const name = url.split('/').pop();
  if (!FILE_RE.test(name)) return false;
  const sb = supabase();
  return url === `/uploads/${name}` || (sb && url === sb.publicBase + name) || false;
}

export async function deleteImages(urls) {
  const sb = supabase();
  await Promise.all(urls.filter(isOurImage).map(async u => {
    const name = u.split('/').pop();
    try {
      if (u.startsWith('/uploads/')) await fs.rm(path.join(UPLOAD_DIR, name), { force: true });
      else if (sb) await fetch(`${sb.url}/storage/v1/object/${BUCKET}/${name}`, { method: 'DELETE', headers: sb.headers });
    } catch {} // cleanup is best-effort
  }));
}

export async function readImage(name) {
  if (!FILE_RE.test(name)) return null;
  try { return await fs.readFile(path.join(UPLOAD_DIR, name)); } catch { return null; }
}

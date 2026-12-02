// Supabase is used (instead of local files) when both env vars are set.
// SUPABASE_SERVICE_KEY is the secret "service_role" key: keep it server-side only.
export const BUCKET = process.env.SUPABASE_BUCKET || 'product-images';

export function supabase() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return null;
  return { url, key, headers: { apikey: key, Authorization: `Bearer ${key}` }, publicBase: `${url}/storage/v1/object/public/${BUCKET}/` };
}

export const READ_ONLY_MSG = 'This server\'s disk is read-only. Set SUPABASE_URL and SUPABASE_SERVICE_KEY to store products and images in Supabase (see README).';
export const isReadOnlyError = e => ['EROFS', 'EACCES', 'EPERM'].includes(e?.code);

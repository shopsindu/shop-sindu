// One-off: copies local products (data/products.json) and images (data/uploads) into Supabase.
// Run:  node --env-file=.env.local scripts/migrate-to-supabase.mjs
// Needs SUPABASE_URL, SUPABASE_SERVICE_KEY (and optionally SUPABASE_BUCKET) in .env.local.
import fs from 'node:fs';
import path from 'node:path';

const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
const key = process.env.SUPABASE_SERVICE_KEY;
const bucket = process.env.SUPABASE_BUCKET || 'product-images';
if (!url || !key) { console.error('Set SUPABASE_URL and SUPABASE_SERVICE_KEY first.'); process.exit(1); }
const headers = { apikey: key, Authorization: `Bearer ${key}` };
const MIME = { jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif' };

const products = JSON.parse(fs.readFileSync('data/products.json', 'utf8'));
const publicBase = `${url}/storage/v1/object/public/${bucket}/`;

async function moveImage(local) {
  if (!local.startsWith('/uploads/')) return local; // already remote
  const name = local.split('/').pop();
  const file = path.join('data/uploads', name);
  if (!fs.existsSync(file)) { console.warn('  missing file, skipped:', name); return local; }
  const res = await fetch(`${url}/storage/v1/object/${bucket}/${name}`, {
    method: 'POST', headers: { ...headers, 'Content-Type': MIME[name.split('.').pop()], 'x-upsert': 'true' }, body: fs.readFileSync(file)
  });
  if (!res.ok) throw new Error(`upload ${name}: ${res.status} ${await res.text()}`);
  return publicBase + name;
}

for (const p of products) {
  for (const c of p.colors) c.images = await Promise.all(c.images.map(moveImage));
  if (p.cover) p.cover = await moveImage(p.cover);
  const res = await fetch(`${url}/rest/v1/products`, {
    method: 'POST', headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ id: p.id, data: p, created_at: p.createdAt })
  });
  if (!res.ok) throw new Error(`insert ${p.name}: ${res.status} ${await res.text()}`);
  console.log('migrated:', p.name);
}
console.log(`Done: ${products.length} products.`);

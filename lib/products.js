import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { SEED } from './seed';
import { HIDDEN_CATEGORIES } from './constants';
import { supabase, isReadOnlyError, READ_ONLY_MSG } from './supabase';

// Products are stored in Supabase when configured (table "products": id, data jsonb, created_at),
// otherwise in data/products.json (local development / a server with a persistent disk).
export const DATA_DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'products.json');

// ---------- local file backend ----------
// Serialise read-modify-write cycles so concurrent admin requests can't clobber each other.
let queue = Promise.resolve();
const locked = fn => {
  const run = queue.then(fn);
  queue = run.catch(() => {});
  return run;
};
async function readAll() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    await writeAll(SEED).catch(() => {}); // a read-only disk just serves the starter products
    return structuredClone(SEED);
  }
}
async function writeAll(list) {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = FILE + '.' + process.pid + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(list, null, 2));
    await fs.rename(tmp, FILE);
  } catch (e) {
    throw isReadOnlyError(e) ? new Error(READ_ONLY_MSG) : e;
  }
}

// ---------- Supabase backend ----------
async function rest(sb, query, { method = 'GET', body, prefer } = {}) {
  const res = await fetch(`${sb.url}/rest/v1/products${query}`, {
    method, cache: 'no-store', body: body && JSON.stringify(body),
    headers: { ...sb.headers, 'Content-Type': 'application/json', ...(prefer && { Prefer: prefer }) }
  });
  if (!res.ok) throw new Error(`Database error (${res.status}): ${await res.text()}`);
  return method === 'GET' ? res.json() : null;
}
const byId = id => `?id=eq.${encodeURIComponent(id)}`;

// ---------- public API ----------
// A product is shown in the store when it's switched on and its category isn't hidden.
export const visibleInStore = p => p.active && !HIDDEN_CATEGORIES.includes(p.category);

async function all() {
  const sb = supabase();
  return sb ? (await rest(sb, '?select=data&order=created_at.desc')).map(r => r.data) : readAll();
}
export async function listProducts({ includeHidden = false } = {}) {
  const list = await all();
  return includeHidden ? list : list.filter(visibleInStore);
}
export async function getProduct(id) {
  const sb = supabase();
  if (sb) return (await rest(sb, `${byId(id)}&select=data`))[0]?.data || null;
  return (await readAll()).find(p => p.id === id) || null;
}
export async function createProduct(data) {
  const product = { ...data, id: crypto.randomBytes(4).toString('hex'), createdAt: new Date().toISOString() };
  const sb = supabase();
  if (sb) {
    await rest(sb, '', { method: 'POST', body: { id: product.id, data: product, created_at: product.createdAt }, prefer: 'return=minimal' });
    return product;
  }
  return locked(async () => { await writeAll([product, ...(await readAll())]); return product; });
}
export async function updateProduct(id, data) {
  const sb = supabase();
  if (sb) {
    const current = await getProduct(id);
    if (!current) return null;
    const next = { ...current, ...data, id, createdAt: current.createdAt };
    await rest(sb, byId(id), { method: 'PATCH', body: { data: next }, prefer: 'return=minimal' });
    return next;
  }
  return locked(async () => {
    const list = await readAll();
    const i = list.findIndex(p => p.id === id);
    if (i < 0) return null;
    list[i] = { ...list[i], ...data, id, createdAt: list[i].createdAt };
    await writeAll(list);
    return list[i];
  });
}
export async function deleteProduct(id) {
  const sb = supabase();
  if (sb) {
    const found = await getProduct(id);
    if (found) await rest(sb, byId(id), { method: 'DELETE', prefer: 'return=minimal' });
    return found;
  }
  return locked(async () => {
    const list = await readAll();
    const found = list.find(p => p.id === id);
    if (!found) return null;
    await writeAll(list.filter(p => p.id !== id));
    return found;
  });
}

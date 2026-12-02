import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { SEED } from './seed';
import { HIDDEN_CATEGORIES } from './constants';

export const DATA_DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'products.json');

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
    await writeAll(SEED);
    return structuredClone(SEED);
  }
}
async function writeAll(list) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = FILE + '.' + process.pid + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(list, null, 2));
  await fs.rename(tmp, FILE);
}

// A product is shown in the store when it's switched on and its category isn't hidden.
export const visibleInStore = p => p.active && !HIDDEN_CATEGORIES.includes(p.category);

export async function listProducts({ includeHidden = false } = {}) {
  const all = await readAll();
  return includeHidden ? all : all.filter(visibleInStore);
}
export async function getProduct(id) {
  return (await readAll()).find(p => p.id === id) || null;
}
export const createProduct = data => locked(async () => {
  const all = await readAll();
  const product = { ...data, id: crypto.randomBytes(4).toString('hex'), createdAt: new Date().toISOString() };
  await writeAll([product, ...all]);
  return product;
});
export const updateProduct = (id, data) => locked(async () => {
  const all = await readAll();
  const i = all.findIndex(p => p.id === id);
  if (i < 0) return null;
  all[i] = { ...all[i], ...data, id, createdAt: all[i].createdAt };
  await writeAll(all);
  return all[i];
});
export const deleteProduct = id => locked(async () => {
  const all = await readAll();
  const found = all.find(p => p.id === id);
  if (!found) return null;
  await writeAll(all.filter(p => p.id !== id));
  return found;
});

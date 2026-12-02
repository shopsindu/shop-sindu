import { COLORS, SIZES, GENDERS, CATEGORIES, TAGS } from './constants';
import { saveImage, deleteImages } from './uploads';
import { MAX_IMAGES } from './constants';

// Validates the admin product form (multipart FormData). Images are sent per colour:
//   colors=<name> (repeated, in display order), images:<name>=<file> (new uploads), and
//   order:<name>=<token> (repeated, display order) where a token is an existing image URL or
//   "new:<i>" meaning the i-th uploaded file for that colour.
export function parseProductForm(fd) {
  const errors = {};
  const name = String(fd.get('name') || '').trim();
  if (!name) errors.name = 'Name is required.';
  else if (name.length > 120) errors.name = 'Name is too long (max 120).';

  const price = Math.round(Number(fd.get('price')) * 100) / 100;
  if (!Number.isFinite(price) || price < 0 || price > 10000000) errors.price = 'Enter a valid price.';

  const gender = String(fd.get('gender') || '');
  if (!GENDERS.includes(gender)) errors.gender = 'Choose a gender.';

  const category = String(fd.get('category') || '');
  if (!CATEGORIES.includes(category)) errors.category = 'Choose a category.';

  const description = String(fd.get('description') || '').trim();
  if (description.length > 2000) errors.description = 'Description is too long (max 2000).';

  const tag = String(fd.get('tag') || '');
  if (!TAGS.includes(tag)) errors.tag = 'Invalid tag.';

  const sizes = SIZES.filter(s => fd.getAll('sizes').includes(s));
  const names = [...new Set(fd.getAll('colors').map(String))].filter(c => c in COLORS);
  if (!names.length) errors.colors = 'Pick at least one colour.';

  const colors = names.map(c => ({
    name: c,
    order: fd.getAll(`order:${c}`).map(String),
    files: fd.getAll(`images:${c}`).filter(f => typeof f === 'object' && f.size > 0)
  }));

  const cover = String(fd.get('cover') || '');

  return { errors, cover, data: { name, price, gender, category, description, tag, sizes, active: fd.get('active') === 'on' }, colors };
}

// Builds each colour's ordered image list from existing URLs + new uploads. `existing` is the
// product's current colours (so only URLs it already owns can be kept). Cleans up after itself
// if an upload is rejected.
export async function buildColors(parsed, existing = [], requireImages = true) {
  const old = Object.fromEntries(existing.map(c => [c.name, c.images]));
  const plan = parsed.map(c => {
    const tokens = [...new Set(c.order)].filter(t => t.startsWith('new:') ? c.files[Number(t.slice(4))] : (old[c.name] || []).includes(t));
    c.files.forEach((_, i) => { if (!tokens.includes(`new:${i}`)) tokens.push(`new:${i}`); }); // never drop an upload
    return { name: c.name, files: c.files, tokens };
  });
  for (const c of plan) {
    if (requireImages && c.tokens.length === 0) return { error: `Add at least one image for ${c.name}.` };
    if (c.tokens.length > MAX_IMAGES) return { error: `${c.name}: max ${MAX_IMAGES} images.` };
  }
  const saved = [];
  try {
    const colors = [];
    const fresh = {}; // 'Colour:index' -> url, so the form can point at a not-yet-saved cover image
    for (const c of plan) {
      const images = [];
      for (const t of c.tokens) {
        if (t.startsWith('new:')) {
          const i = Number(t.slice(4));
          const url = await saveImage(c.files[i]);
          saved.push(url); fresh[`${c.name}:${i}`] = url; images.push(url);
        } else images.push(t);
      }
      colors.push({ name: c.name, images });
    }
    return { colors, fresh };
  } catch (e) {
    await deleteImages(saved);
    return { error: e.message };
  }
}

// The cover is the image shown on the shop card. The form sends either an existing image URL
// or "new:<Colour>:<index>" for a file uploaded in the same request. Falls back to the first image.
export function resolveCover(raw, built) {
  const all = built.colors.flatMap(c => c.images);
  const url = raw.startsWith('new:') ? built.fresh[raw.slice(4)] : raw;
  return all.includes(url) ? url : all[0] || null;
}

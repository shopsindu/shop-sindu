import { COLORS, SIZES, GENDERS, CATEGORIES, TAGS, MAX_IMAGES } from './constants';
import { isOurImage } from './uploads';

// Validates the JSON body sent by the admin form. Images are uploaded beforehand
// (POST /api/admin/upload) so each colour just lists the image URLs it uses, in display order.
export function parseProduct(b = {}) {
  const errors = {};
  const str = v => (typeof v === 'string' ? v.trim() : '');

  const name = str(b.name);
  if (!name) errors.name = 'Name is required.';
  else if (name.length > 120) errors.name = 'Name is too long (max 120).';

  const price = Math.round(Number(b.price) * 100) / 100;
  if (!Number.isFinite(price) || price < 0 || price > 10000000) errors.price = 'Enter a valid price.';

  const gender = str(b.gender);
  if (!GENDERS.includes(gender)) errors.gender = 'Choose a gender.';

  const category = str(b.category);
  if (!CATEGORIES.includes(category)) errors.category = 'Choose a category.';

  const description = str(b.description);
  if (description.length > 2000) errors.description = 'Description is too long (max 2000).';

  const tag = str(b.tag);
  if (!TAGS.includes(tag)) errors.tag = 'Invalid tag.';

  const sizes = SIZES.filter(s => Array.isArray(b.sizes) && b.sizes.includes(s));

  const seen = new Set();
  const colors = (Array.isArray(b.colors) ? b.colors : [])
    .filter(c => c && c.name in COLORS && !seen.has(c.name) && seen.add(c.name))
    .map(c => ({ name: c.name, images: [...new Set(Array.isArray(c.images) ? c.images.filter(isOurImage) : [])] }));
  if (!colors.length) errors.colors = 'Pick at least one colour.';
  const tooMany = colors.find(c => c.images.length > MAX_IMAGES);
  if (tooMany) errors.images = `${tooMany.name}: max ${MAX_IMAGES} images.`;

  return { errors, colors, cover: str(b.cover), data: { name, price, gender, category, description, tag, sizes, active: b.active === true } };
}

// The cover is the image shown on the shop card; falls back to the first image.
export function resolveCover(raw, colors) {
  const all = colors.flatMap(c => c.images);
  return all.includes(raw) ? raw : all[0] || null;
}

export const missingImages = colors => colors.find(c => c.images.length === 0);

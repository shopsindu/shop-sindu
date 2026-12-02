import { isAdmin } from '@/lib/auth';
import { getProduct, updateProduct, deleteProduct } from '@/lib/products';
import { parseProduct, resolveCover, missingImages } from '@/lib/productForm';
import { deleteImages } from '@/lib/uploads';

const unauthorized = () => Response.json({ error: 'Unauthorized' }, { status: 401 });
const allImages = p => p.colors.flatMap(c => c.images);
const fail = e => Response.json({ errors: { form: e.message }, error: e.message }, { status: 500 });

export async function PUT(req, { params }) {
  if (!(await isAdmin())) return unauthorized();
  try {
    const { id } = await params;
    const existing = await getProduct(id);
    if (!existing) return Response.json({ error: 'Not found' }, { status: 404 });

    const { data, colors, cover, errors } = parseProduct(await req.json().catch(() => ({})));
    // Starter products have no photos and fall back to an illustration, so they may stay image-less.
    const bare = !existing.type && missingImages(colors);
    if (bare) errors.images = `Add at least one image for ${bare.name}.`;
    if (Object.keys(errors).length) return Response.json({ errors }, { status: 400 });

    const product = await updateProduct(id, { ...data, colors, cover: resolveCover(cover, colors) });
    const still = new Set(allImages(product));
    await deleteImages(allImages(existing).filter(u => !still.has(u)));
    return Response.json({ product });
  } catch (e) { return fail(e); }
}

export async function DELETE(_req, { params }) {
  if (!(await isAdmin())) return unauthorized();
  try {
    const { id } = await params;
    const removed = await deleteProduct(id);
    if (!removed) return Response.json({ error: 'Not found' }, { status: 404 });
    await deleteImages(allImages(removed));
    return Response.json({ ok: true });
  } catch (e) { return fail(e); }
}

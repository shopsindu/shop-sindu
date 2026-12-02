import { isAdmin } from '@/lib/auth';
import { getProduct, updateProduct, deleteProduct } from '@/lib/products';
import { parseProductForm, buildColors, resolveCover } from '@/lib/productForm';
import { deleteImages } from '@/lib/uploads';

const unauthorized = () => Response.json({ error: 'Unauthorized' }, { status: 401 });
const allImages = p => p.colors.flatMap(c => c.images);

export async function PUT(req, { params }) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await params;
  const existing = await getProduct(id);
  if (!existing) return Response.json({ error: 'Not found' }, { status: 404 });

  const { data, colors, cover, errors } = parseProductForm(await req.formData());
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 400 });

  // Starter products have no photos and fall back to an illustration, so they may stay image-less.
  const built = await buildColors(colors, existing.colors, !existing.type);
  if (built.error) return Response.json({ errors: { images: built.error } }, { status: 400 });

  const product = await updateProduct(id, { ...data, colors: built.colors, cover: resolveCover(cover, built) });
  const still = new Set(allImages(product));
  await deleteImages(allImages(existing).filter(u => !still.has(u)));
  return Response.json({ product });
}

export async function DELETE(_req, { params }) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await params;
  const removed = await deleteProduct(id);
  if (!removed) return Response.json({ error: 'Not found' }, { status: 404 });
  await deleteImages(allImages(removed));
  return Response.json({ ok: true });
}

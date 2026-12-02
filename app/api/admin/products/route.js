import { isAdmin } from '@/lib/auth';
import { createProduct } from '@/lib/products';
import { parseProductForm, buildColors, resolveCover } from '@/lib/productForm';

export async function POST(req) {
  if (!(await isAdmin())) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, colors, cover, errors } = parseProductForm(await req.formData());
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 400 });

  const built = await buildColors(colors);
  if (built.error) return Response.json({ errors: { images: built.error } }, { status: 400 });

  const product = await createProduct({ ...data, colors: built.colors, cover: resolveCover(cover, built) });
  return Response.json({ product }, { status: 201 });
}

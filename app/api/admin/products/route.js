import { isAdmin } from '@/lib/auth';
import { createProduct } from '@/lib/products';
import { parseProduct, resolveCover, missingImages } from '@/lib/productForm';

export async function POST(req) {
  if (!(await isAdmin())) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { data, colors, cover, errors } = parseProduct(await req.json().catch(() => ({})));
    const bare = missingImages(colors);
    if (bare) errors.images = `Add at least one image for ${bare.name}.`;
    if (Object.keys(errors).length) return Response.json({ errors }, { status: 400 });

    const product = await createProduct({ ...data, colors, cover: resolveCover(cover, colors) });
    return Response.json({ product }, { status: 201 });
  } catch (e) {
    return Response.json({ errors: { form: e.message } }, { status: 500 });
  }
}

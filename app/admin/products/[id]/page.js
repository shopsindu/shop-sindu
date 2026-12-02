import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { getProduct } from '@/lib/products';
import ProductForm from '@/components/admin/ProductForm';

export const dynamic = 'force-dynamic';

export default async function EditProduct({ params }) {
  await requireAdmin();
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  return (<><div className="admin-head"><h1>Edit product</h1></div><ProductForm product={product} /></>);
}

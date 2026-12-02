import { notFound } from 'next/navigation';
import Link from 'next/link';
import ProductView from '@/components/ProductView';
import { getProduct, visibleInStore } from '@/lib/products';

export const dynamic = 'force-dynamic';

async function load(params) {
  const { id } = await params;
  const p = await getProduct(id);
  return p && visibleInStore(p) ? p : null;
}

export async function generateMetadata({ params }) {
  const p = await load(params);
  return p ? { title: p.name, description: p.description } : {};
}

export default async function ProductPage({ params }) {
  const p = await load(params);
  if (!p) notFound();
  return (
    <div className="page">
      <Link href="/#shop" className="back muted">← Back to shop</Link>
      <ProductView product={p} />
    </div>
  );
}

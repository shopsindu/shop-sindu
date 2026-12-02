import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { listProducts, visibleInStore } from '@/lib/products';
import ProductImage from '@/components/ProductImage';
import DeleteButton from '@/components/admin/DeleteButton';
import { money } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  await requireAdmin();
  const products = await listProducts({ includeHidden: true });
  const live = products.filter(visibleInStore).length;

  return (
    <>
      <div className="admin-head">
        <h1>Products</h1>
        <Link className="btn" href="/admin/products/new">+ Add product</Link>
      </div>
      <div className="stats">
        <div><strong>{products.length}</strong><span>Total</span></div>
        <div><strong>{live}</strong><span>Visible in store</span></div>
        <div><strong>{products.length - live}</strong><span>Hidden</span></div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th></th><th>Name</th><th>Gender</th><th>Category</th><th>Price</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td><div className="thumb"><ProductImage product={p} /></div></td>
                <td className="name-cell">{p.name}{p.tag && <small className="muted"> · {p.tag}</small>}</td>
                <td data-label="Gender">{p.gender}</td>
                <td data-label="Category">{p.category || '—'}</td>
                <td data-label="Price">{money(p.price)}</td>
                <td data-label="Status"><span className={`pill ${visibleInStore(p) ? 'on' : ''}`}>{visibleInStore(p) ? 'Visible' : 'Hidden'}</span></td>
                <td className="actions-cell"><div className="row-actions"><Link href={`/admin/products/${p.id}`}>Edit</Link><DeleteButton id={p.id} name={p.name} /></div></td>
              </tr>
            ))}
            {!products.length && <tr><td colSpan="7" className="empty">No products yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

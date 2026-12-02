import { requireAdmin } from '@/lib/auth';
import ProductForm from '@/components/admin/ProductForm';

export default async function NewProduct() {
  await requireAdmin();
  return (<><div className="admin-head"><h1>New product</h1></div><ProductForm /></>);
}

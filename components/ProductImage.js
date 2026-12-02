import Garment from './Garment';
import { COLORS } from '@/lib/constants';

export const colorImages = (product, name) => product.colors.find(c => c.name === name)?.images || [];

// Photo of the chosen colour (defaults to the first colour); falls back to a tinted illustration.
export default function ProductImage({ product, color, src, eager = false }) {
  const name = color || product.colors[0].name;
  // With no colour chosen (shop cards, admin list) show the admin-selected cover image.
  const url = src ?? (color ? colorImages(product, name)[0] : product.cover || colorImages(product, name)[0]);
  if (url) return <img src={url} alt={`${product.name} — ${name}`} loading={eager ? 'eager' : 'lazy'} className="photo" />;
  return <Garment type={product.type} color={COLORS[name]} />;
}

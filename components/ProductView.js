'use client';
import { useState } from 'react';
import ProductImage, { colorImages } from './ProductImage';
import { useCart } from './CartProvider';
import { COLORS, money } from '@/lib/constants';

export default function ProductView({ product: p }) {
  const { add } = useCart();
  const [color, setColor] = useState(p.colors[0].name); // colour order is set by the admin
  const [size, setSize] = useState(p.sizes.includes('M') ? 'M' : p.sizes[0] || '');
  const [img, setImg] = useState(0);
  const images = colorImages(p, color);
  const pick = c => { setColor(c); setImg(0); };

  return (
    <div className="pdp">
      <div className="pdp-gallery">
        <div className="pdp-main">
          <ProductImage product={p} src={images[img]} color={color} eager />
        </div>
        {images.length > 1 && (
          <div className="thumbs">
            {images.map((u, i) => (
              <button key={u} className={i === img ? 'sel' : ''} onClick={() => setImg(i)} aria-label={`Image ${i + 1}`}>
                <img src={u} alt="" className="photo" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="pdp-info">
        <p className="muted">{[p.category, p.gender !== 'None' && p.gender, p.tag].filter(Boolean).join(' · ')}</p>
        <h1>{p.name}</h1>
        <strong className="price">{money(p.price)}</strong>
        {p.description && <p className="muted desc">{p.description}</p>}
        <div>
          <div className="label">Colour — {color}</div>
          <div className="opts">
            {p.colors.map(c => (
              <button key={c.name} className={`swatch ${c.name === color ? 'sel' : ''}`} title={c.name} aria-label={c.name}
                onClick={() => pick(c.name)} style={{ background: COLORS[c.name] }} />
            ))}
          </div>
        </div>
        {p.sizes.length > 0 && (
          <div>
            <div className="label">Size</div>
            <div className="opts">
              {p.sizes.map(s => <button key={s} className={`size ${s === size ? 'sel' : ''}`} onClick={() => setSize(s)}>{s}</button>)}
            </div>
          </div>
        )}
        <button className="btn full" onClick={() => add(p, color, p.sizes.length ? size : 'One size')}>Add to bag — {money(p.price)}</button>
      </div>
    </div>
  );
}

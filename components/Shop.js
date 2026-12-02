'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import ProductImage from './ProductImage';
import { COLORS, CATEGORIES, money } from '@/lib/constants';

const GENDER_CHIPS = ['All', 'Women', 'Men'];
// Unisex and "None" products are for everyone, so they show under Women and Men too.
const matchesGender = (p, g) => g === 'All' || p.gender === g || p.gender === 'Unisex' || p.gender === 'None';

export default function Shop({ products, initialGender = 'All' }) {
  const [gender, setGender] = useState(GENDER_CHIPS.includes(initialGender) ? initialGender : 'All');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('featured');
  const [q, setQ] = useState('');

  // Only offer categories that have products (in the order they're defined).
  const categories = useMemo(() => CATEGORIES.filter(c => products.some(p => p.category === c)), [products]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const out = products.filter(p => matchesGender(p, gender) && (category === 'All' || p.category === category) &&
      [p.name, p.category, p.gender === 'None' ? '' : p.gender, p.description].join(' ').toLowerCase().includes(term));
    if (sort === 'low') out.sort((a, b) => a.price - b.price);
    if (sort === 'high') out.sort((a, b) => b.price - a.price);
    if (sort === 'new') out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return out;
  }, [products, gender, category, sort, q]);

  return (
    <section className="shop" id="shop">
      <div className="shop-head">
        <h2>Shop</h2>
        <div className="controls">
          <div className="chips">
            {GENDER_CHIPS.map(c => <button key={c} className={`chip ${c === gender ? 'active' : ''}`} onClick={() => setGender(c)}>{c}</button>)}
          </div>
          <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter by category">
            <option value="All">All categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort products">
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
            <option value="new">Newest</option>
          </select>
        </div>
      </div>
      <input className="search" type="search" placeholder="Search products…" aria-label="Search products" value={q} onChange={e => setQ(e.target.value)} />
      <div className="grid">
        {list.map(p => (
          <Link href={`/product/${p.id}`} className="card" key={p.id}>
            <div className="card-img">
              {p.tag && <span className="tag">{p.tag}</span>}
              <ProductImage product={p} />
            </div>
            <div className="card-info">
              <div>
                {p.name}{p.category && <small>{p.category}</small>}
                <div className="dots">{p.colors.map(c => <span key={c.name} className="dot" title={c.name} style={{ background: COLORS[c.name] }} />)}</div>
              </div>
              <span>{money(p.price)}</span>
            </div>
          </Link>
        ))}
      </div>
      {list.length === 0 && <p className="empty">No products match your filters.</p>}
    </section>
  );
}

import Link from 'next/link';
import Shop from '@/components/Shop';
import ProductImage from '@/components/ProductImage';
import { money } from '@/lib/constants';
import { listProducts } from '@/lib/products';

export const dynamic = 'force-dynamic'; // products come from the admin-managed data file

export default async function Home({ searchParams }) {
  const { gender } = await searchParams;
  const products = await listProducts();
  const featured = products.find(p => p.cover || p.colors.some(c => c.images.length)) || products[0];

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">Autumn / Winter 26</p>
          <h1>Clothing, <em>quietly</em> made better.</h1>
          <p className="lede">Clean cuts, honest fabrics and colours that go with everything you already own.</p>
          <div className="hero-cta">
            <Link className="btn" href="/#shop">Shop the collection</Link>
            <Link className="btn ghost" href="/#story">Our story</Link>
          </div>
        </div>
        {featured && (
          <Link href={`/product/${featured.id}`} className="hero-art" aria-label={`View ${featured.name}`}>
            <ProductImage product={featured} eager />
            <span className="hero-caption">{featured.name} · {money(featured.price)} →</span>
          </Link>
        )}
      </section>

      <section className="perks">
        <div><strong>Organic cotton</strong><span>GOTS-certified fabrics</span></div>
        <div><strong>Free returns</strong><span>Within 30 days</span></div>
        <div><strong>Fair made</strong><span>Audited partner factories</span></div>
        <div><strong>Ships in 24h</strong><span>Carbon-neutral delivery</span></div>
      </section>

      <Shop key={gender || 'All'} products={products} initialGender={gender} />

      <section className="story" id="story">
        <h2>Made to be worn for years, not seasons.</h2>
        <p>We design a small number of pieces each season, produce them in limited runs and repair what we can. Fewer things, better made — that's the whole idea.</p>
      </section>
    </>
  );
}

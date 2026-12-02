'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useCart } from './CartProvider';

const NAV = [['Shop', '/#shop'], ['Women', '/?gender=Women#shop'], ['Men', '/?gender=Men#shop'], ['Story', '/#story']];

export default function Header() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  return (
    <header className="header">
      <Link href="/" className="logo">OUTLINE</Link>
      {menu && <div className="nav-overlay" onClick={() => setMenu(false)} />}
      <nav className={`nav ${menu ? 'open' : ''}`} onClick={() => setMenu(false)}>
        {NAV.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
      </nav>
      <div className="header-actions">
        <button className="icon-btn" onClick={() => setMenu(m => !m)} aria-label="Menu">☰</button>
        <button className="cart-btn" onClick={() => setOpen(true)} aria-label="Open cart">Bag <span>{count}</span></button>
      </div>
    </header>
  );
}

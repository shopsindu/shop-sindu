'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
import { colorImages } from './ProductImage';
const KEY = 'outline-cart-v3';

export default function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s)) setItems(s); } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items, ready]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!open) return;
    const onKey = e => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const add = (p, color, size) => {
    const key = `${p.id}|${color}|${size}`;
    setItems(list => list.some(i => i.key === key)
      ? list.map(i => i.key === key ? { ...i, qty: i.qty + 1 } : i)
      : [...list, { key, id: p.id, name: p.name, price: p.price, image: colorImages(p, color)[0] || null, type: p.type || null, color, size, qty: 1 }]);
    setOpen(true);
  };
  const change = (key, d) => setItems(list => list.map(i => i.key === key ? { ...i, qty: i.qty + d } : i).filter(i => i.qty > 0));
  const remove = key => setItems(list => list.filter(i => i.key !== key));

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <Ctx.Provider value={{ items, count, subtotal, add, change, remove, open, setOpen, toast, setToast }}>
      {children}
    </Ctx.Provider>
  );
}

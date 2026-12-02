'use client';
import Garment from './Garment';
import { useCart } from './CartProvider';
import { COLORS, FREE_SHIP, money } from '@/lib/constants';

export default function CartDrawer() {
  const { items, subtotal, change, remove, open, setOpen, toast, setToast } = useCart();
  return (
    <>
      {open && <div className="overlay" onClick={() => setOpen(false)} />}
      <aside className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open} inert={!open}>
        <div className="drawer-head">
          <h3>Your bag</h3>
          <button className="icon-btn show" onClick={() => setOpen(false)} aria-label="Close">✕</button>
        </div>
        <div className="drawer-body">
          {items.length === 0 && <p className="cart-empty">Your bag is empty.</p>}
          {items.map(i => (
            <div className="item" key={i.key}>
              <div className="item-img">
                {i.image ? <img src={i.image} alt={i.name} className="photo" /> : <Garment type={i.type} color={COLORS[i.color]} />}
              </div>
              <div>
                <div>{i.name}</div>
                <small>{i.color} · {i.size}</small>
                <div className="qty">
                  <button onClick={() => change(i.key, -1)} aria-label="Decrease">−</button>
                  <span>{i.qty}</span>
                  <button onClick={() => change(i.key, 1)} aria-label="Increase">+</button>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                {money(i.price * i.qty)}
                <button className="rm" onClick={() => remove(i.key)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
        <div className="drawer-foot">
          <div className="ship-bar"><div style={{ width: Math.min(100, subtotal / FREE_SHIP * 100) + '%' }} /></div>
          <p className="muted">
            {!subtotal ? '' : subtotal >= FREE_SHIP ? 'You’ve unlocked free shipping' : `Add ${money(FREE_SHIP - subtotal)} more for free shipping`}
          </p>
          <div className="row total"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <button className="btn full" disabled={!items.length}
            onClick={() => { setOpen(false); setToast('Checkout isn’t connected to a payment provider yet.'); }}>
            Checkout
          </button>
        </div>
      </aside>
      <div className={`toast ${toast ? 'show' : ''}`} role="status">{toast}</div>
    </>
  );
}

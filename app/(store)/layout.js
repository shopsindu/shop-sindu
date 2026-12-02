import CartProvider from '@/components/CartProvider';
import CartDrawer from '@/components/CartDrawer';
import Header from '@/components/Header';
import { FREE_SHIP, money } from '@/lib/constants';

export default function StoreLayout({ children }) {
  return (
    <CartProvider>
      <div className="announce">Free shipping over {money(FREE_SHIP)} · 30-day returns</div>
      <Header />
      <main>{children}</main>
      <footer className="footer">
        <span>© 2026 OUTLINE</span>
        <span className="muted">Shipping · Returns · Size guide · Contact</span>
      </footer>
      <CartDrawer />
    </CartProvider>
  );
}

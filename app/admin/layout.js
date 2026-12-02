import Link from 'next/link';
import { isAdmin } from '@/lib/auth';
import LogoutButton from '@/components/admin/LogoutButton';

export const metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default async function AdminLayout({ children }) {
  const authed = await isAdmin();
  return (
    <div className="admin">
      <header className="admin-bar">
        <Link href="/admin" className="logo">OUTLINE <span className="muted">admin</span></Link>
        {authed && (
          <div className="admin-links">
            <Link href="/" target="_blank">View store ↗</Link>
            <LogoutButton />
          </div>
        )}
      </header>
      <div className="admin-body">{children}</div>
    </div>
  );
}

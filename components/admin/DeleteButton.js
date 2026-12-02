'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function DeleteButton({ id, name }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button className="link-btn danger" disabled={busy} onClick={async () => {
      if (!confirm(`Delete "${name}"? This also deletes its images and can't be undone.`)) return;
      setBusy(true);
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      if (!res.ok) { alert('Could not delete the product.'); setBusy(false); return; }
      router.refresh();
    }}>Delete</button>
  );
}

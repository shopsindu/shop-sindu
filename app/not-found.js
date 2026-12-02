import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="story">
      <h2>Page not found</h2>
      <p>We couldn’t find what you were looking for.</p>
      <p><Link className="btn" href="/">Back to the shop</Link></p>
    </div>
  );
}

import { readImage, MIME } from '@/lib/uploads';

export async function GET(_req, { params }) {
  const { file } = await params;
  const buf = await readImage(file);
  if (!buf) return new Response('Not found', { status: 404 });
  return new Response(buf, {
    headers: {
      'Content-Type': MIME[file.split('.').pop()],
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

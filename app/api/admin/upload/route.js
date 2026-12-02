import { isAdmin } from '@/lib/auth';
import { saveImage } from '@/lib/uploads';

// Uploads ONE image per request (keeps each request small enough for serverless hosts).
export async function POST(req) {
  if (!(await isAdmin())) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const file = (await req.formData().catch(() => null))?.get('file');
  if (!file || typeof file !== 'object' || !file.size) return Response.json({ error: 'No file received.' }, { status: 400 });
  try {
    return Response.json({ url: await saveImage(file) });
  } catch (e) {
    return Response.json({ error: e.message }, { status: e.status || 500 });
  }
}

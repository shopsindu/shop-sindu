import { authConfigured, checkPassword, createSession } from '@/lib/auth';

// Basic in-memory brute-force protection: 5 failed attempts per IP per 15 minutes.
const attempts = new Map();
const WINDOW = 15 * 60 * 1000;

export async function POST(req) {
  if (!authConfigured()) {
    return Response.json({ error: 'Admin is not configured. Set the ADMIN_PASSWORD and SESSION_SECRET environment variables (in .env.local locally, or in the Environment settings of your hosting dashboard) and restart.' }, { status: 500 });
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const now = Date.now();
  const rec = attempts.get(ip);
  if (rec && rec.reset > now && rec.count >= 5) {
    return Response.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
  }
  const { password } = await req.json().catch(() => ({}));
  if (!checkPassword(password)) {
    attempts.set(ip, rec && rec.reset > now ? { ...rec, count: rec.count + 1 } : { count: 1, reset: now + WINDOW });
    return Response.json({ error: 'Incorrect password.' }, { status: 401 });
  }
  attempts.delete(ip);
  await createSession();
  return Response.json({ ok: true });
}

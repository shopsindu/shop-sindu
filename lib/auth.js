import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const COOKIE = 'admin_session';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export const authConfigured = () => Boolean(process.env.ADMIN_PASSWORD && process.env.SESSION_SECRET);
const hmac = v => crypto.createHmac('sha256', process.env.SESSION_SECRET).update(v).digest('hex');
const sha = v => crypto.createHash('sha256').update(String(v)).digest();

export const checkPassword = input =>
  authConfigured() && crypto.timingSafeEqual(sha(input ?? ''), sha(process.env.ADMIN_PASSWORD));

export async function createSession() {
  const exp = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${exp}.${hmac(exp)}`, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: MAX_AGE
  });
}
export async function destroySession() { (await cookies()).delete(COOKIE); }

export async function isAdmin() {
  if (!authConfigured()) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = Buffer.from(hmac(exp));
  const got = Buffer.from(sig);
  return good.length === got.length && crypto.timingSafeEqual(good, got);
}
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login');
}

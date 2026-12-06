import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { serverEnv } from './env.server';

export const ADMIN_COOKIE = 'ciragan_admin_session';
const MAX_AGE = 60 * 60 * 12;

function sign(value: string) {
  return createHmac('sha256', serverEnv().ADMIN_SESSION_SECRET).update(value).digest('base64url');
}

export function createAdminSession() {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE;
  const value = String(expires);
  return { value: `${value}.${sign(value)}`, maxAge: MAX_AGE };
}

export function verifyAdminSession(token?: string) {
  if (!token) return false;
  const [expires, signature] = token.split('.');
  if (!expires || !signature || Number(expires) <= Math.floor(Date.now() / 1000)) return false;
  const expected = Buffer.from(sign(expires));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function verifyAdminPassword(password: string) {
  const expected = Buffer.from(serverEnv().ADMIN_PASSWORD);
  const actual = Buffer.from(password);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function isAdminAuthenticated() {
  return verifyAdminSession((await cookies()).get(ADMIN_COOKIE)?.value);
}

export async function requireAdminPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin/login');
}

export async function requireAdminApi() {
  return isAdminAuthenticated();
}

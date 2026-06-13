import type { APIRoute } from 'astro';
import { createSession, sessionCookie } from '../../../lib/auth';
import { getUserByUsername } from '../../../lib/db';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();
  const username = String(form.get('username') ?? '').trim().toLowerCase();
  const pin      = String(form.get('pin')      ?? '').trim();

  const db     = (locals as any).db as D1Database;
  const secret = (locals as any).secret as string;

  const user = await getUserByUsername(db, username);
  if (!user || user.pin !== pin || !user.is_active) {
    return redirect('/login?error=1');
  }

  const token  = await createSession(user.id, secret);
  const cookie = sessionCookie(token);

  return new Response(null, {
    status: 302,
    headers: { 'Set-Cookie': cookie, Location: '/' }
  });
};

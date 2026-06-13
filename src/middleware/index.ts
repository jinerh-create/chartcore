import { defineMiddleware } from 'astro:middleware';
import { verifySession, getToken } from '../lib/auth';
import { getUserById } from '../lib/db';

const PUBLIC = ['/login', '/api/auth/login'];

export const onRequest = defineMiddleware(async (ctx, next) => {
  const { request, locals, redirect } = ctx;
  const path = new URL(request.url).pathname;

  const env = (locals as any).runtime?.env;
  (locals as any).db   = env?.DB;
  (locals as any).secret = env?.SESSION_SECRET ?? 'dev-secret-32-chars-placeholder!';
  (locals as any).env  = env;

  if (PUBLIC.some(p => path.startsWith(p))) return next();

  const token = getToken(request);
  if (token) {
    const userId = await verifySession(token, (locals as any).secret);
    if (userId) {
      const user = await getUserById((locals as any).db, userId);
      if (user) {
        (locals as any).user = user;
        return next();
      }
    }
  }

  if (path.startsWith('/api/')) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401, headers: { 'Content-Type': 'application/json' }
    });
  }
  return redirect('/login');
});

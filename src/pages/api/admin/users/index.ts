import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, locals }) => {
  const caller = (locals as any).user;
  if (caller.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

  const db   = (locals as any).db as D1Database;
  const body = await request.json() as any;
  if (!body.name?.trim() || !body.username?.trim() || !body.pin?.trim()) {
    return Response.json({ error: 'name, username, pin required' }, { status: 400 });
  }

  const existing = await db.prepare('SELECT id FROM users WHERE username = ?').bind(body.username.trim().toLowerCase()).first<any>();
  if (existing) return Response.json({ error: 'Username already taken' }, { status: 409 });

  const id = `usr_${crypto.randomUUID().replace(/-/g,'').slice(0,16)}`;
  await db.prepare('INSERT INTO users (id,username,name,pin,role,avatar_color) VALUES (?,?,?,?,?,?)')
    .bind(id, body.username.trim().toLowerCase(), body.name.trim(), body.pin.trim(), body.role ?? 'user', body.avatar_color ?? '#00d4ff')
    .run();
  return Response.json({ ok: true, id }, { status: 201 });
};

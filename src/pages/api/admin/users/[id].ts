import type { APIRoute } from 'astro';

export const PATCH: APIRoute = async ({ params, request, locals }) => {
  const caller = (locals as any).user;
  if (caller.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

  const db   = (locals as any).db as D1Database;
  const body = await request.json() as any;
  const allowed = ['name','username','pin','role','avatar_color','is_active'];
  const fields: any = {};
  for (const k of allowed) if (body[k] !== undefined) fields[k] = body[k];
  if (!Object.keys(fields).length) return Response.json({ error: 'Nothing to update' }, { status: 400 });

  const sets = Object.keys(fields).map(k => `${k} = ?`).join(', ');
  const vals = Object.values(fields);
  await db.prepare(`UPDATE users SET ${sets} WHERE id = ?`).bind(...vals, params.id!).run();
  return Response.json({ ok: true });
};

export const DELETE: APIRoute = async ({ params, locals }) => {
  const caller = (locals as any).user;
  if (caller.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
  if (params.id === caller.id) return Response.json({ error: 'Cannot delete yourself' }, { status: 400 });
  const db = (locals as any).db as D1Database;
  await db.prepare('UPDATE users SET is_active = 0 WHERE id = ?').bind(params.id!).run();
  return Response.json({ ok: true });
};

import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = (locals as any).user;
  const db   = (locals as any).db as D1Database;
  const body = await request.json() as any;

  if (!body.name?.trim()) return Response.json({ error: 'name required' }, { status: 400 });

  const code = Math.random().toString(36).slice(2,8).toUpperCase();
  const tid  = `tm_${crypto.randomUUID().replace(/-/g,'').slice(0,16)}`;
  const mid  = `tmm_${crypto.randomUUID().replace(/-/g,'').slice(0,16)}`;

  await db.batch([
    db.prepare('INSERT INTO teams (id,name,invite_code,owner_id,description) VALUES (?,?,?,?,?)')
      .bind(tid, body.name.trim(), code, user.id, body.description ?? null),
    db.prepare("INSERT INTO team_members (id,team_id,user_id,role) VALUES (?,?,?,'admin')")
      .bind(mid, tid, user.id),
  ]);

  return Response.json({ ok: true, id: tid, invite_code: code }, { status: 201 });
};

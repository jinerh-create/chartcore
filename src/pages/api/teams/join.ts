import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = (locals as any).user;
  const db   = (locals as any).db as D1Database;
  const body = await request.json() as any;

  const team = await db.prepare('SELECT * FROM teams WHERE invite_code = ?')
    .bind(String(body.invite_code ?? '').trim().toUpperCase()).first<any>();
  if (!team) return Response.json({ error: 'Team not found' }, { status: 404 });

  const existing = await db.prepare('SELECT id FROM team_members WHERE team_id = ? AND user_id = ?')
    .bind(team.id, user.id).first<any>();
  if (existing) return Response.json({ error: 'Already a member' }, { status: 409 });

  const mid = `tmm_${crypto.randomUUID().replace(/-/g,'').slice(0,16)}`;
  await db.prepare("INSERT INTO team_members (id,team_id,user_id,role) VALUES (?,?,?,'member')")
    .bind(mid, team.id, user.id).run();

  return Response.json({ ok: true, team_id: team.id });
};

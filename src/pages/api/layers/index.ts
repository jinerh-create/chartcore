import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = (locals as any).user;
  const db   = (locals as any).db as D1Database;
  const body = await request.json() as any;

  if (!body.name?.trim() || !body.geojson) {
    return Response.json({ error: 'name and geojson required' }, { status: 400 });
  }

  const id = `lyr_${crypto.randomUUID().replace(/-/g,'').slice(0,16)}`;
  await db.prepare(`
    INSERT INTO layers (id,user_id,team_id,name,description,geojson,color,opacity,layer_type,is_public)
    VALUES (?,?,?,?,?,?,?,?,?,?)
  `).bind(
    id, user.id, body.team_id ?? null, body.name.trim(),
    body.description ?? null, body.geojson,
    body.color ?? '#00d4ff', body.opacity ?? 0.6,
    body.layer_type ?? 'polygon', body.is_public ? 1 : 0
  ).run();

  return Response.json({ ok: true, id }, { status: 201 });
};

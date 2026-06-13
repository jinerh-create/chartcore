import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = (locals as any).user;
  const db   = (locals as any).db as D1Database;
  const body = await request.json() as any;

  if (!body.name?.trim() || !Array.isArray(body.points)) {
    return Response.json({ error: 'name and points required' }, { status: 400 });
  }

  function toRad(d: number) { return d * Math.PI / 180; }
  function nm(a: {lat:number;lng:number}, b: {lat:number;lng:number}) {
    const R = 3440.065;
    const dLat = toRad(b.lat-a.lat), dLon = toRad(b.lng-a.lng);
    const x = Math.sin(dLat/2)**2 + Math.cos(toRad(a.lat))*Math.cos(toRad(b.lat))*Math.sin(dLon/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1-x));
  }
  let total = 0;
  for (let i = 1; i < body.points.length; i++) total += nm(body.points[i-1], body.points[i]);

  const id = `tr_${crypto.randomUUID().replace(/-/g,'').slice(0,16)}`;
  await db.prepare(`
    INSERT INTO tracks (id,user_id,name,points,total_nm,started_at,ended_at)
    VALUES (?,?,?,?,?,?,?)
  `).bind(
    id, user.id, body.name.trim(), JSON.stringify(body.points),
    Math.round(total*10)/10,
    body.points[0]?.ts ?? null,
    body.points[body.points.length-1]?.ts ?? null
  ).run();

  return Response.json({ ok: true, id }, { status: 201 });
};

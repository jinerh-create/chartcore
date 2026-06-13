import type { APIRoute } from 'astro';
import { listRoutes, createRoute } from '../../../lib/db';

export const GET: APIRoute = async ({ locals }) => {
  const db   = (locals as any).db as D1Database;
  const user = (locals as any).user;
  const routes = await listRoutes(db, user.id);
  return Response.json({ routes });
};

export const POST: APIRoute = async ({ request, locals }) => {
  const user = (locals as any).user;
  const db   = (locals as any).db as D1Database;
  const body = await request.json() as any;

  if (!body.name?.trim() || !Array.isArray(body.waypoints) || body.waypoints.length < 2) {
    return Response.json({ error: 'name and at least 2 waypoints required' }, { status: 400 });
  }

  // Calculate distance in nautical miles
  function toRad(d: number) { return d * Math.PI / 180; }
  function nmBetween(a: {lat:number;lng:number}, b: {lat:number;lng:number}) {
    const R = 3440.065; // NM
    const dLat = toRad(b.lat - a.lat);
    const dLon = toRad(b.lng - a.lng);
    const x = Math.sin(dLat/2)**2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1-x));
  }
  let total_nm = 0;
  for (let i = 1; i < body.waypoints.length; i++) total_nm += nmBetween(body.waypoints[i-1], body.waypoints[i]);
  total_nm = Math.round(total_nm * 10) / 10;

  const speed = body.vessel_speed ?? 20;
  const estimated_hrs = Math.round((total_nm / speed) * 10) / 10;
  const fuel_liters = body.fuel_consumption ? Math.round(speed * body.fuel_consumption * estimated_hrs) : null;

  const id = `rt_${crypto.randomUUID().replace(/-/g,'').slice(0,16)}`;
  const route = {
    id,
    user_id: user.id,
    team_id: body.team_id ?? undefined,
    name: body.name.trim(),
    description: body.description ?? undefined,
    waypoints: JSON.stringify(body.waypoints),
    total_nm,
    estimated_hrs,
    fuel_liters: fuel_liters ?? undefined,
    vessel_speed: speed,
    color: body.color ?? '#00d4ff',
    is_public: body.is_public ? 1 : 0,
  };

  await createRoute(db, route);
  return Response.json({ route: { ...route, created_at: new Date().toISOString(), updated_at: new Date().toISOString() } }, { status: 201 });
};

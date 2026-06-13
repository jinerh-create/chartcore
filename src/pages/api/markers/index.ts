import type { APIRoute } from 'astro';
import { listMarkers, createMarker } from '../../../lib/db';

export const GET: APIRoute = async ({ locals, url }) => {
  const db   = (locals as any).db as D1Database;
  const user = (locals as any).user;
  const cat  = url.searchParams.get('category') ?? undefined;
  const markers = await listMarkers(db, { userId: user.id, category: cat });
  return Response.json({ markers });
};

export const POST: APIRoute = async ({ request, locals }) => {
  const user = (locals as any).user;
  const db   = (locals as any).db as D1Database;
  const body = await request.json() as any;

  if (!body.name?.trim() || body.lat == null || body.lng == null) {
    return Response.json({ error: 'name, lat, lng required' }, { status: 400 });
  }

  const id = `mk_${crypto.randomUUID().replace(/-/g,'').slice(0,16)}`;
  const marker = {
    id,
    user_id: user.id,
    team_id: body.team_id ?? undefined,
    name: body.name.trim(),
    description: body.description ?? undefined,
    category: body.category ?? 'custom',
    lat: parseFloat(body.lat),
    lng: parseFloat(body.lng),
    icon: body.icon ?? undefined,
    color: body.color ?? (({ island:'#00d4ff',anchorage:'#00e676',fuel:'#ffbb00',dive:'#4fc3f7',danger:'#ff3b5c',emergency:'#ff1744' } as any)[body.category ?? ''] ?? '#9e9e9e'),
    photos: body.photos ?? undefined,
    documents: body.documents ?? undefined,
    notes: body.notes ?? undefined,
    depth: body.depth ?? undefined,
    visibility: body.visibility ?? undefined,
    tidal_info: body.tidal_info ?? undefined,
    contact_info: body.contact_info ?? undefined,
    is_public: body.is_public ? 1 : 0,
    is_verified: 0,
  };

  await createMarker(db, marker);
  return Response.json({ marker: { ...marker, created_at: new Date().toISOString(), updated_at: new Date().toISOString() } }, { status: 201 });
};

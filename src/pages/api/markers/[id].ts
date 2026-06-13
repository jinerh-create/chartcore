import type { APIRoute } from 'astro';
import { getMarker, updateMarker, deleteMarker } from '../../../lib/db';

export const GET: APIRoute = async ({ params, locals }) => {
  const db = (locals as any).db as D1Database;
  const marker = await getMarker(db, params.id!);
  if (!marker) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json({ marker });
};

export const PATCH: APIRoute = async ({ params, request, locals }) => {
  const user   = (locals as any).user;
  const db     = (locals as any).db as D1Database;
  const marker = await getMarker(db, params.id!);
  if (!marker) return Response.json({ error: 'Not found' }, { status: 404 });
  if (marker.user_id !== user.id && user.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = await request.json() as any;
  const allowed = ['name','description','category','color','notes','depth','visibility','tidal_info','contact_info','is_public'];
  const fields: any = {};
  for (const k of allowed) if (body[k] !== undefined) fields[k] = body[k];
  await updateMarker(db, params.id!, fields);
  return Response.json({ ok: true });
};

export const DELETE: APIRoute = async ({ params, locals }) => {
  const user   = (locals as any).user;
  const db     = (locals as any).db as D1Database;
  const marker = await getMarker(db, params.id!);
  if (!marker) return Response.json({ error: 'Not found' }, { status: 404 });
  if (marker.user_id !== user.id && user.role !== 'admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }
  await deleteMarker(db, params.id!);
  return Response.json({ ok: true });
};

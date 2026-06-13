import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ params, locals }) => {
  const db    = (locals as any).db as D1Database;
  const user  = (locals as any).user;
  const track = await db.prepare('SELECT * FROM tracks WHERE id = ?').bind(params.id!).first<any>();

  if (!track) return new Response('Not found', { status: 404 });
  if (track.user_id !== user.id && user.role !== 'admin') {
    return new Response('Forbidden', { status: 403 });
  }

  let points: { lat: number; lng: number; ts?: string; speed?: number }[] = [];
  try { points = JSON.parse(track.points); } catch {}

  const now = new Date().toISOString();
  const trkpts = points.map(p => {
    const time = p.ts ? `      <time>${p.ts}</time>\n` : '';
    const ext  = p.speed ? `      <extensions><speed>${p.speed}</speed></extensions>\n` : '';
    return `    <trkpt lat="${p.lat}" lon="${p.lng}">\n${time}${ext}    </trkpt>`;
  }).join('\n');

  const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="ChartCore" xmlns="http://www.topografix.com/GPX/1/1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${track.name}</name>
    <time>${now}</time>
  </metadata>
  <trk>
    <name>${track.name}</name>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>
</gpx>`;

  const filename = track.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  return new Response(gpx, {
    headers: {
      'Content-Type': 'application/gpx+xml',
      'Content-Disposition': `attachment; filename="${filename}.gpx"`,
    }
  });
};

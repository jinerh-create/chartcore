import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = (locals as any).user;
  const db   = (locals as any).db as D1Database;
  const body = await request.json() as any;

  if (!body.old_pin || !body.new_pin) {
    return Response.json({ error: 'old_pin and new_pin required' }, { status: 400 });
  }
  if (user.pin !== String(body.old_pin).trim()) {
    return Response.json({ error: 'Current PIN incorrect' }, { status: 401 });
  }
  const newPin = String(body.new_pin).trim();
  if (newPin.length < 4) return Response.json({ error: 'PIN must be at least 4 digits' }, { status: 400 });

  await db.prepare('UPDATE users SET pin = ? WHERE id = ?').bind(newPin, user.id).run();
  return Response.json({ ok: true });
};

import type { Marker, Route, Layer, Team, MvIsland, MvDiveSite, Track, User } from './types';

export function getDb(locals: App.Locals): D1Database {
  return (locals as any).runtime?.env?.DB as D1Database;
}

// ── Users ────────────────────────────────────────
export async function getUserById(db: D1Database, id: string): Promise<User | null> {
  return db.prepare('SELECT * FROM users WHERE id = ? AND is_active = 1').bind(id).first<User>();
}

export async function getUserByUsername(db: D1Database, username: string): Promise<User | null> {
  return db.prepare('SELECT * FROM users WHERE username = ? AND is_active = 1').bind(username).first<User>();
}

export async function listUsers(db: D1Database): Promise<User[]> {
  const r = await db.prepare('SELECT * FROM users ORDER BY created_at').all<User>();
  return r.results ?? [];
}

// ── Markers ──────────────────────────────────────
export async function listMarkers(db: D1Database, opts?: {
  userId?: string; teamId?: string; category?: string; publicOnly?: boolean
}): Promise<Marker[]> {
  let q = 'SELECT * FROM markers WHERE 1=1';
  const params: any[] = [];
  if (opts?.userId) { q += ' AND (user_id = ? OR is_public = 1)'; params.push(opts.userId); }
  else if (opts?.publicOnly) { q += ' AND is_public = 1'; }
  if (opts?.category) { q += ' AND category = ?'; params.push(opts.category); }
  if (opts?.teamId) { q += ' AND team_id = ?'; params.push(opts.teamId); }
  q += ' ORDER BY created_at DESC';
  const r = await db.prepare(q).bind(...params).all<Marker>();
  return r.results ?? [];
}

export async function getMarker(db: D1Database, id: string): Promise<Marker | null> {
  return db.prepare('SELECT * FROM markers WHERE id = ?').bind(id).first<Marker>();
}

export async function createMarker(db: D1Database, m: Omit<Marker, 'created_at' | 'updated_at'>): Promise<void> {
  await db.prepare(`
    INSERT INTO markers (id,user_id,team_id,name,description,category,lat,lng,icon,color,
      photos,documents,notes,depth,visibility,tidal_info,contact_info,is_public,is_verified)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).bind(
    m.id, m.user_id, m.team_id ?? null, m.name, m.description ?? null,
    m.category, m.lat, m.lng, m.icon ?? null, m.color,
    m.photos ?? null, m.documents ?? null, m.notes ?? null,
    m.depth ?? null, m.visibility ?? null, m.tidal_info ?? null,
    m.contact_info ?? null, m.is_public, m.is_verified
  ).run();
}

export async function updateMarker(db: D1Database, id: string, fields: Partial<Marker>): Promise<void> {
  const cols = Object.keys(fields).filter(k => k !== 'id');
  const sets = cols.map(c => `${c} = ?`).join(', ');
  const vals = cols.map(c => (fields as any)[c]);
  await db.prepare(`UPDATE markers SET ${sets}, updated_at = datetime('now') WHERE id = ?`)
    .bind(...vals, id).run();
}

export async function deleteMarker(db: D1Database, id: string): Promise<void> {
  await db.prepare('DELETE FROM markers WHERE id = ?').bind(id).run();
}

// ── Routes ───────────────────────────────────────
export async function listRoutes(db: D1Database, userId: string): Promise<Route[]> {
  const r = await db.prepare(
    'SELECT * FROM routes WHERE user_id = ? OR is_public = 1 ORDER BY created_at DESC'
  ).bind(userId).all<Route>();
  return r.results ?? [];
}

export async function getRoute(db: D1Database, id: string): Promise<Route | null> {
  return db.prepare('SELECT * FROM routes WHERE id = ?').bind(id).first<Route>();
}

export async function createRoute(db: D1Database, route: Omit<Route, 'created_at' | 'updated_at'>): Promise<void> {
  await db.prepare(`
    INSERT INTO routes (id,user_id,team_id,name,description,waypoints,total_nm,estimated_hrs,
      fuel_liters,vessel_speed,color,is_public)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
  `).bind(
    route.id, route.user_id, route.team_id ?? null, route.name,
    route.description ?? null, route.waypoints,
    route.total_nm ?? null, route.estimated_hrs ?? null,
    route.fuel_liters ?? null, route.vessel_speed, route.color, route.is_public
  ).run();
}

// ── Layers ───────────────────────────────────────
export async function listLayers(db: D1Database, userId: string): Promise<Layer[]> {
  const r = await db.prepare(
    'SELECT * FROM layers WHERE user_id = ? OR is_public = 1 ORDER BY created_at DESC'
  ).bind(userId).all<Layer>();
  return r.results ?? [];
}

// ── Maldives Data ─────────────────────────────────
export async function listMvIslands(db: D1Database, opts?: {
  atoll?: string; type?: string
}): Promise<MvIsland[]> {
  let q = 'SELECT * FROM mv_islands WHERE 1=1';
  const params: any[] = [];
  if (opts?.atoll) { q += ' AND atoll = ?'; params.push(opts.atoll); }
  if (opts?.type)  { q += ' AND island_type = ?'; params.push(opts.type); }
  q += ' ORDER BY name';
  const r = await db.prepare(q).bind(...params).all<MvIsland>();
  return r.results ?? [];
}

export async function listMvDiveSites(db: D1Database, atoll?: string): Promise<MvDiveSite[]> {
  const q = atoll
    ? 'SELECT * FROM mv_dive_sites WHERE atoll = ? ORDER BY name'
    : 'SELECT * FROM mv_dive_sites ORDER BY atoll, name';
  const r = await db.prepare(q).bind(...(atoll ? [atoll] : [])).all<MvDiveSite>();
  return r.results ?? [];
}

// ── Teams ────────────────────────────────────────
export async function getUserTeams(db: D1Database, userId: string): Promise<Team[]> {
  const r = await db.prepare(`
    SELECT t.* FROM teams t
    JOIN team_members tm ON tm.team_id = t.id
    WHERE tm.user_id = ?
    ORDER BY t.name
  `).bind(userId).all<Team>();
  return r.results ?? [];
}

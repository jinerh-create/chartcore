-- ═══════════════════════════════════════════════
-- ChartCore — Marine Navigation & Mapping Platform
-- ═══════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS users (
  id           TEXT PRIMARY KEY,
  username     TEXT UNIQUE NOT NULL,
  name         TEXT NOT NULL,
  pin          TEXT NOT NULL,
  role         TEXT NOT NULL DEFAULT 'user',   -- admin | user
  avatar_color TEXT DEFAULT '#00d4ff',
  is_active    INTEGER DEFAULT 1,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Map Markers (user-created points of interest)
CREATE TABLE IF NOT EXISTS markers (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id),
  team_id      TEXT REFERENCES teams(id),
  name         TEXT NOT NULL,
  description  TEXT,
  category     TEXT NOT NULL DEFAULT 'custom',
  -- categories: island | anchorage | fuel | beach | dive | fishing | resort |
  --             danger | harbor | surf | shark | emergency | reef | wreck |
  --             buoy | channel | sandbank | custom
  lat          REAL NOT NULL,
  lng          REAL NOT NULL,
  icon         TEXT,
  color        TEXT DEFAULT '#00d4ff',
  photos       TEXT,          -- JSON array of URLs
  documents    TEXT,          -- JSON array of {name, url}
  notes        TEXT,
  depth        REAL,          -- meters
  visibility   TEXT,          -- good | fair | poor
  tidal_info   TEXT,
  contact_info TEXT,
  is_public    INTEGER DEFAULT 0,
  is_verified  INTEGER DEFAULT 0,
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Routes (multi-waypoint navigation paths)
CREATE TABLE IF NOT EXISTS routes (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES users(id),
  team_id       TEXT REFERENCES teams(id),
  name          TEXT NOT NULL,
  description   TEXT,
  waypoints     TEXT NOT NULL,  -- JSON: [{lat,lng,name,notes}]
  total_nm      REAL,           -- nautical miles
  estimated_hrs REAL,
  fuel_liters   REAL,
  vessel_speed  REAL DEFAULT 20, -- knots
  color         TEXT DEFAULT '#00d4ff',
  is_public     INTEGER DEFAULT 0,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Tracks (recorded GPS tracks)
CREATE TABLE IF NOT EXISTS tracks (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id),
  name       TEXT NOT NULL,
  points     TEXT NOT NULL,  -- JSON: [{lat,lng,ts,speed?}]
  total_nm   REAL,
  started_at TEXT,
  ended_at   TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Layers (custom map layers / overlays)
CREATE TABLE IF NOT EXISTS layers (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id),
  team_id     TEXT REFERENCES teams(id),
  name        TEXT NOT NULL,
  description TEXT,
  geojson     TEXT NOT NULL,    -- GeoJSON FeatureCollection
  color       TEXT DEFAULT '#00d4ff',
  opacity     REAL DEFAULT 0.6,
  layer_type  TEXT DEFAULT 'polygon',  -- polygon | line | point
  is_public   INTEGER DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Teams / Shared Workspaces
CREATE TABLE IF NOT EXISTS teams (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL,
  owner_id    TEXT NOT NULL REFERENCES users(id),
  description TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS team_members (
  id        TEXT PRIMARY KEY,
  team_id   TEXT NOT NULL REFERENCES teams(id),
  user_id   TEXT NOT NULL REFERENCES users(id),
  role      TEXT DEFAULT 'member',  -- admin | member | viewer
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(team_id, user_id)
);

-- Weather Bookmarks
CREATE TABLE IF NOT EXISTS weather_bookmarks (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id),
  name       TEXT NOT NULL,
  lat        REAL NOT NULL,
  lng        REAL NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Maldives Islands Database
CREATE TABLE IF NOT EXISTS mv_islands (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  atoll       TEXT NOT NULL,
  atoll_code  TEXT,
  lat         REAL NOT NULL,
  lng         REAL NOT NULL,
  island_type TEXT DEFAULT 'inhabited',  -- inhabited | resort | uninhabited | industrial
  population  INTEGER,
  area_ha     REAL,
  has_harbor  INTEGER DEFAULT 0,
  has_fuel    INTEGER DEFAULT 0,
  has_airport INTEGER DEFAULT 0,
  has_hospital INTEGER DEFAULT 0,
  notes       TEXT,
  resort_name TEXT,
  resort_stars INTEGER
);

-- Maldives Dive Sites
CREATE TABLE IF NOT EXISTS mv_dive_sites (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  atoll       TEXT NOT NULL,
  lat         REAL NOT NULL,
  lng         REAL NOT NULL,
  site_type   TEXT,   -- thila | kandu | wreck | reef | cave | night
  depth_max   REAL,
  depth_min   REAL,
  current     TEXT,   -- mild | moderate | strong
  visibility  TEXT,
  description TEXT,
  highlights  TEXT
);

-- Maldives Surf Spots
CREATE TABLE IF NOT EXISTS mv_surf_spots (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  atoll       TEXT NOT NULL,
  lat         REAL NOT NULL,
  lng         REAL NOT NULL,
  wave_type   TEXT,
  best_season TEXT,
  level       TEXT,  -- beginner | intermediate | advanced
  description TEXT
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_markers_user    ON markers(user_id);
CREATE INDEX IF NOT EXISTS idx_markers_cat     ON markers(category);
CREATE INDEX IF NOT EXISTS idx_markers_public  ON markers(is_public);
CREATE INDEX IF NOT EXISTS idx_markers_latng   ON markers(lat, lng);
CREATE INDEX IF NOT EXISTS idx_routes_user     ON routes(user_id);
CREATE INDEX IF NOT EXISTS idx_mv_islands_atoll ON mv_islands(atoll);
CREATE INDEX IF NOT EXISTS idx_mv_islands_type  ON mv_islands(island_type);

-- Admin user
INSERT OR IGNORE INTO users (id, username, name, pin, role, avatar_color, created_at)
VALUES ('usr_admin', 'admin', 'Chart Admin', '1234', 'admin', '#00d4ff', datetime('now'));

export interface User {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'user';
  avatar_color: string;
  is_active: number;
  created_at: string;
}

export interface Marker {
  id: string;
  user_id: string;
  team_id?: string;
  name: string;
  description?: string;
  category: MarkerCategory;
  lat: number;
  lng: number;
  icon?: string;
  color: string;
  photos?: string;
  documents?: string;
  notes?: string;
  depth?: number;
  visibility?: string;
  tidal_info?: string;
  contact_info?: string;
  is_public: number;
  is_verified: number;
  created_at: string;
  updated_at: string;
}

export type MarkerCategory =
  | 'island' | 'anchorage' | 'fuel' | 'beach' | 'dive'
  | 'fishing' | 'resort' | 'danger' | 'harbor' | 'surf'
  | 'shark' | 'emergency' | 'reef' | 'wreck' | 'buoy'
  | 'channel' | 'sandbank' | 'custom';

export interface Route {
  id: string;
  user_id: string;
  team_id?: string;
  name: string;
  description?: string;
  waypoints: string;
  total_nm?: number;
  estimated_hrs?: number;
  fuel_liters?: number;
  vessel_speed: number;
  color: string;
  is_public: number;
  created_at: string;
  updated_at: string;
}

export interface Waypoint {
  lat: number;
  lng: number;
  name?: string;
  notes?: string;
}

export interface Layer {
  id: string;
  user_id: string;
  team_id?: string;
  name: string;
  description?: string;
  geojson: string;
  color: string;
  opacity: number;
  layer_type: 'polygon' | 'line' | 'point';
  is_public: number;
  created_at: string;
}

export interface Team {
  id: string;
  name: string;
  invite_code: string;
  owner_id: string;
  description?: string;
  created_at: string;
}

export interface MvIsland {
  id: string;
  name: string;
  atoll: string;
  atoll_code?: string;
  lat: number;
  lng: number;
  island_type: 'inhabited' | 'resort' | 'uninhabited' | 'industrial';
  population?: number;
  area_ha?: number;
  has_harbor: number;
  has_fuel: number;
  has_airport: number;
  has_hospital: number;
  notes?: string;
  resort_name?: string;
  resort_stars?: number;
}

export interface MvDiveSite {
  id: string;
  name: string;
  atoll: string;
  lat: number;
  lng: number;
  site_type?: string;
  depth_max?: number;
  depth_min?: number;
  current?: string;
  visibility?: string;
  description?: string;
  highlights?: string;
}

export interface Track {
  id: string;
  user_id: string;
  name: string;
  points: string;
  total_nm?: number;
  started_at?: string;
  ended_at?: string;
  created_at: string;
}

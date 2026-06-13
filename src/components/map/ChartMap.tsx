import { useEffect, useRef, useState, useCallback } from 'react';
import type { Map as LMap, Marker as LMarker, Polyline, LayerGroup } from 'leaflet';
import type { Marker, Route, MvIsland } from '../../lib/types';

interface Props {
  initialMarkers: Marker[];
  initialRoutes:  Route[];
  mvIslands:      MvIsland[];
  userId:         string;
  isAdmin:        boolean;
}

// Category → color + icon path
const CAT_CONFIG: Record<string, { color: string; symbol: string }> = {
  island:    { color: '#00d4ff', symbol: '🏝' },
  anchorage: { color: '#00e676', symbol: '⚓' },
  fuel:      { color: '#ffbb00', symbol: '⛽' },
  beach:     { color: '#ff9800', symbol: '🏖' },
  dive:      { color: '#4fc3f7', symbol: '🤿' },
  fishing:   { color: '#26c6da', symbol: '🎣' },
  resort:    { color: '#ce93d8', symbol: '🏨' },
  danger:    { color: '#ff3b5c', symbol: '⚠' },
  harbor:    { color: '#80cbc4', symbol: '🚢' },
  surf:      { color: '#29b6f6', symbol: '🏄' },
  shark:     { color: '#ef5350', symbol: '🦈' },
  emergency: { color: '#ff1744', symbol: '🆘' },
  reef:      { color: '#26a69a', symbol: '🪸' },
  wreck:     { color: '#8d6e63', symbol: '🛳' },
  buoy:      { color: '#ffd740', symbol: '🔴' },
  channel:   { color: '#40c4ff', symbol: '↔' },
  sandbank:  { color: '#ffe082', symbol: '⬜' },
  custom:    { color: '#9e9e9e', symbol: '📍' },
};

function makePin(category: string, color?: string): any {
  const cfg = CAT_CONFIG[category] ?? CAT_CONFIG.custom;
  const c = color || cfg.color;
  const s = cfg.symbol;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 44" width="36" height="44">
    <defs>
      <filter id="sh"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,0.4)"/></filter>
    </defs>
    <circle cx="18" cy="18" r="17" fill="${c}" filter="url(#sh)" opacity="0.15"/>
    <circle cx="18" cy="18" r="16" fill="${c}22" stroke="${c}" stroke-width="2"/>
    <text x="18" y="23" text-anchor="middle" font-size="14">${s}</text>
    <path d="M13,32 L18,43 L23,32" fill="${c}" stroke="white" stroke-width="1"/>
  </svg>`;
  return { className: '', html: svg, iconSize: [36, 44], iconAnchor: [18, 43], popupAnchor: [0, -44] };
}

function makeIslandDot(island: MvIsland): any {
  const typeColor: Record<string, string> = {
    inhabited:  '#00d4ff',
    resort:     '#ce93d8',
    uninhabited:'#80cbc4',
    industrial: '#ffbb00',
  };
  const c = typeColor[island.island_type] ?? '#00d4ff';
  const r = island.has_airport ? 6 : 4;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r*2+4} ${r*2+4}" width="${r*2+4}" height="${r*2+4}">
    <circle cx="${r+2}" cy="${r+2}" r="${r}" fill="${c}" opacity="0.85" stroke="${c}" stroke-width="1"/>
  </svg>`;
  return { className: '', html: svg, iconSize: [r*2+4, r*2+4], iconAnchor: [r+2, r+2], popupAnchor: [0, -(r+2)] };
}

const TILE_LAYERS = {
  nautical: {
    label: 'Nautical',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attr: '© OpenStreetMap',
  },
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attr: '© Esri',
  },
  terrain: {
    label: 'Terrain',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attr: '© OpenTopoMap',
  },
};

export default function ChartMap({ initialMarkers, initialRoutes, mvIslands, userId, isAdmin }: Props) {
  const mapRef        = useRef<LMap | null>(null);
  const markerLayerRef = useRef<LayerGroup | null>(null);
  const routeLayerRef  = useRef<LayerGroup | null>(null);
  const islandLayerRef = useRef<LayerGroup | null>(null);
  const tileRef             = useRef<any>(null);
  const containerRef        = useRef<HTMLDivElement>(null);
  const routeBuilderRef     = useRef<any>(null);   // LayerGroup for in-progress route
  const routeLineRef        = useRef<any>(null);   // current polyline

  const [markers, setMarkers]     = useState<Marker[]>(initialMarkers);
  const [routes]                  = useState<Route[]>(initialRoutes);
  const [tileMode, setTileMode]   = useState<keyof typeof TILE_LAYERS>('nautical');
  const [layers, setLayers]       = useState({
    userMarkers: true,
    islands: true,
    routes: true,
    grid: false,
    depth: false,
  });
  const [addMode, setAddMode]         = useState(false);
  const [routeMode, setRouteMode]     = useState(false);
  const [routeWaypoints, setRouteWps] = useState<{lat:number;lng:number;name:string}[]>([]);
  const [routePanel, setRoutePanel]   = useState(false);
  const [routeName, setRouteName]     = useState('');
  const [routeSaving, setRouteSaving] = useState(false);
  const [gpsActive, setGps]       = useState(false);
  const [gpsMarker, setGpsMarker] = useState<any>(null);
  const [modal, setModal]         = useState<{ lat: number; lng: number } | null>(null);
  const [newMarker, setNewMarker] = useState({ name: '', category: 'anchorage', description: '', notes: '', depth: '', is_public: false });
  const [saving, setSaving]       = useState(false);
  const [search, setSearch]       = useState('');
  const [coordDisplay, setCoord]  = useState('');

  // Inject critical Leaflet CSS inline so it works regardless of bundler/CDN
  useEffect(() => {
    if (document.getElementById('leaflet-inline-css')) return;
    const s = document.createElement('style');
    s.id = 'leaflet-inline-css';
    s.textContent = `.leaflet-pane,.leaflet-tile,.leaflet-marker-icon,.leaflet-marker-shadow,.leaflet-tile-container,.leaflet-pane>svg,.leaflet-pane>canvas,.leaflet-zoom-box,.leaflet-image-layer,.leaflet-layer{position:absolute;left:0;top:0}.leaflet-container{overflow:hidden}.leaflet-tile,.leaflet-marker-icon,.leaflet-marker-shadow{-webkit-user-select:none;user-select:none;-webkit-user-drag:none}.leaflet-tile{visibility:hidden}.leaflet-tile-loaded{visibility:inherit}.leaflet-zoom-anim .leaflet-zoom-animated{transition:transform .25s cubic-bezier(0,0,.25,1)}.leaflet-pan-anim .leaflet-tile,.leaflet-zoom-anim .leaflet-tile{transition:none}.leaflet-container img{padding:0;max-width:none!important}.leaflet-tile-pane{z-index:2}.leaflet-overlay-pane{z-index:4}.leaflet-shadow-pane{z-index:5}.leaflet-marker-pane{z-index:6}.leaflet-tooltip-pane{z-index:650}.leaflet-popup-pane{z-index:700}.leaflet-map-pane canvas{z-index:1}.leaflet-map-pane svg{z-index:2}.leaflet-vml-shape{width:1px;height:1px}.lvml{behavior:url(#default#VML);display:inline-block;position:absolute}.leaflet-control{position:relative;z-index:800;pointer-events:visiblePainted;pointer-events:auto}.leaflet-bottom,.leaflet-top{position:absolute;z-index:1000;pointer-events:none}.leaflet-top{top:0}.leaflet-right{right:0}.leaflet-bottom{bottom:0}.leaflet-left{left:0}.leaflet-control{float:left;clear:both}.leaflet-right .leaflet-control{float:right}.leaflet-top .leaflet-control{margin-top:10px}.leaflet-bottom .leaflet-control{margin-bottom:10px}.leaflet-left .leaflet-control{margin-left:10px}.leaflet-right .leaflet-control{margin-right:10px}.leaflet-fade-anim .leaflet-popup{opacity:0;transition:opacity .2s linear}.leaflet-fade-anim .leaflet-map-pane .leaflet-popup{opacity:1}.leaflet-zoom-animated{transform-origin:left top}.leaflet-interactive{cursor:pointer}.leaflet-grab{cursor:-webkit-grab;cursor:grab}.leaflet-crosshair,.leaflet-crosshair .leaflet-interactive{cursor:crosshair}.leaflet-popup-pane,.leaflet-control{cursor:auto}.leaflet-dragging .leaflet-grab,.leaflet-dragging .leaflet-grab .leaflet-interactive,.leaflet-dragging .leaflet-marker-draggable{cursor:move;cursor:-webkit-grabbing;cursor:grabbing}.leaflet-marker-icon,.leaflet-marker-shadow,.leaflet-image-layer,.leaflet-pane>svg path,.leaflet-tile-container{pointer-events:none}.leaflet-marker-icon.leaflet-interactive,.leaflet-image-layer.leaflet-interactive,.leaflet-pane>svg path.leaflet-interactive,svg.leaflet-image-layer.leaflet-interactive path{pointer-events:visiblePainted;pointer-events:auto}`;
    document.head.appendChild(s);
  }, []);

  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;
    const container = containerRef.current;

    const doInit = () => {
      if (mapRef.current) return;
      import('leaflet').then(L => {
        if (mapRef.current) return;
        const map = L.map(container, {
          center: [3.5, 73.0],
          zoom: 7,
          zoomControl: true,
          attributionControl: false,
        });
        mapRef.current = map;

        tileRef.current = L.tileLayer(TILE_LAYERS.nautical.url, {
          attribution: TILE_LAYERS.nautical.attr,
          maxZoom: 19,
        }).addTo(map);

        const ml = L.layerGroup().addTo(map);
        const rl = L.layerGroup().addTo(map);
        const il = L.layerGroup().addTo(map);
        const rb = L.layerGroup().addTo(map);
        markerLayerRef.current  = ml;
        routeLayerRef.current   = rl;
        islandLayerRef.current  = il;
        routeBuilderRef.current = rb;

        renderUserMarkers(L, ml, initialMarkers);
        renderRoutes(L, rl, initialRoutes);
        renderIslands(L, il, mvIslands);

        map.on('mousemove', (e: any) => {
          setCoord(`${e.latlng.lat.toFixed(5)}°N  ${e.latlng.lng.toFixed(5)}°E`);
        });
        map.on('click', (e: any) => {
          if (!addMode) return;
          setModal({ lat: e.latlng.lat, lng: e.latlng.lng });
        });
      });
    };

    // Only initialise once the container has real pixel dimensions
    if (container.clientWidth > 0 && container.clientHeight > 0) {
      doInit();
      return;
    }
    const ro = new ResizeObserver(() => {
      if (container.clientWidth > 0 && container.clientHeight > 0) {
        ro.disconnect();
        doInit();
      }
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  function renderUserMarkers(L: any, group: LayerGroup, ms: Marker[]) {
    group.clearLayers();
    ms.forEach(m => {
      const icon = L.divIcon(makePin(m.category, m.color));
      const mk = L.marker([m.lat, m.lng], { icon }).addTo(group);
      const cfg = CAT_CONFIG[m.category] ?? CAT_CONFIG.custom;
      mk.bindPopup(`
        <div style="min-width:180px">
          <div style="font-family:'Orbitron',sans-serif;font-size:12px;color:${cfg.color};margin-bottom:6px">
            ${cfg.symbol} ${m.name}
          </div>
          ${m.description ? `<div style="color:#a0b4cc;font-size:12px;margin-bottom:4px">${m.description}</div>` : ''}
          ${m.depth ? `<div style="font-size:11px;color:#6888a5">Depth: ${m.depth}m</div>` : ''}
          <div style="font-size:11px;color:#6888a5;margin-top:4px">${m.lat.toFixed(5)}, ${m.lng.toFixed(5)}</div>
        </div>
      `);
    });
  }

  function renderRoutes(L: any, group: LayerGroup, rs: Route[]) {
    group.clearLayers();
    rs.forEach(r => {
      try {
        const wps = JSON.parse(r.waypoints);
        const latlngs = wps.map((w: any) => [w.lat, w.lng]);
        L.polyline(latlngs, { color: r.color || '#00d4ff', weight: 2.5, opacity: 0.8, dashArray: '6 4' })
          .bindPopup(`<div style="font-family:'Orbitron',sans-serif;font-size:12px;color:${r.color}">${r.name}<br/><span style="font-family:Inter,sans-serif;font-size:11px;color:#6888a5">${r.total_nm ? r.total_nm.toFixed(1) + ' NM' : ''}</span></div>`)
          .addTo(group);
        // Waypoint dots
        wps.forEach((w: any) => {
          L.circleMarker([w.lat, w.lng], { radius: 4, color: r.color || '#00d4ff', fillColor: r.color || '#00d4ff', fillOpacity: 1, weight: 1 }).addTo(group);
        });
      } catch {}
    });
  }

  function renderIslands(L: any, group: LayerGroup, islands: MvIsland[]) {
    group.clearLayers();
    islands.forEach(isl => {
      const icon = L.divIcon(makeIslandDot(isl));
      const mk = L.marker([isl.lat, isl.lng], { icon }).addTo(group);
      const typeLabel = isl.island_type.charAt(0).toUpperCase() + isl.island_type.slice(1);
      mk.bindPopup(`
        <div style="min-width:160px">
          <div style="font-family:'Orbitron',sans-serif;font-size:12px;color:#00d4ff;margin-bottom:4px">${isl.name}</div>
          <div style="font-size:11px;color:#6888a5">${isl.atoll} Atoll · ${typeLabel}</div>
          ${isl.population ? `<div style="font-size:11px;color:#a0b4cc">Pop: ${isl.population.toLocaleString()}</div>` : ''}
          ${isl.resort_name ? `<div style="font-size:11px;color:#ce93d8">${isl.resort_name}${'⭐'.repeat(isl.resort_stars ?? 0)}</div>` : ''}
          <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">
            ${isl.has_harbor  ? '<span style="font-size:10px;background:rgba(0,212,255,0.1);color:#00d4ff;padding:2px 6px;border-radius:10px">Harbor</span>' : ''}
            ${isl.has_fuel    ? '<span style="font-size:10px;background:rgba(255,187,0,0.1);color:#ffbb00;padding:2px 6px;border-radius:10px">Fuel</span>' : ''}
            ${isl.has_airport ? '<span style="font-size:10px;background:rgba(0,230,118,0.1);color:#00e676;padding:2px 6px;border-radius:10px">Airport</span>' : ''}
            ${isl.has_hospital? '<span style="font-size:10px;background:rgba(255,59,92,0.1);color:#ff3b5c;padding:2px 6px;border-radius:10px">Hospital</span>' : ''}
          </div>
        </div>
      `);
    });
  }

  // Toggle tile layer
  useEffect(() => {
    if (!mapRef.current || !tileRef.current) return;
    import('leaflet').then(L => {
      tileRef.current.setUrl(TILE_LAYERS[tileMode].url);
    });
  }, [tileMode]);

  // Toggle layer visibility
  useEffect(() => {
    if (!mapRef.current) return;
    const show = (ref: React.MutableRefObject<LayerGroup | null>, visible: boolean) => {
      if (!ref.current) return;
      if (visible) mapRef.current!.addLayer(ref.current);
      else mapRef.current!.removeLayer(ref.current);
    };
    show(markerLayerRef, layers.userMarkers);
    show(routeLayerRef,  layers.routes);
    show(islandLayerRef, layers.islands);
  }, [layers]);

  // Map click mode
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;
    const handler = (e: any) => {
      if (routeMode) {
        const { lat, lng } = e.latlng;
        setRouteWps(prev => [...prev, { lat, lng, name: `WP${prev.length + 1}` }]);
        return;
      }
      if (addMode) setModal({ lat: e.latlng.lat, lng: e.latlng.lng });
    };
    map.on('click', handler);
    return () => { map.off('click', handler); };
  }, [addMode, routeMode]);

  // Redraw in-progress route as waypoints are added
  useEffect(() => {
    if (!routeBuilderRef.current || !mapRef.current) return;
    import('leaflet').then(L => {
      const group = routeBuilderRef.current;
      group.clearLayers();
      if (!routeWaypoints.length) return;
      // waypoint dots
      routeWaypoints.forEach((wp, i) => {
        const dot = L.circleMarker([wp.lat, wp.lng], {
          radius: 6, color: '#00d4ff', fillColor: '#00d4ff', fillOpacity: 1, weight: 2
        }).addTo(group);
        dot.bindTooltip(`WP${i+1}`, { permanent: true, direction: 'top', className: 'leaflet-tooltip-wp' });
      });
      // connecting line
      if (routeWaypoints.length > 1) {
        L.polyline(routeWaypoints.map(wp => [wp.lat, wp.lng]), {
          color: '#00d4ff', weight: 2.5, dashArray: '8 5', opacity: 0.9
        }).addTo(group);
      }
    });
  }, [routeWaypoints]);

  // GPS tracking
  const toggleGPS = useCallback(() => {
    if (!mapRef.current) return;
    import('leaflet').then(L => {
      if (gpsActive) {
        if (gpsMarker) { mapRef.current!.removeLayer(gpsMarker); setGpsMarker(null); }
        setGps(false);
        return;
      }
      if (!navigator.geolocation) { alert('Geolocation not supported'); return; }
      navigator.geolocation.getCurrentPosition(pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        mapRef.current!.setView([lat, lng], 13);
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
          <circle cx="12" cy="12" r="11" fill="rgba(0,212,255,0.2)" stroke="#00d4ff" stroke-width="2"/>
          <circle cx="12" cy="12" r="4" fill="#00d4ff"/>
          <circle cx="12" cy="12" r="10" fill="none" stroke="#00d4ff" stroke-width="1" opacity="0.4"/>
        </svg>`;
        const icon = L.divIcon({ className: '', html: svg, iconSize: [24, 24], iconAnchor: [12, 12] });
        const mk = L.marker([lat, lng], { icon }).addTo(mapRef.current!);
        mk.bindPopup(`<div style="font-size:12px;color:#00d4ff">📍 Your Location<br/><span style="color:#6888a5">${lat.toFixed(5)}, ${lng.toFixed(5)}</span></div>`).openPopup();
        setGpsMarker(mk);
        setGps(true);
      }, () => { alert('Could not get location'); });
    });
  }, [gpsActive, gpsMarker]);

  const saveMarker = async () => {
    if (!modal || !newMarker.name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/markers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newMarker.name,
          category: newMarker.category,
          description: newMarker.description,
          notes: newMarker.notes,
          depth: newMarker.depth ? parseFloat(newMarker.depth) : null,
          lat: modal.lat,
          lng: modal.lng,
          is_public: newMarker.is_public ? 1 : 0,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json() as any;
      const updated = [...markers, data.marker];
      setMarkers(updated);
      if (markerLayerRef.current) {
        import('leaflet').then(L => renderUserMarkers(L, markerLayerRef.current!, updated));
      }
      setModal(null);
      setNewMarker({ name: '', category: 'anchorage', description: '', notes: '', depth: '', is_public: false });
      setAddMode(false);
    } catch {
      alert('Error saving marker');
    } finally { setSaving(false); }
  };

  const clearRoute = () => {
    setRouteWps([]);
    setRouteMode(false);
    setRoutePanel(false);
    setRouteName('');
    if (routeBuilderRef.current) routeBuilderRef.current.clearLayers();
  };

  const saveRoute = async () => {
    if (!routeName.trim() || routeWaypoints.length < 2) return;
    setRouteSaving(true);
    try {
      const res = await fetch('/api/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: routeName.trim(), waypoints: routeWaypoints, vessel_speed: 20 }),
      });
      if (!res.ok) throw new Error('Failed');
      clearRoute();
      // Reload routes on the saved layer
      const r2 = await fetch('/api/routes');
      const d  = await r2.json() as any;
      import('leaflet').then(L => renderRoutes(L, routeLayerRef.current!, d.routes ?? []));
    } catch { alert('Error saving route'); }
    finally { setRouteSaving(false); }
  };

  const flyTo = (lat: number, lng: number, zoom = 14) => {
    mapRef.current?.flyTo([lat, lng], zoom, { animate: true, duration: 1 });
  };

  const filteredIslands = search.trim().length > 1
    ? mvIslands.filter(i => i.name.toLowerCase().includes(search.toLowerCase()) || i.atoll.toLowerCase().includes(search.toLowerCase()))
    : [];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {/* Map */}
      <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />

      {/* Coordinate bar */}
      <div style={{
        position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)',
        background: 'rgba(10,22,40,0.9)', border: '1px solid #1a3050', borderRadius: 6,
        padding: '4px 12px', fontSize: 12, color: '#6888a5', fontFamily: 'monospace',
        zIndex: 500, pointerEvents: 'none', backdropFilter: 'blur(4px)',
      }}>
        {coordDisplay || '3.50000°N  73.00000°E'}
      </div>

      {/* Top controls */}
      <div style={{
        position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: 6, zIndex: 500,
      }}>
        {(Object.keys(TILE_LAYERS) as (keyof typeof TILE_LAYERS)[]).map(k => (
          <button key={k} onClick={() => setTileMode(k)} style={{
            padding: '6px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600,
            border: `1px solid ${tileMode === k ? '#00d4ff' : '#1a3050'}`,
            background: tileMode === k ? 'rgba(0,212,255,0.15)' : 'rgba(10,22,40,0.9)',
            color: tileMode === k ? '#00d4ff' : '#6888a5',
            cursor: 'pointer', backdropFilter: 'blur(8px)',
          }}>
            {TILE_LAYERS[k].label}
          </button>
        ))}
      </div>

      {/* Right toolbar */}
      <div style={{
        position: 'absolute', top: 60, right: 16, zIndex: 500,
        display: 'flex', flexDirection: 'column', gap: 8,
      }}>
        {[
          { label: addMode ? '✕ Cancel' : '+ Add', active: addMode, onClick: () => { setAddMode(!addMode); if (routeMode) { setRouteMode(false); setRoutePanel(false); } }, title: 'Add marker at clicked location' },
          { label: routeMode ? `✕ Route (${routeWaypoints.length})` : '↗ Route', active: routeMode, onClick: () => { if (routeMode) { setRoutePanel(true); } else { setRouteMode(true); setAddMode(false); } }, title: routeMode ? 'Finish route' : 'Build a route' },
          { label: '⌖ GPS', active: gpsActive, onClick: toggleGPS, title: 'Show my location' },
        ].map(btn => (
          <button key={btn.label} onClick={btn.onClick} title={btn.title} style={{
            padding: '8px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600,
            border: `1px solid ${btn.active ? '#00d4ff' : '#1a3050'}`,
            background: btn.active ? 'rgba(0,212,255,0.15)' : 'rgba(10,22,40,0.9)',
            color: btn.active ? '#00d4ff' : '#6888a5',
            cursor: 'pointer', backdropFilter: 'blur(8px)', whiteSpace: 'nowrap',
          }}>
            {btn.label}
          </button>
        ))}

        {/* Layer toggles */}
        <div style={{
          background: 'rgba(10,22,40,0.95)', border: '1px solid #1a3050',
          borderRadius: 8, padding: '10px 12px', backdropFilter: 'blur(8px)',
          display: 'flex', flexDirection: 'column', gap: 8,
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#6888a5', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 2 }}>Layers</div>
          {Object.entries(layers).map(([key, val]) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12, color: val ? '#e0eaf5' : '#6888a5' }}>
              <input type="checkbox" checked={val} onChange={e => setLayers(l => ({ ...l, [key]: e.target.checked }))}
                style={{ accentColor: '#00d4ff' }}/>
              {key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}
            </label>
          ))}
        </div>
      </div>

      {/* Search */}
      <div style={{ position: 'absolute', top: 60, left: 16, zIndex: 500, width: 240 }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search islands & markers..."
          style={{
            width: '100%', padding: '8px 12px', borderRadius: 8, fontSize: 13,
            background: 'rgba(10,22,40,0.95)', border: '1px solid #1a3050',
            color: '#e0eaf5', outline: 'none', backdropFilter: 'blur(8px)',
          }}
        />
        {filteredIslands.length > 0 && (
          <div style={{
            marginTop: 4, background: 'rgba(10,22,40,0.98)', border: '1px solid #1a3050',
            borderRadius: 8, maxHeight: 220, overflowY: 'auto',
          }}>
            {filteredIslands.slice(0, 8).map(isl => (
              <div key={isl.id} onClick={() => { flyTo(isl.lat, isl.lng); setSearch(''); }}
                style={{ padding: '8px 12px', cursor: 'pointer', fontSize: 13, borderBottom: '1px solid #1a3050' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#0f1f38')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <span style={{ color: '#00d4ff' }}>{isl.name}</span>
                <span style={{ color: '#6888a5', fontSize: 11, marginLeft: 8 }}>{isl.atoll}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add marker modal */}
      {modal && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 600,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }} onClick={e => { if (e.target === e.currentTarget) setModal(null); }}>
          <div style={{
            background: '#0a1628', border: '1px solid #1a3050', borderRadius: 12,
            width: '100%', maxWidth: 440, maxHeight: '90vh', overflowY: 'auto',
          }}>
            <div style={{ padding: '16px 20px 12px', borderBottom: '1px solid #1a3050', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'Orbitron,sans-serif', fontSize: 13, fontWeight: 700, color: '#00d4ff' }}>+ Add Marker</span>
              <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', color: '#6888a5', cursor: 'pointer', fontSize: 18 }}>×</button>
            </div>
            <div style={{ padding: 20 }}>
              <div style={{ fontSize: 11, color: '#6888a5', marginBottom: 14, fontFamily: 'monospace' }}>
                📍 {modal.lat.toFixed(5)}, {modal.lng.toFixed(5)}
              </div>
              {(['name', 'description', 'notes'] as const).map(f => (
                <div key={f} style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: 12, color: '#6888a5', marginBottom: 4, fontWeight: 500 }}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}{f === 'name' ? ' *' : ''}
                  </label>
                  {f === 'notes' ? (
                    <textarea value={(newMarker as any)[f]} onChange={e => setNewMarker(m => ({ ...m, [f]: e.target.value }))}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, fontSize: 13, background: '#0f1f38', border: '1px solid #1a3050', color: '#e0eaf5', outline: 'none', resize: 'vertical', minHeight: 60, fontFamily: 'inherit' }}/>
                  ) : (
                    <input value={(newMarker as any)[f]} onChange={e => setNewMarker(m => ({ ...m, [f]: e.target.value }))}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, fontSize: 13, background: '#0f1f38', border: '1px solid #1a3050', color: '#e0eaf5', outline: 'none' }}/>
                  )}
                </div>
              ))}
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#6888a5', marginBottom: 4, fontWeight: 500 }}>Category</label>
                <select value={newMarker.category} onChange={e => setNewMarker(m => ({ ...m, category: e.target.value }))}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, fontSize: 13, background: '#0f1f38', border: '1px solid #1a3050', color: '#e0eaf5', outline: 'none' }}>
                  {Object.keys(CAT_CONFIG).map(c => (
                    <option key={c} value={c}>{CAT_CONFIG[c].symbol} {c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#6888a5', marginBottom: 4, fontWeight: 500 }}>Depth (meters)</label>
                <input type="number" value={newMarker.depth} onChange={e => setNewMarker(m => ({ ...m, depth: e.target.value }))}
                  placeholder="Optional"
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, fontSize: 13, background: '#0f1f38', border: '1px solid #1a3050', color: '#e0eaf5', outline: 'none' }}/>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#e0eaf5', marginBottom: 16 }}>
                <input type="checkbox" checked={newMarker.is_public} onChange={e => setNewMarker(m => ({ ...m, is_public: e.target.checked }))} style={{ accentColor: '#00d4ff' }}/>
                Make public (visible to all users)
              </label>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setModal(null)} style={{ flex: 1, padding: '10px', borderRadius: 6, background: 'transparent', border: '1px solid #1a3050', color: '#6888a5', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
                <button onClick={saveMarker} disabled={saving || !newMarker.name.trim()} style={{
                  flex: 2, padding: '10px', borderRadius: 6, background: '#00d4ff', color: '#050d1a',
                  border: 'none', cursor: saving ? 'wait' : 'pointer', fontSize: 13, fontWeight: 700,
                  opacity: saving || !newMarker.name.trim() ? 0.5 : 1,
                }}>
                  {saving ? 'Saving...' : 'Save Marker'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {addMode && !modal && (
        <div style={{
          position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,212,255,0.15)', border: '1px solid #00d4ff', borderRadius: 8,
          padding: '8px 20px', color: '#00d4ff', fontSize: 13, fontWeight: 600,
          zIndex: 500, backdropFilter: 'blur(8px)', pointerEvents: 'none',
        }}>
          Click on the map to place a marker
        </div>
      )}

      {routeMode && !routePanel && (
        <div style={{
          position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,212,255,0.15)', border: '1px solid #00d4ff', borderRadius: 8,
          padding: '8px 20px', color: '#00d4ff', fontSize: 13, fontWeight: 600,
          zIndex: 500, backdropFilter: 'blur(8px)', pointerEvents: 'none',
        }}>
          {routeWaypoints.length === 0
            ? 'Click on the map to add the first waypoint'
            : `${routeWaypoints.length} waypoint${routeWaypoints.length > 1 ? 's' : ''} — keep clicking or press ↗ Route to finish`}
        </div>
      )}

      {/* Route Save Panel */}
      {routePanel && (
        <div style={{
          position: 'absolute', bottom: 60, right: 16, zIndex: 600,
          background: 'rgba(10,22,40,0.98)', border: '1px solid #1a3050',
          borderRadius: 12, width: 300, backdropFilter: 'blur(12px)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        }}>
          <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid #1a3050', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Orbitron,sans-serif', fontSize: 12, fontWeight: 700, color: '#00d4ff' }}>Save Route</span>
            <button onClick={clearRoute} style={{ background: 'none', border: 'none', color: '#6888a5', cursor: 'pointer', fontSize: 16 }}>×</button>
          </div>
          <div style={{ padding: 14 }}>
            <div style={{ fontSize: 12, color: '#6888a5', marginBottom: 10 }}>
              {routeWaypoints.length} waypoints · calculating distance…
            </div>
            <input value={routeName} onChange={e => setRouteName(e.target.value)}
              placeholder="Route name *"
              style={{ width: '100%', padding: '8px 10px', borderRadius: 6, fontSize: 13, background: '#0f1f38', border: '1px solid #1a3050', color: '#e0eaf5', outline: 'none', marginBottom: 10 }}/>
            {/* Waypoint list */}
            <div style={{ maxHeight: 160, overflowY: 'auto', marginBottom: 10 }}>
              {routeWaypoints.map((wp, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: '1px solid #1a3050' }}>
                  <span style={{ fontSize: 11, color: '#00d4ff', fontFamily: 'monospace', width: 28 }}>WP{i+1}</span>
                  <span style={{ fontSize: 11, color: '#6888a5', fontFamily: 'monospace', flex: 1 }}>{wp.lat.toFixed(4)}, {wp.lng.toFixed(4)}</span>
                  <button onClick={() => setRouteWps(prev => prev.filter((_,j) => j !== i))}
                    style={{ background: 'none', border: 'none', color: '#ff3b5c', cursor: 'pointer', fontSize: 14, lineHeight: 1 }}>×</button>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={clearRoute} style={{ flex: 1, padding: '8px', borderRadius: 6, background: 'transparent', border: '1px solid #1a3050', color: '#6888a5', cursor: 'pointer', fontSize: 12 }}>Discard</button>
              <button onClick={saveRoute} disabled={routeSaving || !routeName.trim() || routeWaypoints.length < 2}
                style={{ flex: 2, padding: '8px', borderRadius: 6, background: '#00d4ff', color: '#050d1a', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700, opacity: routeSaving || !routeName.trim() ? 0.5 : 1 }}>
                {routeSaving ? 'Saving…' : 'Save Route'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

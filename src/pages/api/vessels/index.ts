import type { APIRoute } from 'astro';

// Maldives bounding box
const BBOX = { minLat: -1.5, maxLat: 8.5, minLng: 72.0, maxLng: 74.5 };

export const GET: APIRoute = async ({ locals }) => {
  const env    = (locals as any).env;
  const apiKey = env?.AIS_API_KEY as string | undefined;

  if (!apiKey) {
    // Return demo vessels so the UI is functional without a key
    return Response.json({ vessels: getDemoVessels(), demo: true });
  }

  try {
    // AISstream.io REST snapshot endpoint
    const url = `https://api.aisstream.io/v0/vessels?apiKey=${apiKey}&boundingBox=${BBOX.minLat},${BBOX.minLng},${BBOX.maxLat},${BBOX.maxLng}&limit=200`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`AIS API ${res.status}`);
    const data = await res.json() as any;
    const vessels = (data.vessels ?? data ?? []).map((v: any) => ({
      mmsi:        v.mmsi ?? v.MMSI,
      name:        v.name ?? v.ShipName ?? 'Unknown',
      lat:         parseFloat(v.lat ?? v.Latitude ?? 0),
      lng:         parseFloat(v.lon ?? v.Longitude ?? 0),
      speed:       parseFloat(v.sog ?? v.SOG ?? 0),
      heading:     parseFloat(v.heading ?? v.TrueHeading ?? v.COG ?? 0),
      course:      parseFloat(v.cog ?? v.COG ?? 0),
      type:        parseInt(v.type ?? v.ShipType ?? 0),
      flag:        v.flag ?? v.Flag ?? '',
      destination: v.destination ?? v.Destination ?? '',
    })).filter((v: any) => v.lat && v.lng && v.lat >= BBOX.minLat && v.lat <= BBOX.maxLat);
    return Response.json({ vessels });
  } catch (err) {
    return Response.json({ vessels: getDemoVessels(), demo: true, error: String(err) });
  }
};

function getDemoVessels() {
  return [
    { mmsi:'419001234', name:'MV DHIVEHI STAR', lat:4.1800, lng:73.5200, speed:12.5, heading:185, course:185, type:70, flag:'MV', destination:'GAN' },
    { mmsi:'419005678', name:'ISLAND FERRY 12', lat:4.2100, lng:73.4800, speed:8.2,  heading:270, course:270, type:60, flag:'MV', destination:'MALE' },
    { mmsi:'538012345', name:'RESORT TRANSFER', lat:3.9000, lng:73.4300, speed:22.0, heading:140, course:140, type:37, flag:'MV', destination:'COCOA' },
    { mmsi:'419009999', name:'MALDIVES COAST',  lat:4.1500, lng:73.5000, speed:0.0,  heading:0,   course:0,   type:55, flag:'MV', destination:'' },
    { mmsi:'477123456', name:'OCEAN EXPLORER',  lat:5.1200, lng:73.0800, speed:6.0,  heading:90,  course:90,  type:31, flag:'MV', destination:'BAA' },
    { mmsi:'419007777', name:'FISH HAULER 03',  lat:3.5000, lng:72.8000, speed:5.5,  heading:320, course:320, type:30, flag:'MV', destination:'' },
    { mmsi:'419002222', name:'SUPPLY VESSEL',   lat:0.6200, lng:73.1100, speed:9.0,  heading:10,  course:10,  type:70, flag:'MV', destination:'MALE' },
    { mmsi:'419003333', name:'SAFARI QUEEN',    lat:4.3000, lng:73.3500, speed:14.0, heading:220, course:220, type:37, flag:'MV', destination:'ARI' },
  ];
}

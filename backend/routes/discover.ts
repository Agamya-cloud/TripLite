import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { SavedDestination } from "../models";

const router = Router();
const coordinates = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
});
const cache = new Map<string, { expires: number; value: any }>();
const getCached = (key: string) => {
  const item = cache.get(key);
  if (!item || item.expires < Date.now()) { cache.delete(key); return null; }
  return item.value;
};
const setCached = (key: string, value: any, ttl = 10 * 60 * 1000) => {
  if (cache.size > 300) cache.clear();
  cache.set(key, { value, expires: Date.now() + ttl });
  return value;
};
async function fetchJson(url: string, init?: RequestInit) {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(12000), headers: { "User-Agent": "TripLite travel discovery app", ...(init?.headers ?? {}) } });
  if (!response.ok) throw new Error(`Travel provider returned ${response.status}`);
  return response.json();
}

router.get("/geocode", (async (req, res) => {
  const parsed = z.string().trim().min(2).max(100).safeParse(req.query.q);
  if (!parsed.success) return res.status(400).json({ error: "Enter a destination with at least 2 characters." });
  const key = `geo:${parsed.data.toLowerCase()}`;
  try {
    const cached = getCached(key);
    if (cached) return res.json({ data: cached });
    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.search = new URLSearchParams({ name: parsed.data, count: "8", language: "en", format: "json" }).toString();
    const raw = await fetchJson(url.toString());
    const results = (raw.results ?? []).map((place: any) => ({
      id: String(place.id), name: place.name, country: place.country ?? "",
      admin1: place.admin1 ?? "", latitude: place.latitude, longitude: place.longitude,
      displayName: [place.name, place.admin1, place.country].filter(Boolean).join(", "),
    }));
    return res.json({ data: setCached(key, { results }, 60 * 60 * 1000) });
  } catch {
    return res.status(502).json({ error: "Destination search is temporarily unavailable. Please try again." });
  }
}) as RequestHandler);

router.get("/weather", (async (req, res) => {
  const parsed = coordinates.safeParse({ lat: req.query.lat, lon: req.query.lon });
  if (!parsed.success) return res.status(400).json({ error: "Valid destination coordinates are required." });
  const { lat, lon } = parsed.data;
  const key = `weather:${lat.toFixed(3)}:${lon.toFixed(3)}`;
  try {
    const cached = getCached(key);
    if (cached) return res.json({ data: cached });
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.search = new URLSearchParams({
      latitude: String(lat), longitude: String(lon), timezone: "auto",
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
      hourly: "temperature_2m,precipitation_probability,weather_code",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
      forecast_days: "7",
    }).toString();
    const weather = await fetchJson(url.toString());
    return res.json({ data: setCached(key, weather, 15 * 60 * 1000) });
  } catch {
    return res.status(502).json({ error: "Weather data is temporarily unavailable." });
  }
}) as RequestHandler);

router.get("/places", (async (req, res) => {
  const parsed = coordinates.safeParse({ lat: req.query.lat, lon: req.query.lon });
  const category = z.enum(["all", "attractions", "museums", "restaurants", "cafes", "beaches", "viewpoints", "parks", "galleries"]).safeParse(req.query.category ?? "all");
  if (!parsed.success || !category.success) return res.status(400).json({ error: "Invalid location or category." });
  const { lat, lon } = parsed.data;
  const key = `places:${lat.toFixed(3)}:${lon.toFixed(3)}:${category.data}`;
  try {
    const cached = getCached(key);
    if (cached) return res.json({ data: cached });
    const filters: Record<string, string[]> = {
      all: ['["tourism"~"attraction|museum|gallery|viewpoint"]','["amenity"~"restaurant|cafe"]','["natural"="beach"]','["leisure"="park"]'],
      attractions: ['["tourism"="attraction"]'], museums: ['["tourism"="museum"]'],
      restaurants: ['["amenity"="restaurant"]'], cafes: ['["amenity"="cafe"]'],
      beaches: ['["natural"="beach"]'], viewpoints: ['["tourism"="viewpoint"]'],
      parks: ['["leisure"="park"]'], galleries: ['["tourism"="gallery"]'],
    };
    const selectors = filters[category.data].flatMap((filter) =>
      ["node", "way", "relation"].map((kind) => `${kind}(around:6000,${lat},${lon})${filter};`),
    ).join("");
    const query = `[out:json][timeout:10];(${selectors});out center tags 60;`;
    const raw = await fetchJson("https://overpass-api.de/api/interpreter", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ data: query }) });
    const places = (raw.elements ?? []).map((item: any) => {
      const pLat = item.lat ?? item.center?.lat, pLon = item.lon ?? item.center?.lon, tags = item.tags ?? {};
      const name = tags.name ?? tags["name:en"];
      if (!name || !Number.isFinite(pLat) || !Number.isFinite(pLon)) return null;
      const type = tags.tourism ?? tags.amenity ?? tags.natural ?? tags.leisure ?? "place";
      const distanceKm = 6371 * 2 * Math.asin(Math.sqrt(Math.sin((pLat-lat)*Math.PI/360)**2 + Math.cos(lat*Math.PI/180)*Math.cos(pLat*Math.PI/180)*Math.sin((pLon-lon)*Math.PI/360)**2));
      return { id: `${item.type}-${item.id}`, name, category: type, latitude: pLat, longitude: pLon, distanceKm: Math.round(distanceKm*10)/10, address: [tags["addr:street"], tags["addr:city"]].filter(Boolean).join(", "), website: tags.website ?? null, osmUrl: `https://www.openstreetmap.org/${item.type}/${item.id}` };
    }).filter(Boolean).sort((a: any,b: any)=>a.distanceKm-b.distanceKm);
    return res.json({ data: setCached(key, { places }, 30 * 60 * 1000) });
  } catch {
    return res.status(502).json({ error: "Nearby places are temporarily unavailable. Please try again shortly." });
  }
}) as RequestHandler);

router.get("/saved", (async (req, res) => {
  const destinations = await SavedDestination.find({ userId: req.userId }).sort({ createdAt: -1 }).lean();
  return res.json({ data: { destinations } });
}) as RequestHandler);
router.post("/saved", (async (req, res) => {
  const parsed = z.object({ name: z.string().trim().min(1).max(100), country: z.string().trim().max(100).default(""), latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) }).strict().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Provide a valid destination to save." });
  const destination = await SavedDestination.findOneAndUpdate(
    { userId: req.userId, name: parsed.data.name, country: parsed.data.country },
    { $setOnInsert: { ...parsed.data, userId: req.userId } },
    { upsert: true, new: true, runValidators: true },
  );
  return res.status(201).json({ data: { destination } });
}) as RequestHandler);
router.delete("/saved/:id", (async (req, res) => {
  const deleted = await SavedDestination.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!deleted) return res.status(404).json({ error: "Saved destination not found." });
  return res.json({ data: { ok: true } });
}) as RequestHandler);
export default router;

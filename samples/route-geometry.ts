/**
 * Road geometry behind OKA's live delivery map.
 * Raw GPS points jump around and cut across buildings. These helpers snap the rider onto the road route,
 * measure what is left, and give the map a path to animate along. Pure functions, no map library needed.
 */

export type RidePoint = { lat: number; lng: number };

/** Distance in km between two points (haversine). */
export function kmBetween(a: RidePoint, b: RidePoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** Compass bearing from a to b in degrees (0 = north, 90 = east). */
export function bearing(a: RidePoint, b: RidePoint): number {
  const y = Math.sin(((b.lng - a.lng) * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180);
  const x = Math.cos((a.lat * Math.PI) / 180) * Math.sin((b.lat * Math.PI) / 180) - Math.sin((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.cos(((b.lng - a.lng) * Math.PI) / 180);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/* ---------------- roads: snap a GPS point onto the route, and walk along it ---------------- */

/** Metres per degree, good enough for city distances. */
const M_LAT = 111_320;
const mLng = (lat: number) => 111_320 * Math.cos((lat * Math.PI) / 180);

/** Closest point on the route to p: where it is, which segment, and how far p is from the road (m). */
export function snapToRoute(route: RidePoint[], p: RidePoint): { point: RidePoint; index: number; offM: number } | null {
  if (route.length < 2) return null;
  let best: { point: RidePoint; index: number; offM: number } | null = null;
  const kx = mLng(p.lat), ky = M_LAT;
  for (let i = 0; i < route.length - 1; i++) {
    const a = route[i], b = route[i + 1];
    const ax = (a.lng - p.lng) * kx, ay = (a.lat - p.lat) * ky, bx = (b.lng - p.lng) * kx, by = (b.lat - p.lat) * ky;
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
    const x = ax + t * dx, y = ay + t * dy;
    const d = Math.hypot(x, y);
    if (!best || d < best.offM) best = { point: { lat: a.lat + t * (b.lat - a.lat), lng: a.lng + t * (b.lng - a.lng) }, index: i, offM: d };
  }
  return best;
}

/** The road still ahead, from the snapped position to the end. */
export function routeAhead(route: RidePoint[], p: RidePoint): RidePoint[] {
  const s = snapToRoute(route, p);
  return s ? [s.point, ...route.slice(s.index + 1)] : route;
}

/** Road path from a to b along the route (both snapped), so movement follows bends instead of cutting across. */
export function pathAlong(route: RidePoint[], a: RidePoint, b: RidePoint): RidePoint[] {
  const sa = snapToRoute(route, a), sb = snapToRoute(route, b);
  if (!sa || !sb || sa.offM > 60 || sb.offM > 60 || sb.index < sa.index) return [a, b];
  return [sa.point, ...route.slice(sa.index + 1, sb.index + 1), sb.point];
}

/** Total length of a path in km. */
export function pathKm(path: RidePoint[]): number {
  let k = 0;
  for (let i = 1; i < path.length; i++) k += kmBetween(path[i - 1], path[i]);
  return k;
}

/** Point at fraction f (0–1) along a path, plus the direction of travel there. */
export function alongPath(path: RidePoint[], f: number): { point: RidePoint; heading: number | null } {
  if (path.length === 1) return { point: path[0], heading: null };
  const total = pathKm(path);
  let want = Math.max(0, Math.min(1, f)) * total;
  for (let i = 1; i < path.length; i++) {
    const seg = kmBetween(path[i - 1], path[i]);
    if (want <= seg || i === path.length - 1) {
      const t = seg ? Math.min(1, want / seg) : 1;
      const a = path[i - 1], b = path[i];
      return { point: { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t }, heading: seg > 0.002 ? bearing(a, b) : null };
    }
    want -= seg;
  }
  return { point: path[path.length - 1], heading: null };
}

/**
 * The road path to animate the marker along, from where it's drawn now to the new position:
 * follows the (road-snapped) trail so it turns corners instead of cutting across buildings.
 */
export function glidePath(trail: RidePoint[], from: RidePoint, to: RidePoint): RidePoint[] {
  if (!trail.length) return [from, to];
  const look = trail.slice(-40);
  let best = -1, bestKm = Infinity;
  for (let i = 0; i < look.length; i++) {
    const k = kmBetween(look[i], from);
    if (k < bestKm) {
      bestKm = k;
      best = i;
    }
  }
  if (best < 0 || bestKm > 0.15) return [from, to];
  const mid = look.slice(best + 1);
  const last = mid[mid.length - 1];
  return [from, ...mid, ...(last && kmBetween(last, to) < 0.002 ? [] : [to])];
}

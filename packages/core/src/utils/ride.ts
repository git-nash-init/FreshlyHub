/**
 * Motion for the delivery bike on the tracking map.
 *
 * The bike follows the drawn route the way a scooter would: it pulls away from rest, holds a cruising
 * speed, brakes before each corner, takes the corner at a speed its grip allows, and brakes to a stop
 * at the door. The whole trip is planned up front as a speed profile along the route, so where the bike
 * is depends only on how long ago it left. Opening the screen mid-ride shows it in the right place.
 *
 * Everything here is plain arithmetic with no React, so the app and the website share it.
 */

export interface RidePoint {
  x: number;
  y: number;
}

export interface RideRoute {
  /** SVG path of the centre line, with the corners rounded. */
  d: string;
  /** Length in map units. */
  length: number;
  /** Distance between samples. */
  step: number;
  xs: number[];
  ys: number[];
  /** Direction of travel in radians. 0 points right, and angles grow clockwise because y runs down. */
  headings: number[];
  /** Signed curvature (1 / turn radius). Positive turns clockwise on screen. */
  curvatures: number[];
}

export interface RidePlan {
  route: RideRoute;
  /** First and last sample of the trip. */
  first: number;
  last: number;
  /** Speed at each sample from first to last, in map units per second. */
  speeds: number[];
  /** Time at which each sample is reached, in seconds from departure. */
  times: number[];
  /** Total trip time in seconds. */
  duration: number;
  cruise: number;
  /** Sideways acceleration the bike takes corners at; used to scale the lean. */
  grip: number;
}

export interface RideState {
  x: number;
  y: number;
  /** Radians, same convention as RideRoute.headings. */
  heading: number;
  /** Map units per second. */
  speed: number;
  /** Distance along the route in map units. */
  distance: number;
  /** -1 to 1: how hard the bike leans into the turn. Positive leans to the rider's right. */
  lean: number;
  /** -1 to 1: how far the front wheel is turned. Positive steers right. */
  steer: number;
  /** 0 to 1: how hard the bike is braking. Lights the tail light. */
  braking: number;
  moving: boolean;
}

/** Corner radius that counts as an ordinary street corner when working out cornering speed. */
const STREET_CORNER = 10;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const round = (value: number) => Math.round(value * 100) / 100;

type Piece =
  | { kind: 'line'; x: number; y: number; dx: number; dy: number; length: number; heading: number }
  | { kind: 'arc'; cx: number; cy: number; r: number; from: number; sweep: number; length: number; heading: number };

/**
 * Turns a list of street points into a route with rounded corners, sampled every `step` map units.
 * `cornerRadius` is the widest a corner may be; short legs get tighter corners.
 */
export function buildRoute(points: RidePoint[], cornerRadius = STREET_CORNER, step = 0.5): RideRoute {
  // Drop points that sit on top of the previous one: they would make zero-length legs.
  const pts: RidePoint[] = [];
  for (const p of points) {
    const prev = pts[pts.length - 1];
    if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 2) pts.push(p);
  }
  if (pts.length < 2) {
    const p = pts[0] ?? { x: 0, y: 0 };
    return { d: `M${round(p.x)} ${round(p.y)}`, length: 0, step, xs: [p.x], ys: [p.y], headings: [0], curvatures: [0] };
  }

  const pieces: Piece[] = [];
  let d = `M${round(pts[0].x)} ${round(pts[0].y)}`;
  let cursor = pts[0];
  let heading = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);

  const line = (to: RidePoint) => {
    const length = Math.hypot(to.x - cursor.x, to.y - cursor.y);
    if (length > 0.001) {
      pieces.push({ kind: 'line', x: cursor.x, y: cursor.y, dx: (to.x - cursor.x) / length, dy: (to.y - cursor.y) / length, length, heading });
      d += `L${round(to.x)} ${round(to.y)}`;
    }
    cursor = to;
  };

  for (let i = 1; i < pts.length - 1; i += 1) {
    const before = pts[i - 1];
    const at = pts[i];
    const after = pts[i + 1];
    const inLen = Math.hypot(at.x - before.x, at.y - before.y);
    const outLen = Math.hypot(after.x - at.x, after.y - at.y);
    const ux = (at.x - before.x) / inLen;
    const uy = (at.y - before.y) / inLen;
    const wx = (after.x - at.x) / outLen;
    const wy = (after.y - at.y) / outLen;
    const cross = ux * wy - uy * wx;
    const turn = Math.atan2(cross, ux * wx + uy * wy);
    if (Math.abs(turn) < 0.01) {
      line(at);
      continue;
    }
    const tan = Math.tan(Math.abs(turn) / 2);
    // The corner may use at most 45% of either leg, so two corners never overlap.
    const tangent = Math.min(cornerRadius * tan, inLen * 0.45, outLen * 0.45);
    const r = tangent / tan;
    const side = turn > 0 ? 1 : -1;
    const start = { x: at.x - ux * tangent, y: at.y - uy * tangent };
    const end = { x: at.x + wx * tangent, y: at.y + wy * tangent };
    line(start);
    const cx = start.x - uy * side * r;
    const cy = start.y + ux * side * r;
    pieces.push({ kind: 'arc', cx, cy, r, from: Math.atan2(start.y - cy, start.x - cx), sweep: turn, length: r * Math.abs(turn), heading });
    d += `A${round(r)} ${round(r)} 0 0 ${side > 0 ? 1 : 0} ${round(end.x)} ${round(end.y)}`;
    heading += turn;
    cursor = end;
  }
  line(pts[pts.length - 1]);

  const length = pieces.reduce((sum, piece) => sum + piece.length, 0);
  const count = Math.max(2, Math.ceil(length / step) + 1);
  const xs: number[] = [];
  const ys: number[] = [];
  const headings: number[] = [];
  const raw: number[] = [];
  let index = 0;
  let pieceStart = 0;
  for (let i = 0; i < count; i += 1) {
    const s = Math.min(length, i * step);
    while (index < pieces.length - 1 && s > pieceStart + pieces[index].length) {
      pieceStart += pieces[index].length;
      index += 1;
    }
    const piece = pieces[index];
    const along = clamp(s - pieceStart, 0, piece.length);
    if (piece.kind === 'line') {
      xs.push(piece.x + piece.dx * along);
      ys.push(piece.y + piece.dy * along);
      headings.push(piece.heading);
      raw.push(0);
    } else {
      const angle = piece.from + (piece.sweep * along) / piece.length;
      xs.push(piece.cx + piece.r * Math.cos(angle));
      ys.push(piece.cy + piece.r * Math.sin(angle));
      headings.push(piece.heading + (piece.sweep * along) / piece.length);
      raw.push((piece.sweep > 0 ? 1 : -1) / piece.r);
    }
  }

  // A rider eases into and out of a turn. Averaging the curvature over a few map units gives that
  // gradual lean and steer instead of a snap at the start of each corner.
  const reach = Math.max(1, Math.round(3 / step));
  const curvatures = raw.map((_, i) => {
    let sum = 0;
    let n = 0;
    for (let j = Math.max(0, i - reach); j <= Math.min(count - 1, i + reach); j += 1) {
      sum += raw[j];
      n += 1;
    }
    return sum / n;
  });

  return { d, length, step, xs, ys, headings, curvatures };
}

/** Time the trip takes with a given cruising speed; also fills in the speed at each sample. */
function profile(route: RideRoute, first: number, last: number, cruise: number, accel: number, brake: number, grip: number) {
  const n = last - first;
  const ds = route.step;
  const speeds = new Array<number>(n + 1);
  for (let i = 0; i <= n; i += 1) {
    const k = Math.abs(route.curvatures[first + i]);
    speeds[i] = k > 1e-6 ? Math.min(cruise, Math.sqrt(grip / k)) : cruise;
  }
  // Pull away from rest: speed can only grow as fast as the engine allows.
  speeds[0] = 0;
  for (let i = 1; i <= n; i += 1) speeds[i] = Math.min(speeds[i], Math.sqrt(speeds[i - 1] ** 2 + 2 * accel * ds));
  // Brake in time for every corner and for the stop at the end.
  speeds[n] = 0;
  for (let i = n - 1; i >= 0; i -= 1) speeds[i] = Math.min(speeds[i], Math.sqrt(speeds[i + 1] ** 2 + 2 * brake * ds));
  const times = new Array<number>(n + 1);
  times[0] = 0;
  for (let i = 0; i < n; i += 1) times[i + 1] = times[i] + (2 * ds) / (speeds[i] + speeds[i + 1]);
  return { speeds, times, duration: times[n] };
}

/**
 * Plans a trip along the route that takes `duration` seconds, starting `from` map units into the route
 * and stopping at `to`. The cruising speed is chosen so the bike arrives on time.
 */
export function planRide(route: RideRoute, options: { duration: number; from?: number; to?: number }): RidePlan {
  const lastSample = route.xs.length - 1;
  const first = clamp(Math.round((options.from ?? 0) / route.step), 0, lastSample);
  const last = clamp(Math.round((options.to ?? route.length) / route.step), first, lastSample);
  const distance = (last - first) * route.step;
  const duration = Math.max(1, options.duration);
  if (last === first) return { route, first, last, speeds: [0], times: [0], duration: 0, cruise: 0, grip: 1 };

  // Sized from the average speed the trip needs, so the bike behaves the same on any map scale:
  // about three seconds to reach that speed, about two to stop from it, and half of it round a street corner.
  const average = distance / duration;
  const accel = average / 3;
  const brake = average / 2;
  const grip = (average * 0.5) ** 2 / STREET_CORNER;

  let slow = average;
  let fast = average * 8;
  for (let i = 0; i < 28; i += 1) {
    const mid = (slow + fast) / 2;
    if (profile(route, first, last, mid, accel, brake, grip).duration > duration) slow = mid;
    else fast = mid;
  }
  const cruise = (slow + fast) / 2;
  return { route, first, last, cruise, grip, ...profile(route, first, last, cruise, accel, brake, grip) };
}

/** Where the bike is, and how it is moving, `elapsed` seconds after it left. Before 0 it waits at the start. */
export function rideAt(plan: RidePlan, elapsed: number): RideState {
  const { route, first, last, speeds, times } = plan;
  const n = last - first;
  const still = (sample: number): RideState => ({
    x: route.xs[sample],
    y: route.ys[sample],
    heading: route.headings[sample],
    speed: 0,
    distance: sample * route.step,
    lean: 0,
    steer: 0,
    braking: 0,
    moving: false,
  });
  if (n === 0 || !(elapsed > 0)) return still(first);
  if (elapsed >= plan.duration) return still(last);

  // Find the pair of samples the bike is between.
  let lo = 0;
  let hi = n;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (times[mid] <= elapsed) lo = mid;
    else hi = mid;
  }
  const span = times[lo + 1] - times[lo];
  const t = span > 0 ? (elapsed - times[lo]) / span : 0;
  const v0 = speeds[lo];
  const v1 = speeds[lo + 1];
  // Speed changes steadily between two samples, so distance follows the usual s = ut + at²/2.
  const f = v0 + v1 > 0 ? (v0 * t + 0.5 * (v1 - v0) * t * t) / ((v0 + v1) / 2) : t;
  const a = first + lo;
  const mix = (values: number[]) => values[a] + (values[a + 1] - values[a]) * f;
  const speed = v0 + (v1 - v0) * t;
  const curvature = mix(route.curvatures);
  const acceleration = span > 0 ? (v1 - v0) / span : 0;
  return {
    x: mix(route.xs),
    y: mix(route.ys),
    heading: mix(route.headings),
    speed,
    distance: (a + f) * route.step,
    // Lean follows sideways force (speed squared over turn radius), measured against what the tyres allow.
    lean: clamp((speed * speed * curvature) / plan.grip, -1, 1),
    steer: clamp(curvature * STREET_CORNER, -1, 1),
    braking: clamp(-acceleration / (plan.cruise / 2 || 1), 0, 1),
    moving: speed > 0.01,
  };
}

/**
 * The bike drawing, shared by the app and the website. It is drawn pointing up inside a box that runs
 * from (-20, -28) to (20, 28), with the midpoint between the wheels at (0, 0).
 */
export const BIKE_ART = {
  viewBox: '-20 -28 40 56',
  width: 40,
  height: 56,
  /** Point the front wheel turns around. */
  steerPivot: { x: 0, y: -17 },
  colors: {
    tyre: '#161A18',
    body: '#2B302D',
    outline: '#FFFFFF',
    seat: '#161A18',
    headlight: '#FFE9A8',
    mirror: '#9AA39D',
    jacket: '#0C8346',
    jacketEdge: '#085C31',
    trousers: '#1F2421',
    helmet: '#FFC83D',
    helmetEdge: '#C9971C',
    visor: '#1F2421',
    box: '#FFFFFF',
    boxEdge: '#1F2421',
    leaf: '#0C8346',
    seed: '#FFC83D',
    brake: '#E5484D',
  },
  rearWheel: { x: -2.6, y: 12, width: 5.2, height: 11, rx: 2.4 },
  frontWheel: { x: -2.3, y: -23, width: 4.6, height: 11, rx: 2.2 },
  body: 'M-4.5 -15Q0 -19.5 4.5 -15L5.6 -8L6.6 -4V8Q6.6 12 5 14H-5Q-6.6 12 -6.6 8V-4L-5.6 -8Z',
  headlight: { cx: 0, cy: -16.4, rx: 2.3, ry: 1.1 },
  handlebar: 'M-9.5 -11.5H9.5',
  mirrors: [
    { cx: -9.6, cy: -13.4, r: 1.3 },
    { cx: 9.6, cy: -13.4, r: 1.3 },
  ],
  seat: { x: -4.2, y: -1, width: 8.4, height: 9, rx: 3.5 },
  knees: [
    { cx: -5.4, cy: -4, rx: 2, ry: 3.3 },
    { cx: 5.4, cy: -4, rx: 2, ry: 3.3 },
  ],
  arms: 'M-6 -1L-8.7 -10.8M6 -1L8.7 -10.8',
  hands: [
    { cx: -8.8, cy: -11.4, r: 1.6 },
    { cx: 8.8, cy: -11.4, r: 1.6 },
  ],
  torso: { cx: 0, cy: 0.6, rx: 7.6, ry: 4.8 },
  helmet: { cx: 0, cy: -3.2, r: 4.7 },
  visor: 'M-3.5 -5.7Q0 -8.9 3.5 -5.7Q0 -7 -3.5 -5.7Z',
  box: { x: -8, y: 7.5, width: 16, height: 15, rx: 2.6 },
  /** The FreshlyHub leaves, small, on the lid of the box. */
  leaves: 'M0 9.6C1.7 11.4 1.7 14 0 15.6C-1.7 14 -1.7 11.4 0 9.6ZM-5 11.2C-2.8 11.5 -1 13.3 -1 16.4C-3.6 16.2 -5.2 14.1 -5 11.2ZM5 11.2C2.8 11.5 1 13.3 1 16.4C3.6 16.2 5.2 14.1 5 11.2Z',
  seed: { cx: 0, cy: 18.6, r: 1 },
  brakeLight: { x: -3.2, y: 22.9, width: 6.4, height: 1.7, rx: 0.85 },
} as const;

/** How far the rider and box shift sideways at full lean, in drawing units. */
export const BIKE_LEAN_SHIFT = 2.2;
/** How far the front wheel turns at full steer, in degrees. */
export const BIKE_STEER_DEGREES = 26;

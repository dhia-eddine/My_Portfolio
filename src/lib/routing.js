import { seeded } from "./random.js";

/**
 * The route planner behind the snowplow demo.
 *
 * A small street network, shortest paths along it, and a planner that orders
 * the visits and drops properties when the shift is too short to serve them.
 */

export const MAP = { width: 960, height: 600 };

/** One map unit in kilometres. The town is about 5 km across. */
export const KM_PER_UNIT = 5 / MAP.width;
const DRIVE_KMH = 28;
export const SERVICE_MINUTES = 11;

export const driveMinutes = (units) =>
  ((units * KM_PER_UNIT) / DRIVE_KMH) * 60;

/** A slightly crooked grid with a few blocks merged, so it reads as a town. */
export const buildStreets = (seed = 11, columns = 9, rows = 6) => {
  const random = seeded(seed);
  const nodes = [];
  const edges = [];
  const at = (c, r) => r * columns + c;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      nodes.push({
        x: 40 + (c * (MAP.width - 80)) / (columns - 1) + (random() - 0.5) * 38,
        y: 40 + (r * (MAP.height - 80)) / (rows - 1) + (random() - 0.5) * 34,
      });
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const border = r === 0 || r === rows - 1 || c === 0 || c === columns - 1;
      if (c < columns - 1 && (border || random() > 0.2))
        edges.push([at(c, r), at(c + 1, r)]);
      if (r < rows - 1 && (border || random() > 0.2))
        edges.push([at(c, r), at(c, r + 1)]);
    }
  }
  // One avenue cutting across the grid.
  edges.push([at(1, 4), at(2, 3)], [at(2, 3), at(3, 2)], [at(3, 2), at(4, 1)]);

  const links = nodes.map(() => []);
  edges.forEach(([from, to], index) => {
    const length = Math.hypot(
      nodes[from].x - nodes[to].x,
      nodes[from].y - nodes[to].y,
    );
    links[from].push({ to, length, index });
    links[to].push({ to: from, length, index });
  });
  return { nodes, edges, links };
};

/** Closest place on any street to a free point. */
export const snapToStreet = (streets, { x, y }) => {
  let best = null;
  streets.edges.forEach(([from, to], edge) => {
    const a = streets.nodes[from];
    const b = streets.nodes[to];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const raw = ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy);
    // Stay off the corners so a stop always belongs to one street.
    const t = Math.min(0.92, Math.max(0.08, raw));
    const px = a.x + dx * t;
    const py = a.y + dy * t;
    const distance = Math.hypot(px - x, py - y);
    if (!best || distance < best.distance)
      best = { edge, t, x: px, y: py, distance };
  });
  return { edge: best.edge, t: best.t, x: best.x, y: best.y };
};

const edgeEnds = (streets, place) => {
  const [from, to] = streets.edges[place.edge];
  return [from, to].map((node) => ({
    node,
    length: Math.hypot(
      streets.nodes[node].x - place.x,
      streets.nodes[node].y - place.y,
    ),
  }));
};

/** Dijkstra from a place on a street to every corner. */
const explore = (streets, place) => {
  const cost = streets.nodes.map(() => Infinity);
  const previous = streets.nodes.map(() => -1);
  const done = streets.nodes.map(() => false);
  edgeEnds(streets, place).forEach(({ node, length }) => {
    cost[node] = length;
  });

  for (;;) {
    let current = -1;
    cost.forEach((value, node) => {
      if (!done[node] && value < Infinity && (current < 0 || value < cost[current]))
        current = node;
    });
    if (current < 0) break;
    done[current] = true;
    streets.links[current].forEach(({ to, length }) => {
      if (cost[current] + length < cost[to]) {
        cost[to] = cost[current] + length;
        previous[to] = current;
      }
    });
  }
  return { cost, previous };
};

/** Shortest drive between two places: its length and the points along it. */
const connect = (streets, from, to, explored) => {
  if (from.edge === to.edge) {
    return {
      length: Math.hypot(from.x - to.x, from.y - to.y),
      points: [from, to],
    };
  }
  const [near, far] = edgeEnds(streets, to).map((end) => ({
    ...end,
    total: explored.cost[end.node] + end.length,
  }));
  const last = near.total <= far.total ? near : far;
  const corners = [];
  for (let node = last.node; node >= 0; node = explored.previous[node])
    corners.unshift(streets.nodes[node]);
  return { length: last.total, points: [from, ...corners, to] };
};

const tourLength = (order, drives) => {
  let total = 0;
  let at = 0;
  for (const stop of order) {
    total += drives[at][stop].length;
    at = stop;
  }
  return total + drives[at][0].length;
};

/** Nearest neighbour to start, then 2-opt and relocation until nothing improves. */
const bestOrder = (stops, drives) => {
  const left = new Set(stops);
  let order = [];
  let at = 0;
  while (left.size) {
    let next = null;
    left.forEach((stop) => {
      if (next === null || drives[at][stop].length < drives[at][next].length)
        next = stop;
    });
    order.push(next);
    left.delete(next);
    at = next;
  }

  let length = tourLength(order, drives);
  const attempt = (candidate) => {
    const candidateLength = tourLength(candidate, drives);
    if (candidateLength >= length - 1e-6) return false;
    order = candidate;
    length = candidateLength;
    return true;
  };

  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < order.length; i++) {
      for (let j = 0; j < order.length; j++) {
        if (i === j) continue;
        if (i < j) {
          const reversed = [
            ...order.slice(0, i),
            ...order.slice(i, j + 1).reverse(),
            ...order.slice(j + 1),
          ];
          if (attempt(reversed)) improved = true;
        }
        const moved = order.filter((_, k) => k !== i);
        moved.splice(j, 0, order[i]);
        if (attempt(moved)) improved = true;
      }
    }
  }
  return { order, length };
};

const minutesFor = (length, count) =>
  driveMinutes(length) + count * SERVICE_MINUTES;

/**
 * Plan a shift. `places[0]` is the depot, the rest are properties.
 * Returns the visiting order, the properties that do not fit, and the drive.
 */
export const planRoute = (streets, places, shiftMinutes) => {
  const drives = places.map((from) => {
    const explored = explore(streets, from);
    return places.map((to) => connect(streets, from, to, explored));
  });

  let stops = places.map((_, i) => i).slice(1);
  let { order, length } = bestOrder(stops, drives);
  const skipped = [];

  while (stops.length && minutesFor(length, stops.length) > shiftMinutes) {
    // Leave out the property whose absence shortens the day most.
    let drop = null;
    let saved = -Infinity;
    order.forEach((stop, i) => {
      const before = i === 0 ? 0 : order[i - 1];
      const after = i === order.length - 1 ? 0 : order[i + 1];
      const saving =
        drives[before][stop].length +
        drives[stop][after].length -
        drives[before][after].length;
      if (saving > saved) {
        saved = saving;
        drop = stop;
      }
    });
    skipped.push(drop);
    stops = stops.filter((stop) => stop !== drop);
    ({ order, length } = bestOrder(stops, drives));
  }

  // What dropped out early may fit now that others have gone too.
  for (;;) {
    let best = null;
    skipped.forEach((stop) => {
      const tried = [...stops, stop].sort((a, b) => a - b);
      const plan = bestOrder(tried, drives);
      if (
        minutesFor(plan.length, tried.length) <= shiftMinutes &&
        (!best || plan.length < best.length)
      )
        best = { ...plan, stop, stops: tried };
    });
    if (!best) break;
    skipped.splice(skipped.indexOf(best.stop), 1);
    ({ order, length, stops } = best);
  }

  const path = [];
  let at = 0;
  [...order, 0].forEach((stop) => {
    if (order.length) path.push(...drives[at][stop].points.slice(path.length ? 1 : 0));
    at = stop;
  });

  return {
    order,
    skipped,
    path: path.map(({ x, y }) => ({ x, y })),
    kilometres: length * KM_PER_UNIT,
    minutes: minutesFor(length, order.length),
  };
};

/** A depot and `count` properties scattered along the streets, kept apart. */
export const scatterPlaces = (streets, count, seed) => {
  const random = seeded(seed);
  const places = [
    snapToStreet(streets, { x: MAP.width * 0.5, y: MAP.height * 0.52 }),
  ];
  let attempts = 0;
  while (places.length <= count && attempts++ < 600) {
    const place = snapToStreet(streets, {
      x: 50 + random() * (MAP.width - 100),
      y: 60 + random() * (MAP.height - 120),
    });
    const clear = places.every(
      (other) => Math.hypot(other.x - place.x, other.y - place.y) > 86,
    );
    if (clear) places.push(place);
  }
  return places;
};

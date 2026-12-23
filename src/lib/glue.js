/**
 * The glue behind the spray demo: a gear seen from above, a gun that lays down
 * a round, bell-shaped patch, and the wet film that builds up. Sizes are in
 * millimetres, film in micrometres.
 */

export const VIEW = { width: 432, height: 270 };
export const TARGET = 120; // film the job asks for
export const FAN = 21; // radius of the patch the gun covers
const FLOW = 500; // cubic millimetres of glue a second, so half a millilitre
const LANDS = 0.85; // the rest is lost as mist
const CELL = 2;
const COLUMNS = VIEW.width / CELL;
const ROWS = VIEW.height / CELL;

/** Radii of the gear. */
export const GEAR = { x: 216, y: 135, teeth: 24, tip: 100, root: 88, rim: 74, hub: 30, bore: 15 };

/** Distance to the edge of the gear in one direction: teeth with sloped sides. */
const edgeAt = (angle) => {
  const turn = ((angle / (2 * Math.PI)) * GEAR.teeth + GEAR.teeth) % 1;
  const off = Math.abs(turn - 0.5) * 2; // 0 in the middle of a tooth, 1 between two
  const height = Math.min(1, Math.max(0, (0.66 - off) / 0.24));
  return GEAR.root + (GEAR.tip - GEAR.root) * height;
};

export const isGear = (x, y) => {
  const dx = x - GEAR.x;
  const dy = y - GEAR.y;
  const distance = Math.hypot(dx, dy);
  return distance >= GEAR.bore && distance <= edgeAt(Math.atan2(dy, dx));
};

/** The outline as an SVG path. */
export const gearPath = () => {
  const steps = GEAR.teeth * 12;
  const points = Array.from({ length: steps }, (_, i) => {
    const angle = (i / steps) * 2 * Math.PI;
    const radius = edgeAt(angle);
    return `${(GEAR.x + radius * Math.cos(angle)).toFixed(1)} ${(GEAR.y + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
};

const middle = (i) => (i + 0.5) * CELL;
const gearCells = [];
for (let row = 0; row < ROWS; row++)
  for (let column = 0; column < COLUMNS; column++)
    if (isGear(middle(column), middle(row))) gearCells.push(row * COLUMNS + column);

// The patch is a bell curve cut at its edge. This makes its volume add up.
const BELL = ((Math.PI * FAN * FAN) / 2) * (1 - Math.exp(-2));

export const createFilm = () => {
  const film = new Float32Array(COLUMNS * ROWS);
  let seconds = 0;

  const dab = (x, y, time) => {
    const peak = ((FLOW * time * LANDS) / BELL) * 1000;
    const from = (value) => Math.max(0, Math.floor((value - FAN) / CELL));
    const lastRow = Math.min(ROWS - 1, Math.floor((y + FAN) / CELL));
    const lastColumn = Math.min(COLUMNS - 1, Math.floor((x + FAN) / CELL));
    for (let row = from(y); row <= lastRow; row++)
      for (let column = from(x); column <= lastColumn; column++) {
        const dx = middle(column) - x;
        const dy = middle(row) - y;
        const near = (dx * dx + dy * dy) / (FAN * FAN);
        if (near <= 1) film[row * COLUMNS + column] += peak * Math.exp(-2 * near);
      }
  };

  return {
    film,
    columns: COLUMNS,
    rows: ROWS,
    /** Spray along a straight line, in steps small enough to leave no gaps. */
    spray(from, to, time) {
      const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 4));
      for (let i = 1; i <= steps; i++)
        dab(
          from.x + ((to.x - from.x) * i) / steps,
          from.y + ((to.y - from.y) * i) / steps,
          time / steps,
        );
      seconds += time;
    },
    clear() {
      film.fill(0);
      seconds = 0;
    },
    stats() {
      let covered = 0;
      let thick = 0;
      let sum = 0;
      for (const cell of gearCells) {
        if (film[cell] < TARGET / 2) continue;
        covered++;
        sum += film[cell];
        if (film[cell] > TARGET * 2) thick++;
      }
      return {
        seconds,
        used: (FLOW * seconds) / 1000, // millilitres
        coverage: covered / gearCells.length, // with at least half the target
        thick: thick / gearCells.length, // with more than twice the target
        average: covered ? sum / covered : 0,
      };
    },
  };
};

/** Back and forth over the gear, at the pace that lays down the target film. */
const ROW = 20;
const corners = [];
for (let y = GEAR.y - GEAR.tip + ROW / 2, i = 0; y < GEAR.y + GEAR.tip; y += ROW, i++) {
  const half = Math.sqrt(GEAR.tip ** 2 - (y - GEAR.y) ** 2) * (i % 2 ? -1 : 1);
  corners.push({ x: GEAR.x - half, y }, { x: GEAR.x + half, y });
}
export const PACE = (FLOW * LANDS * 1000) / (ROW * TARGET); // millimetres a second

const reached = [0];
corners.slice(1).forEach(({ x, y }, i) => {
  reached.push(reached[i] + Math.hypot(x - corners[i].x, y - corners[i].y));
});
export const PLANNED_SECONDS = reached.at(-1) / PACE;

/** Where the planner's gun is after some seconds. */
export const plannedAt = (seconds) => {
  const distance = Math.min(reached.at(-1), Math.max(0, seconds * PACE));
  const i = Math.max(1, reached.findIndex((length) => length >= distance));
  const part = (distance - reached[i - 1]) / (reached[i] - reached[i - 1]);
  return {
    x: corners[i - 1].x + (corners[i].x - corners[i - 1].x) * part,
    y: corners[i - 1].y + (corners[i].y - corners[i - 1].y) * part,
  };
};

/** The planner's job, from one moment to another. */
export const sprayPlanned = (film, from, to) => {
  const end = Math.min(to, PLANNED_SECONDS);
  const steps = Math.max(1, Math.ceil((end - from) * 60));
  const step = (end - from) / steps;
  for (let i = 0; i < steps; i++)
    film.spray(plannedAt(from + i * step), plannedAt(from + (i + 1) * step), step);
};

let planned = null;
/** What the planner needs for the whole gear. Worked out once. */
export const plannedStats = () => {
  if (!planned) {
    const film = createFilm();
    sprayPlanned(film, 0, PLANNED_SECONDS);
    planned = film.stats();
  }
  return planned;
};

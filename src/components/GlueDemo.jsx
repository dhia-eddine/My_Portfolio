import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createFilm,
  FAN,
  GEAR,
  gearPath,
  PLANNED_SECONDS,
  plannedAt,
  plannedStats,
  sprayPlanned,
  PACE,
  TARGET,
  VIEW,
} from "../lib/glue";

const outline = gearPath();
const planner = plannedStats();
const viewBox = `0 0 ${VIEW.width} ${VIEW.height}`;
const HOME = { x: 372, y: 64 };
const STEP = 10; // millimetres the arrow keys move the gun

/** Film to colour: thin and see-through, amber on target, dark red when it would run. */
const paint = (image, film) => {
  const { data } = image;
  for (let i = 0; i < film.length; i++) {
    const amount = film[i] / TARGET;
    const thick = Math.min(1, Math.max(0, (amount - 1.5) / 1.2));
    data[i * 4] = 255 - 75 * thick;
    data[i * 4 + 1] = 170 - 132 * thick;
    data[i * 4 + 2] = 28;
    data[i * 4 + 3] = 235 * Math.min(1, amount / 0.8);
  }
};

const percent = (share) => `${Math.floor(share * 100 + 0.05)}%`;

/** What to tell someone who just let go of the gun. */
const verdict = ({ used, coverage, thick }) => {
  if (coverage >= 0.97) {
    const extra = used - planner.used;
    if (thick > 0.2) return "Covered, but thick enough to run in places.";
    if (extra <= 0.25) return "Covered, and as thrifty as the planner. Well done.";
    return `Covered, with ${extra.toFixed(1)} ml more glue than the planner.`;
  }
  if (thick > 0.2) return "The dark red parts are too thick. Move faster.";
  return `${100 - Math.floor(coverage * 100 + 0.05)}% of the gear is still bare.`;
};

const rows = [
  ["Covered", (stats) => percent(stats.coverage)],
  ["Glue", (stats) => `${stats.used.toFixed(1)} ml`],
  ["Film", (stats) => `${Math.round(stats.average)} µm`],
  ["Time", (stats) => `${stats.seconds.toFixed(0)} s`],
];

const GlueDemo = () => {
  const frame = useRef(null);
  const canvas = useRef(null);
  const arm = useRef(null);
  const patch = useRef(null);
  const film = useMemo(createFilm, []);
  // The planner goes first, then it is the visitor's turn.
  const [byHand, setByHand] = useState(false);
  const [stats, setStats] = useState(null);
  const [message, setMessage] = useState("The planner is covering the gear.");
  // What the animation loop reads: it runs outside React.
  const gun = useRef({ ...HOME, on: false, keys: false, planned: null, last: HOME });

  const draw = useCallback(() => {
    const context = canvas.current.getContext("2d");
    const image = context.createImageData(film.columns, film.rows);
    paint(image, film.film);
    context.putImageData(image, 0, 0);
  }, [film]);

  const place = useCallback(({ x, y }) => {
    Object.assign(gun.current, { x, y });
    // The arm reaches in from above the picture and turns a little as it moves.
    const angle = (Math.atan2(x - 300, y + 420) * -180) / Math.PI;
    const at = `translate(${x.toFixed(1)} ${y.toFixed(1)})`;
    arm.current.setAttribute("transform", `${at} rotate(${angle.toFixed(1)})`);
    patch.current.setAttribute("transform", at);
  }, []);

  /** Turns the gun on or off. With the keys, glue only flows while it moves. */
  const squeeze = useCallback((on, keys = false) => {
    gun.current.on = on && !keys;
    gun.current.keys = on && keys;
    patch.current.style.opacity = on ? 1 : 0;
  }, []);

  const startPlanner = useCallback(() => {
    film.clear();
    setByHand(false);
    setStats(null);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sprayPlanned(film, 0, PLANNED_SECONDS);
      gun.current.planned = null;
      setMessage("Covered by the planner. Now try it by hand.");
    } else {
      gun.current.planned = 0;
      squeeze(true);
      setMessage("The planner is covering the gear.");
    }
    draw();
  }, [draw, film, squeeze]);

  useEffect(() => {
    place(HOME);
    startPlanner();
    let raf = 0;
    let last = 0;
    let shown = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const elapsed = Math.min(0.05, (now - last) / 1000);
      last = now;
      const state = gun.current;
      if (state.planned !== null) {
        const next = state.planned + elapsed;
        sprayPlanned(film, state.planned, next);
        place(plannedAt(next));
        state.planned = next;
        if (next >= PLANNED_SECONDS) {
          state.planned = null;
          squeeze(false);
          place(HOME);
          setMessage("Your turn. Hold and drag over the gear.");
        }
        draw();
      } else if (state.on) {
        film.spray(state.last, state, elapsed);
        state.last = { x: state.x, y: state.y };
        draw();
        if (now - shown > 120) {
          shown = now;
          setStats(film.stats());
        }
      }
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    });
    seen.observe(frame.current);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [draw, film, place, squeeze, startPlanner]);

  const clean = () => {
    gun.current.planned = null;
    squeeze(false);
    film.clear();
    draw();
    setByHand(true);
    setStats(null);
    setMessage("Hold and drag over the gear.");
  };

  /** Taking the gun wipes what the planner did, so the score is only yours. */
  const take = () => {
    if (!byHand) clean();
  };

  const release = () => {
    if (!gun.current.on || gun.current.planned !== null) return;
    squeeze(false);
    const result = film.stats();
    setStats(result);
    setMessage(verdict(result));
  };

  const toView = (event) => {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      frame.current.getScreenCTM().inverse(),
    );
    return { x: point.x, y: point.y };
  };

  const onKeyDown = (event) => {
    const move = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
    }[event.key];
    if (event.key !== " " && !move) return;
    event.preventDefault();
    take();
    const { on, keys, x, y } = gun.current;
    if (!move) {
      if (event.repeat) return;
      squeeze(!keys, true);
      if (keys) setMessage(verdict(film.stats()));
      return;
    }
    if (on) return; // the pointer has the gun
    const next = {
      x: Math.min(VIEW.width, Math.max(0, x + move[0])),
      y: Math.min(VIEW.height, Math.max(0, y + move[1])),
    };
    if (keys) {
      film.spray({ x, y }, next, STEP / PACE);
      draw();
      setStats(film.stats());
    }
    place(next);
  };

  return (
    <div className="demo grid overflow-hidden rounded-xl border border-line bg-surface lg:grid-cols-[1fr_20rem]">
      <div
        className="glue-stage relative aspect-square select-none sm:aspect-[8/5]"
        role="application"
        aria-label="A gear seen from above, with a glue gun over it"
        aria-describedby="glue-keys"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerMove={(event) => {
          if (gun.current.planned === null) place(toView(event));
        }}
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.target.closest(".glue-part")) return;
          event.target.setPointerCapture(event.pointerId);
          take();
          place(toView(event));
          gun.current.last = toView(event);
          squeeze(true);
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" className="glue-layer" aria-hidden="true">
          <defs>
            <pattern id="bench" width="27" height="27" patternUnits="userSpaceOnUse">
              <path d="M27 0H0V27" fill="none" style={{ stroke: "rgb(var(--map-kerb))" }} strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#bench)" />
          <rect x="96" y="15" width="240" height="240" rx="10" style={{ fill: "rgb(var(--map-roof))", stroke: "rgb(var(--map-kerb))" }} />
          <path d={outline} style={{ fill: "rgb(var(--map-snow))" }} />
        </svg>
        <canvas ref={canvas} width={film.columns} height={film.rows} className="glue-layer object-cover" aria-hidden="true" />
        <svg ref={frame} viewBox={viewBox} preserveAspectRatio="xMidYMid slice" className="glue-layer" aria-hidden="true">
          <g fill="none" style={{ stroke: "rgb(var(--map-cleared))" }} strokeWidth="1.2">
            <path d={outline} />
            <circle cx={GEAR.x} cy={GEAR.y} r={GEAR.rim} strokeOpacity="0.55" />
            <circle cx={GEAR.x} cy={GEAR.y} r={GEAR.hub} strokeOpacity="0.55" />
            <circle cx={GEAR.x} cy={GEAR.y} r={GEAR.bore} style={{ fill: "rgb(var(--map-roof))" }} />
          </g>
          <g ref={patch} style={{ opacity: 0 }}>
            <circle r={FAN} fill="#ffaa1c" fillOpacity="0.45" />
            <circle r={FAN * 0.55} fill="#ffd27a" fillOpacity="0.7" />
          </g>
          <g ref={arm} className="glue-arm">
            <rect x="-17" y="-420" width="34" height="378" rx="17" />
            <circle className="joint" cy="-42" r="20" />
            <rect x="-9" y="-44" width="18" height="38" rx="6" />
            <circle className="pot" cx="15" cy="-14" r="9" />
            <circle className="nozzle" r="5" />
          </g>
        </svg>
        {/* Only this circle takes the finger, so the page still scrolls around it. */}
        <div className="glue-part" />
      </div>

      <div className="flex flex-col gap-6 p-5 sm:p-7">
        <table className="w-full text-left [&_td:last-child]:text-right [&_td]:py-1.5 [&_th:last-child]:text-right [&_th]:font-normal [&_thead_th]:pb-3">
          <caption className="sr-only">The planner&apos;s result next to yours</caption>
          <thead>
            <tr>
              <td />
              <th scope="col" className="label">Planner</th>
              <th scope="col" className="label text-fg">You</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, format]) => (
              <tr key={label} className="border-t border-line">
                <th scope="row" className="text-mute">{label}</th>
                <td className="text-mute">{format(planner)}</td>
                <td className="font-semibold">{stats ? format(stats) : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p role="status" className="min-h-[3em] font-semibold text-accent-text">
          {message}
        </p>

        <p id="glue-keys" className="key-hint text-sm text-mute">
          Arrow keys move the gun. Space turns it on and off.
        </p>
        <p className="mt-auto text-sm text-mute">
          Covered means at least half of the {TARGET} µm the job asks for. Dark
          red is more than twice the target.
        </p>
        <div className="-mt-2 grid grid-cols-2 gap-3">
          <button type="button" className="button button-quiet px-3" onClick={clean}>
            Clean gear
          </button>
          <button type="button" className="button button-quiet px-3" onClick={startPlanner}>
            Watch again
          </button>
        </div>
      </div>
    </div>
  );
};

export default GlueDemo;

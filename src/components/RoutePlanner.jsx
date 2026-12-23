import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildStreets,
  MAP,
  planRoute,
  scatterPlaces,
  SERVICE_MINUTES,
  snapToStreet,
} from "../lib/routing";
import { useHold } from "../lib/hold";
import { seeded } from "../lib/random";

const STOPS = 11;
const streets = buildStreets();

/** Snow-covered roofs, so the streets read as a town. */
const roofs = (() => {
  const random = seeded(8);
  const list = [];
  for (let attempt = 0; attempt < 900 && list.length < 150; attempt++) {
    const w = 15 + random() * 22;
    const h = 13 + random() * 16;
    const roof = {
      x: 20 + random() * (MAP.width - 60),
      y: 20 + random() * (MAP.height - 60),
      w,
      h,
    };
    const middle = { x: roof.x + w / 2, y: roof.y + h / 2 };
    const street = snapToStreet(streets, middle);
    const gap = Math.hypot(street.x - middle.x, street.y - middle.y);
    const clear = list.every(
      (other) =>
        roof.x > other.x + other.w + 5 ||
        other.x > roof.x + w + 5 ||
        roof.y > other.y + other.h + 5 ||
        other.y > roof.y + h + 5,
    );
    if (gap > 27 && clear) list.push(roof);
  }
  return list;
})();

const streetPath = streets.edges
  .map(([from, to]) => {
    const a = streets.nodes[from];
    const b = streets.nodes[to];
    return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  })
  .join("");

const toPath = (points) =>
  points
    .map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("");

const formatTime = (minutes) => {
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const rest = String(rounded % 60).padStart(2, "0");
  return hours ? `${hours} h ${rest}` : `${rounded} min`;
};

/** Drives the plow along the route, clearing snow behind it. */
const usePlow = ({ path, paused, clearedRef, plowRef, frameRef }) => {
  useEffect(() => {
    const cleared = clearedRef.current;
    const plow = plowRef.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = path ? cleared.getTotalLength() : 0;
    cleared.style.strokeDasharray = `${total} ${total + 10}`;

    if (still || paused || !total) {
      cleared.style.strokeDashoffset = still ? 0 : total;
      cleared.style.opacity = 1;
      plow.style.visibility = "hidden";
      return undefined;
    }

    let raf = 0;
    let last = 0;
    let travelled = 0;
    let visible = false;
    const speed = Math.max(130, total / 16);
    const rest = 2.2 * speed;

    const tick = (now) => {
      travelled += (speed * Math.min(50, now - last)) / 1000;
      last = now;
      if (travelled > total + rest) travelled = 0;
      const at = Math.min(travelled, total);
      const point = cleared.getPointAtLength(at);
      const ahead = cleared.getPointAtLength(Math.min(total, at + 3));
      const behind = cleared.getPointAtLength(Math.max(0, at - 3));
      const angle =
        (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
      plow.setAttribute(
        "transform",
        `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) rotate(${angle.toFixed(1)})`,
      );
      plow.style.visibility = "visible";
      cleared.style.strokeDashoffset = total - at;
      // Fresh snow settles while the plow waits at the depot.
      cleared.style.opacity =
        travelled > total ? 1 - (travelled - total) / rest : 1;
      if (visible) raf = requestAnimationFrame(tick);
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    seen.observe(frameRef.current);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [path, paused, clearedRef, plowRef, frameRef]);
};

const RoutePlanner = () => {
  const [seed, setSeed] = useState(3);
  const [places, setPlaces] = useState(() => scatterPlaces(streets, STOPS, 3));
  const [shift, setShift] = useState(150);
  const [dragging, setDragging] = useState(null);
  // The one property the Tab key stops at, and whether the arrow keys move it.
  const [current, setCurrent] = useState(1);
  const [held, setHeld] = useState(false);

  const svg = useRef(null);
  const clearedRef = useRef(null);
  const plowRef = useRef(null);
  useHold(svg, ".map-stop");

  const plan = useMemo(() => planRoute(streets, places, shift), [places, shift]);
  const path = useMemo(() => toPath(plan.path), [plan]);
  usePlow({
    path,
    paused: dragging !== null,
    clearedRef,
    plowRef,
    frameRef: svg,
  });

  const move = useCallback((index, point) => {
    setPlaces((current) =>
      current.map((place, i) =>
        i === index ? snapToStreet(streets, point) : place,
      ),
    );
  }, []);

  const toMap = (event) => {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      svg.current.getScreenCTM().inverse(),
    );
    return {
      x: Math.min(MAP.width - 20, Math.max(20, point.x)),
      y: Math.min(MAP.height - 20, Math.max(20, point.y)),
    };
  };

  const onKeyDown = (event, index) => {
    const step = {
      ArrowLeft: [-34, 0],
      ArrowRight: [34, 0],
      ArrowUp: [0, -34],
      ArrowDown: [0, 34],
    }[event.key];
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setHeld(!held);
    } else if (event.key === "Escape") setHeld(false);
    if (!step) return;
    event.preventDefault();
    if (!held) {
      const stops = [...plan.order, ...plan.skipped];
      const next = stops[stops.indexOf(index) + Math.sign(step[0] + step[1])];
      if (next) svg.current.querySelector(`[data-stop="${next}"]`).focus();
      return;
    }
    move(index, {
      x: places[index].x + step[0],
      y: places[index].y + step[1],
    });
  };

  const served = plan.order.length;
  const status = plan.skipped.length
    ? `${plan.skipped.length} ${plan.skipped.length === 1 ? "property does" : "properties do"} not fit this shift.`
    : "Every property fits this shift.";

  return (
    <div className="demo grid overflow-hidden rounded-xl border border-line bg-surface lg:grid-cols-[1fr_20rem]">
      <svg
        ref={svg}
        className="map"
        style={{ background: "rgb(var(--map-ground))" }}
        viewBox={`0 0 ${MAP.width} ${MAP.height}`}
        role="group"
        aria-label="Map of a small town with a depot and eleven properties to plow"
        aria-describedby="planner-keys"
      >
        <g style={{ fill: "rgb(var(--map-roof))", stroke: "rgb(var(--map-kerb))" }}
          strokeWidth="1.5" aria-hidden="true">
          {roofs.map(({ x, y, w, h }) => (
            <rect
              key={`${x}-${y}`}
              x={x.toFixed(1)}
              y={y.toFixed(1)}
              width={w.toFixed(1)}
              height={h.toFixed(1)}
              rx="2"
            />
          ))}
        </g>
        <g aria-hidden="true">
          <path d={streetPath} className="map-street" style={{ stroke: "rgb(var(--map-kerb))" }} strokeWidth="21" />
          <path d={streetPath} className="map-street" strokeWidth="17" />
          <path d={path} className="map-route" stroke="#8757ff" strokeOpacity="0.75" strokeWidth="4" />
          <path ref={clearedRef} d={path} className="map-route" style={{ stroke: "rgb(var(--map-cleared))" }} strokeWidth="13" />
          <g ref={plowRef} style={{ visibility: "hidden" }}>
            <g className="map-pin">
            <rect x="-19" y="-8" width="27" height="16" rx="3" fill="#ff8a1f" />
            <rect x="0" y="-7" width="7" height="14" rx="1.5" fill="#fff1de" />
            <path d="M12 -13 Q17 0 12 13" fill="none" stroke="#ff8a1f" strokeWidth="4.5" strokeLinecap="round" />
            </g>
          </g>
        </g>

        <g transform={`translate(${places[0].x.toFixed(1)} ${places[0].y.toFixed(1)})`}>
          <g className="map-pin">
            <rect x="-16" y="-16" width="32" height="32" rx="7" fill="#12101c" stroke="#fff" strokeWidth="3" />
            <path d="M-8 7V-2L0-8L8-2V7Z" fill="#fff" />
          </g>
        </g>

        {places.slice(1).map((place, i) => {
          const index = i + 1;
          const position = plan.order.indexOf(index);
          const isServed = position >= 0;
          return (
            <g
              key={index}
              className="map-stop"
              transform={`translate(${place.x.toFixed(1)} ${place.y.toFixed(1)})`}
              data-stop={index}
              data-dragging={dragging === index}
              tabIndex={current === index ? 0 : -1}
              role="button"
              aria-pressed={held && current === index}
              onFocus={() => {
                setCurrent(index);
                setHeld(false);
              }}
              onBlur={() => setHeld(false)}
              aria-label={
                isServed
                  ? `Property, visit ${position + 1} of ${served}`
                  : "Property that does not fit the shift"
              }
              onKeyDown={(event) => onKeyDown(event, index)}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                setDragging(index);
              }}
              onPointerMove={(event) => {
                if (dragging === index) move(index, toMap(event));
              }}
              onPointerUp={() => setDragging(null)}
              onPointerCancel={() => setDragging(null)}
            >
              <g className="map-pin">
                <circle r="28" fill="transparent" />
                <circle className="map-halo" r="25" fill="none" stroke={isServed ? "#8757ff" : "#e0457b"} strokeWidth="4" />
                <circle
                  r="17"
                  fill={isServed ? "#6d3bf0" : "#fff"}
                  stroke={isServed ? "#fff" : "#d42a66"}
                  strokeWidth="3.5"
                />
                {isServed ? (
                  <text
                    y="6"
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="17"
                    fontWeight="700"
                  >
                    {position + 1}
                  </text>
                ) : (
                  <path d="M-5 -5L5 5M5 -5L-5 5" stroke="#d42a66" strokeWidth="3.5" strokeLinecap="round" />
                )}
              </g>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-col gap-6 p-5 sm:p-7">
        <div>
          <label htmlFor="shift" className="flex items-baseline justify-between gap-4 font-semibold">
            Length of the shift
            <output htmlFor="shift">
              {formatTime(shift)}
            </output>
          </label>
          <input
            id="shift"
            type="range"
            className="slider mt-1"
            min="45"
            max="195"
            step="5"
            value={shift}
            aria-valuetext={formatTime(shift)}
            style={{ "--fill": `${((shift - 45) / 150) * 100}%` }}
            onChange={(event) => setShift(Number(event.target.value))}
          />
        </div>

        <dl className="grid grid-cols-3 gap-4 lg:grid-cols-1 lg:gap-3">
          {[
            ["Plowed", `${served} of ${STOPS}`],
            ["Driving", `${plan.kilometres.toFixed(1)} km`],
            ["Back at the depot in", formatTime(plan.minutes)],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col justify-between lg:flex-row lg:items-baseline">
              <dt className="text-sm text-mute lg:text-base">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        <p
          role="status"
          className={`font-semibold ${plan.skipped.length ? "text-alert" : "text-accent-text"}`}
        >
          {status}
        </p>

        <p id="planner-keys" className="key-hint text-sm text-mute">
          Arrow keys choose a property. Press Enter to pick it up, arrow keys to
          move it, and Enter to put it down.
        </p>
        <p className="mt-auto text-sm text-mute">
          Counts {SERVICE_MINUTES} minutes of plowing at each property, plus the
          driving.
        </p>
        <button
          type="button"
          className="button button-quiet -mt-2"
          onClick={() => {
            setSeed(seed + 1);
            setPlaces(scatterPlaces(streets, STOPS, seed + 1));
          }}
        >
          Try another town
        </button>
      </div>
    </div>
  );
};

export default RoutePlanner;

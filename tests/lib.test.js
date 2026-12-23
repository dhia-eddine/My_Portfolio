import assert from "node:assert/strict";
import test from "node:test";
import { groundAt, viewMatrix } from "../src/lib/dunes.js";
import { createFilm, GEAR, isGear, PLANNED_SECONDS, plannedAt, plannedStats, TARGET } from "../src/lib/glue.js";
import { buildStreets, planRoute, scatterPlaces, snapToStreet } from "../src/lib/routing.js";

const along = (from, to, part) => ({
  x: from.x + (to.x - from.x) * part,
  y: from.y + (to.y - from.y) * part,
});

const close = (a, b, tolerance = 1e-6) =>
  a.every((value, i) => Math.abs(value - b[i]) < tolerance);

test("dunes: the ground under the pointer is drawn back at the pointer", () => {
  for (const aspect of [0.6, 1.6, 2.4]) {
    const view = viewMatrix(aspect, 0, 0);
    for (const [x, y] of [[0, -0.9], [-0.7, -0.4], [0.8, -0.6]]) {
      const [gx, gz] = groundAt(x, y, aspect);
      // The field's own ground is height 0. Its matrix drops it into place.
      const [cx, cy, , w] = [0, 1, 2, 3].map(
        (row) => view[row] * gx + view[8 + row] * gz + view[12 + row],
      );
      assert.ok(close([cx / w, cy / w], [x, y], 1e-4), `${aspect}: ${x}, ${y}`);
    }
  }
});

test("dunes: nothing is under the pointer above the horizon", () => {
  assert.equal(groundAt(0, 0.95, 1.6), null);
});

test("routing: a long shift visits every property exactly once", () => {
  const streets = buildStreets();
  for (let seed = 1; seed <= 12; seed++) {
    const places = scatterPlaces(streets, 11, seed);
    const plan = planRoute(streets, places, 10_000);
    assert.equal(places.length, 12);
    assert.deepEqual([...plan.order].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    assert.deepEqual(plan.skipped, []);
    assert.ok(close([plan.path[0].x, plan.path.at(-1).x], [places[0].x, places[0].x]));
  }
});

test("routing: a short shift drops properties until the plan fits", () => {
  const streets = buildStreets();
  const places = scatterPlaces(streets, 11, 3);
  const plan = planRoute(streets, places, 100);
  assert.ok(plan.minutes <= 100);
  assert.ok(plan.skipped.length > 0);
  assert.equal(plan.order.length + plan.skipped.length, 11);
  assert.deepEqual(planRoute(streets, places, 1).order, []);
});

test("routing: never leaves out a property that would still fit", () => {
  const streets = buildStreets();
  for (let seed = 1; seed <= 12; seed++) {
    const places = scatterPlaces(streets, 11, seed);
    for (let shift = 60; shift <= 150; shift += 30) {
      const plan = planRoute(streets, places, shift);
      assert.ok(plan.minutes <= shift);
      plan.skipped.forEach((stop) => {
        const kept = [...plan.order, stop].sort((a, b) => a - b);
        const wider = planRoute(
          streets,
          [places[0], ...kept.map((index) => places[index])],
          10_000,
        );
        assert.ok(wider.minutes > shift, `town ${seed}, ${shift} min, stop ${stop}`);
      });
    }
  }
});

test("routing: the route only uses streets that exist", () => {
  const streets = buildStreets();
  const plan = planRoute(streets, scatterPlaces(streets, 11, 5), 10_000);
  for (let i = 1; i < plan.path.length; i++) {
    const middle = {
      x: (plan.path[i - 1].x + plan.path[i].x) / 2,
      y: (plan.path[i - 1].y + plan.path[i].y) / 2,
    };
    const snapped = snapToStreet(streets, middle);
    assert.ok(Math.hypot(snapped.x - middle.x, snapped.y - middle.y) < 6);
  }
});

test("glue: the planner covers the whole gear at the target film", () => {
  const { coverage, average, thick, seconds } = plannedStats();
  assert.ok(coverage > 0.99);
  assert.ok(Math.abs(average - TARGET) < TARGET * 0.05);
  assert.equal(thick, 0);
  assert.ok(Math.abs(seconds - PLANNED_SECONDS) < 1e-6);
});

test("glue: how fast the pointer events arrive does not change the film", () => {
  const [from, to] = [{ x: 150, y: 135 }, { x: 280, y: 135 }];
  const smooth = createFilm();
  for (let i = 0; i < 60; i++)
    smooth.spray(along(from, to, i / 60), along(from, to, (i + 1) / 60), 1 / 60);
  const jumpy = createFilm();
  jumpy.spray(from, to, 1);
  assert.ok(Math.abs(smooth.stats().coverage - jumpy.stats().coverage) < 0.01);
  assert.ok(Math.abs(smooth.stats().used - jumpy.stats().used) < 1e-6);
});

test("glue: standing still makes it too thick, cleaning takes it all off", () => {
  const film = createFilm();
  const spot = { x: GEAR.x + 50, y: GEAR.y };
  film.spray(spot, spot, 3);
  assert.ok(film.stats().thick > 0);
  film.clear();
  assert.deepEqual(film.stats(), { seconds: 0, used: 0, coverage: 0, thick: 0, average: 0 });
});

test("glue: the bore is not part of the gear, and the planner ends on it", () => {
  assert.equal(isGear(GEAR.x, GEAR.y), false);
  assert.equal(isGear(GEAR.x + 50, GEAR.y), true);
  assert.equal(isGear(GEAR.x + GEAR.tip + 1, GEAR.y), false);
  const end = plannedAt(PLANNED_SECONDS + 5);
  assert.ok(Math.hypot(end.x - GEAR.x, end.y - GEAR.y) <= GEAR.tip + 1e-6);
});

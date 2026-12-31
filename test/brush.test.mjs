import { test } from "node:test";
import assert from "node:assert/strict";
import { prepare } from "../src/brush.js";
import { models } from "../src/models.js";

const tree = models.find(m => m.name === "木");
const width = p => Math.hypot(p.nx, p.ny) * 2;

test("ink has a broad entry and a fine sweeping tip without a pressure sensor", () => {
  for (const input of tree.paths.slice(2)) {
    const path = prepare(input);
    const r = i => width(path[Math.floor((path.length - 1) * i)]);
    assert.ok(r(.25) > 2 * r(0));
    assert.ok(r(.7) > 12 * r(1));
    assert.deepEqual(path, prepare(input));
  }
});

test("a fast stroke is lighter than the same slow stroke", () => {
  const run = time => prepare([{x:.2, y:.4, time:0}, {x:.8, y:.35, time}]);
  assert.ok(width(run(230)[60]) < width(run(1080)[60]));
});

test("pressure is optional, stationary dots and sudden reversals remain finite", () => {
  assert.deepEqual(prepare([]), []);
  const a = {x:.4, y:.2}, b = {x:.4, y:.75};
  assert.deepEqual(prepare([a, a]), []);
  const p = prepare([a, a, b, b, a, b]);
  assert.ok(p.length);
  assert.ok(p.every(v => Number.isFinite(width(v))));
  for (const model of models) {
    for (const path of model.paths) {
      assert.ok(prepare(path).every(v => Number.isFinite(width(v))));
    }
  }
});

test("a finer brush changes contact width without moving a straight stroke", () => {
  const line = [{ x: .15, y: .4 }, { x: .85, y: .4 }];
  const regular = prepare(line);
  const fine = prepare(line, { scale: .75 });
  const mid = Math.floor(regular.length / 2);
  assert.ok(Math.abs(width(fine[mid]) / width(regular[mid]) - .75) < 1e-6);
  assert.ok(Math.abs(fine[mid].x - regular[mid].x) < 1e-6);
  assert.ok(Math.abs(fine[mid].y - regular[mid].y) < 1e-6);
  assert.deepEqual(prepare(line, { mark: true }), prepare(line, { mark: true, scale: .75 }));
});

test("folds deposit ink at the corner, an upward hook lifts to a point", () => {
  const points = [
    {x:.275, y:.32}, {x:.53, y:.29}, {x:.53, y:.79},
    {x:.51, y:.89}, {x:.393, y:.827}
  ];
  const path = prepare(points, { scale: .77 });
  assert.ok(path.some(p => p.y < 350 && p.x > 475 && p.pool > 10));
  assert.ok(path.some(p => p.y > 840 && p.pool > 10));
  assert.ok(width(path.at(-1)) < 2);
  assert.equal(path.at(-1).x, 393);
  assert.equal(path.at(-1).y, 827);
});

test("lifting the brush preserves the live stroke's shaft and sweep", () => {
  for (const points of tree.paths) {
    const live = prepare(points, { live: true });
    const dry = prepare(points);
    for (const [i, p] of dry.entries()) {
      assert.equal(live[i].x, p.x);
      assert.equal(live[i].y, p.y);
      assert.ok(Math.abs(width(live[i]) - width(p)) < 8);
    }
  }
});

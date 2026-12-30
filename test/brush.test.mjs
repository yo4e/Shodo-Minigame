import { test } from "node:test";
import assert from "node:assert/strict";
import { prepare } from "../src/brush.js";
import { models } from "../src/models.js";

const width = p => Math.hypot(p.nx, p.ny) * 2;

test("ink has a broad entry and a fine sweeping tip without a pressure sensor", () => {
  for (const input of models[0].paths.slice(2)) {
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

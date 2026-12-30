import { test } from "node:test";
import assert from "node:assert/strict";
import { score } from "../src/score.js";
import { models } from "../src/models.js";

function interpolate(path, jitter = 0) {
  const out = [path[0]];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    // Vary pointer speed and insert repeated coordinates.
    for (let j = 0; j <= 50; j++) {
      const f = (j / 50) ** 2;
      out.push({
        x: a.x + f * (b.x - a.x) + jitter * Math.sin(j * 2),
        y: a.y + f * (b.y - a.y) + jitter * Math.cos(j * 2),
        pressure: 0.1 + 0.7 * f,
        t: out.length * 8,
      });
    }
  }
  return out;
}

function permutations(paths) {
  if (paths.length < 2) return [paths];
  return paths.flatMap((p, i) => permutations(paths.filter((_, j) => i !== j))
    .map(rest => [p, ...rest]));
}

for (const { name, paths } of models) {
  test(`${name} / sampling speed, pressure and small movements`, () => {
    const exact = score(paths, paths);
    assert.equal(exact.percent, 100);
    assert.deepEqual(exact.perStroke, paths.map(() => 100));
    assert.equal(score(paths, paths.map(p => interpolate(p))).percent, 100);
    const touch = paths.map(p => interpolate(p, 0.003).map(({ x, y }) =>
      ({ x: x + 0.035, y: y - 0.02 })));
    const result = score(paths, touch);
    assert.ok(result.percent >= 85 && result.percent < 100, JSON.stringify(result));
  });

  test(`${name} / order, direction and position`, () => {
    for (const order of permutations(paths).slice(1)) {
      const wrongOrder = score(paths, order);
      assert.ok(wrongOrder.percent < 60, JSON.stringify(wrongOrder));
      assert.match(wrongOrder.hint, /書き順/);
    }
    const backwards = score(paths, paths.map(p => [...p].reverse()));
    assert.ok(backwards.percent < 30);
    assert.match(backwards.hint, /向き/);
    const shifted = paths.map(p => p.map(({ x, y }) => ({ x: Math.min(1, x + 0.2), y })));
    assert.ok(score(paths, shifted).percent < 60);
  });

  test(`${name} / missing strokes, taps, extra strokes and scribbling`, () => {
    assert.equal(score(paths, []).percent, 0);
    for (let i = 0; i < paths.length; i++) {
      assert.ok(score(paths, paths.filter((_, j) => i !== j)).percent < 60);
    }
    const short = paths.slice(0, -1);
    const tap = Array(10).fill({ x: 0.5, y: 0.5 });
    assert.equal(score(paths, [...short, tap]).percent, score(paths, short).percent);
    assert.equal(score(paths, paths.map(() => tap)).percent, 0);
    const mark = [{ x: 0.5, y: 0.5 }, { x: 0.53, y: 0.53 }];
    assert.ok(score(paths, [...short, mark]).percent < 60);
    assert.ok(score(paths, [...paths, paths[0]]).percent < 60);
    const scribble = paths.map(p => [...p, ...[...p].reverse(), ...p]);
    assert.ok(score(paths, scribble).percent < 20);
  });
}

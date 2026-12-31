import { test } from "node:test";
import assert from "node:assert/strict";
import { score, scoreModel } from "../src/score.js";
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
    // Only enumerate the 33 non-canonical orders of the three legacy models.
    if (["木", "山", "川"].includes(name) && paths.length <= 4) {
      for (const order of permutations(paths).slice(1)) {
        const wrongOrder = score(paths, order);
        assert.ok(wrongOrder.percent < 60, JSON.stringify(wrongOrder));
        assert.match(wrongOrder.hint, /書き順/);
      }
    }
    if (paths.length > 1) {
      const wrongOrder = score(paths, [...paths].reverse(), "en");
      assert.ok(wrongOrder.percent < 60);
      assert.equal(wrongOrder.hint, "Check stroke order");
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

test("English feedback covers every hint and has no effect on scoring", () => {
  const line = (x1, x2, y = .5) => [{ x: x1, y }, { x: x2, y }];
  const middle = line(.2, .8);
  const top = line(.2, .8, .2);
  const cases = [
    [[middle], [], "Try a stroke"],
    [[middle], [middle, top], "Use 1 stroke"],
    [[middle, top], [middle], "Use 2 strokes"],
    [[middle], [[middle[0]]], "Draw stroke 1"],
    [[middle], [middle], "Beautiful work!"],
    [[middle], [line(.2, .8, .56)], "A close match"],
    [[middle], [[...middle].reverse()], "Reverse stroke 1"],
    [[middle, top], [top, middle], "Check stroke order"],
    [[middle], [line(.2, .5)], "Lengthen stroke 1"],
    [[middle], [line(.05, .95)], "Shorten stroke 1"],
    [[middle], [top], "Check stroke 1’s shape"],
  ];
  for (const [target, actual, hint] of cases) {
    const ja = score(target, actual);
    assert.deepEqual(score(target, actual, "ja"), ja);
    assert.deepEqual(score(target, actual, "en"), { ...ja, hint });
  }
});

test("short ticks tolerate small length variations but not reversal", () => {
  const tick = [{ x: .5, y: .2 }, { x: .55, y: .26 }];
  assert.ok(score([tick], [[tick[0], { x: .54, y: .25 }]]).percent >= 85);
  assert.ok(score([tick], [[...tick].reverse()]).percent < 15);
});

test("long characters cannot earn a red circle by omitting a stroke or filling it with a tap", () => {
  const paths = Array.from({ length: 12 }, (_, i) => [
    { x: .15, y: .1 + i * .07 }, { x: .85, y: .1 + i * .07 }
  ]);
  const first = paths.slice(0, -1);
  const jitter = Array.from({ length: 30 }, (_, i) => ({ x: .5 + .02 * (i % 2), y: .5 }));
  for (const actual of [first, [...first, [jitter[0]]], [...first, jitter], [...paths, jitter]]) {
    assert.ok(score(paths, actual).percent < 60);
  }
  assert.equal(score(paths, [...first, jitter], "en").hint, "Draw stroke 12");
  assert.equal(score(paths, [...first, [...paths.at(-1)].reverse()], "en").hint, "Reverse stroke 12");
});

for (const model of models.filter(m => m.counts)) {
  test(model.name + " / separate spatial scoring and writing order", () => {
    const top = model.paths.slice(0, model.counts[0]);
    const bottom = model.paths.slice(model.counts[0]);
    const correct = scoreModel(model, model.paths);
    assert.equal(correct.percent, 100);
    assert.deepEqual(correct.perCharacter.map(r => r.percent), [100, 100]);
    for (const variant of [[...top.slice(1), ...bottom], [...top, top[0], ...bottom], bottom]) {
      const partial = scoreModel(model, variant, "en");
      assert.equal(partial.perCharacter[1].percent, 100);
      assert.ok(partial.perCharacter[0].percent < 60 && partial.percent < 60);
    }
    const reversed = scoreModel(model, [...bottom, ...top], "en");
    assert.ok(reversed.percent < 60);
    assert.match(reversed.hint, /top to bottom/);
  });
}

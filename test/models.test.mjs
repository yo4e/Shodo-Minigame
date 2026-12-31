import { test } from "node:test";
import assert from "node:assert/strict";
import { models } from "../src/models.js";

const strokeCounts = {
  一: 1, 二: 2, 三: 3, 十: 2, 人: 2, 大: 3,
  川: 3, 山: 3, 木: 4, 天: 4, 日: 4, 月: 4,
  火: 4, 水: 4, 田: 5, 立: 5, 光: 6, 花: 7,
  心: 4, 永: 5, 雨: 8, 空: 8, 金: 8, 春: 9
};

test("four levels of six distinct characters with Japanese and English labels", () => {
  assert.deepEqual(models.map(m => m.name), Object.keys(strokeCounts));
  models.forEach(({ name, reading, meaning, romaji, level }, i) => {
    assert.equal(level, Math.floor(i / 6) + 1, name);
    assert.match(reading, /^\p{Script=Hiragana}+$/u, name);
    assert.match(meaning, /^[A-Za-z]+(?: [A-Za-z]+)*$/, name);
    assert.match(romaji, /^\p{Script=Latin}+$/u, name);
  });
});

test("each stroke is nonempty and fits inside the normalized writing area", () => {
  for (const { name, paths } of models) {
    assert.equal(paths.length, strokeCounts[name], name);
    paths.forEach((path, i) => {
      const label = name + " / stroke " + (i + 1);
      assert.ok(path.length >= 2, label);
      for (const { x, y } of path) {
        assert.ok(0 <= x && x <= 1 && 0 <= y && y <= 1, label);
      }
      // Reject stray taps shorter than the scoring threshold.
      const start = path[0];
      assert.ok(path.some(p => Math.hypot(p.x - start.x, p.y - start.y) >= 0.025), label);
    });
  }
});

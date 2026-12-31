import { test } from "node:test";
import assert from "node:assert/strict";
import { models } from "../src/models.js";

const strokeCounts = {
  一: 1, 二: 2, 三: 3, 十: 2, 人: 2, 大: 3,
  川: 3, 山: 3, 木: 4, 天: 4, 日: 4, 月: 4,
  火: 4, 水: 4, 田: 5, 立: 5, 光: 6, 花: 7,
  心: 4, 永: 5, 雨: 8, 空: 8, 金: 8, 春: 9,
  侍: 8, 愛: 13, 夢: 13, 希望: 18, 平和: 13, 日本: 9
};

test("five levels of six distinct exercises with Japanese and English labels", () => {
  assert.deepEqual(models.map(m => m.name), Object.keys(strokeCounts));
  models.forEach(({ name, reading, meaning, romaji, level }, i) => {
    assert.equal(level, Math.floor(i / 6) + 1, name);
    assert.match(reading, /^\p{Script=Hiragana}+$/u, name);
    assert.match(meaning, /^[A-Za-z]+(?: [A-Za-z]+)*$/, name);
    assert.match(romaji, /^\p{Script=Latin}+$/u, name);
  });
});

const pairCounts = { 希望: [7, 11], 平和: [5, 8], 日本: [4, 5] };

test("only vertical pairs have stroke counts for each character", () => {
  for (const { name, paths, counts } of models) {
    assert.deepEqual(counts, pairCounts[name], name);
    if (counts) assert.equal(counts[0] + counts[1], paths.length, name);
  }
});

test("each stroke is nonempty and fits inside the normalized writing area", () => {
  for (const { name, paths, counts } of models) {
    assert.equal(paths.length, strokeCounts[name], name);
    paths.forEach((path, i) => {
      const label = name + " / stroke " + (i + 1);
      assert.ok(path.length >= 2, label);
      // A pair occupies two 0.61-wide squares with a 0.03 gap down the page.
      const [left, right] = counts ? [.195, .805] : [0, 1];
      const [top, bottom] = !counts ? [0, 1] : i < counts[0] ? [-.125, .485] : [.515, 1.125];
      for (const { x, y } of path) {
        assert.ok(left <= x && x <= right && top <= y && y <= bottom, label);
      }
      // Reject stray taps shorter than the scoring threshold.
      const start = path[0];
      assert.ok(path.some(p => Math.hypot(p.x - start.x, p.y - start.y) >= 0.025), label);
    });
  }
});

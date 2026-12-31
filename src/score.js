// Each unit is one paper width. Time, pressure and brush style
// affect appearance only. Compare strokes in order, as in the Luau prototype.
const SAMPLES = 24;
const pointDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function sampleStroke(path) {
  if (!path || path.length < 2) return null;
  const points = [path[0]];
  const lengths = [0];
  let length = 0, extent = 0;
  for (let i = 1; i < path.length; i++) {
    const d = pointDistance(points[points.length - 1], path[i]);
    // Ignore tiny touch jitter, but keep the true end of the stroke.
    if (!d || (d < 0.012 && i < path.length - 1)) continue;
    extent = Math.max(extent, pointDistance(path[0], path[i]));
    length += d;
    lengths.push(length);
    points.push(path[i]);
  }
  if (length < 0.025) return null;

  const samples = [];
  let seg = 1;
  for (let i = 0; i < SAMPLES; i++) {
    const offset = length * (i / (SAMPLES - 1));
    while (lengths[seg] < offset) seg++;
    const f = (offset - lengths[seg - 1]) / (lengths[seg] - lengths[seg - 1]);
    const a = points[seg - 1], b = points[seg];
    samples.push({ x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) });
  }
  return { samples, length, extent };
}

function matchStroke(ref, stroke) {
  if (!ref || !stroke) return 0;
  const a = ref.samples, b = stroke.samples;
  const squared = a.reduce((sum, p, i) => sum + pointDistance(p, b[i]) ** 2, 0);
  const rms = Math.sqrt(squared / SAMPLES);
  const ends = (pointDistance(a[0], b[0]) + pointDistance(a[SAMPLES - 1], b[SAMPLES - 1])) / 2;
  // A small offset is forgivable. Repeatedly retracing the same shape
  // inflates its length even if its sampled points land near the model.
  // Allow a few millimetres of absolute length error on short ticks.
  const allowance = Math.max(0, .18 - ref.length) * .3;
  const deviation = Math.abs(Math.log((stroke.length + allowance) / (ref.length + allowance)));
  const shape = Math.exp(-((rms / 0.185) ** 1.8));
  const route = Math.exp(-((ends / 0.225) ** 1.65));
  const lengthFit = Math.exp(-((deviation / 0.72) ** 1.6));
  // On short strokes a reversed path can be close to every sample. Compare
  // direction separately, allowing natural variation and cornered strokes.
  const ax = a.at(-1).x - a[0].x, ay = a.at(-1).y - a[0].y;
  const bx = b.at(-1).x - b[0].x, by = b.at(-1).y - b[0].y;
  const magnitude = Math.hypot(ax, ay) * Math.hypot(bx, by);
  const cosine = magnitude > 1e-6 ? (ax * bx + ay * by) / magnitude : 1;
  const direction = 1 + .9 * Math.min(0, cosine);
  return 100 * shape * (0.75 + 0.25 * route) * lengthFit * direction;
}

// A small wobble cannot replace a full stroke. Keep intentional short ticks
// when the model itself uses a short stroke.
function tooShort(ref, stroke) {
  return !stroke || !ref || stroke.length < .2 * ref.length ||
    stroke.extent < Math.min(.055, .5 * ref.extent);
}

function feedback(refs, strokes, values, percent, lang) {
  const en = lang === "en";
  if (!strokes.length || !refs.length) return en ? "Try a stroke" : "半紙に書いてみよう";
  if (refs.length !== strokes.length) {
    const count = refs.length;
    return en ? `Use ${count} stroke${count === 1 ? "" : "s"}` : `全部で${count}画です`;
  }
  const i = values.indexOf(Math.min(...values));
  const ref = refs[i], stroke = strokes[i];
  const draw = en ? `Draw stroke ${i + 1}` : `${i + 1}画目は線を引こう`;
  if (!stroke || !ref) return draw;
  if (percent >= 90 && values[i] >= 65) return en ? "Beautiful work!" : "お見事です";
  if (values[i] >= 75) return en ? "A close match" : "形がよく似ています";
  const reversed = { ...stroke, samples: [...stroke.samples].reverse() };
  if (matchStroke(ref, reversed) >= 70) return en ? `Reverse stroke ${i + 1}` : `${i + 1}画目の向きに注目`;
  if (refs.some((r, j) => i !== j && matchStroke(r, stroke) >= 75)) {
    return en ? "Check stroke order" : "書き順を見直そう";
  }
  if (tooShort(ref, stroke)) return draw;
  const ratio = stroke.length / ref.length;
  if (ratio < 0.75 || ratio > 1.3) {
    if (en) return `${ratio < 1 ? "Lengthen" : "Shorten"} stroke ${i + 1}`;
    return `${i + 1}画目の長さに注目`;
  }
  return en ? `Check stroke ${i + 1}’s shape` : `${i + 1}画目の形に注目`;
}

/** Returns an integer percent, a score per reference stroke, and a short hint. */
export function score(target, actual, lang = "ja") {
  const refs = target.map(sampleStroke);
  const strokes = actual.map(sampleStroke);
  const missing = refs.filter((r, i) => tooShort(r, strokes[i])).length;
  const values = refs.map((r, i) => tooShort(r, strokes[i]) ? 0 : matchStroke(r, strokes[i]));
  const mean = values.reduce((sum, n) => sum + n, 0) / (refs.length || 1);
  const extra = Math.max(0, strokes.length - refs.length);
  // Keep the original three models' penalties. On long characters even a
  // single omission must stay below the 60% red-circle threshold.
  const adjusted = mean * 0.75 ** missing * 0.55 ** extra;
  const percent = Math.min(missing ? 56 : 100, Math.round(adjusted));
  return {
    percent,
    perStroke: values.map(Math.round),
    hint: feedback(refs, strokes, values, percent, lang),
  };
}

// Split by where the player actually wrote. A missed stroke in the top
// character must not shift every stroke of the second character by one.
export function scoreModel(model, actual, lang = "ja") {
  if (!model.counts) return score(model.paths, actual, lang);
  const groups = [[], []];
  let outOfOrder = false;
  for (const stroke of actual) {
    const bottom = stroke.reduce((sum, p) => sum + p.y - .5, 0) >= 0;
    if (!bottom && groups[1].length) outOfOrder = true;
    groups[Number(bottom)].push(stroke);
  }
  const perCharacter = groups.map((strokes, i) => {
    const start = i ? model.counts[0] : 0;
    // Measure in character widths to keep the same tolerances as single kanji.
    const local = paths => paths.map(path => path.map(p => ({ x: p.x / .61, y: p.y / .61 })));
    const refs = model.paths.slice(start, start + model.counts[i]);
    return { character: model.name[i], ...score(local(refs), local(strokes), lang) };
  });
  const [a,b] = perCharacter;
  const weaker = a.percent <= b.percent ? a : b;
  const perStroke = perCharacter.flatMap(part => part.perStroke);
  const incomplete = groups.some((g, i) => g.length !== model.counts[i]);
  const cap = outOfOrder || incomplete || weaker.percent < 60 ? 59 : 100;
  const percent = Math.min(cap, Math.round((a.percent + b.percent) / 2));
  const hint = outOfOrder ? (lang === "en" ? "Write top to bottom" : "上の字から書こう")
    : weaker.percent >= 90 ? weaker.hint : weaker.character + " · " + weaker.hint;
  return { percent, hint, perCharacter, perStroke };
}

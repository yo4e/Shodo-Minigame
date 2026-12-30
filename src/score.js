// Each point is in paper coordinates (0..1). Time, pressure and brush style
// affect appearance only. Compare strokes in order, as in the Luau prototype.
const SAMPLES = 24;
const pointDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function sampleStroke(path) {
  if (!path || path.length < 2) return null;
  const points = [path[0]];
  const lengths = [0];
  let length = 0;
  for (let i = 1; i < path.length; i++) {
    const d = pointDistance(points[points.length - 1], path[i]);
    // Ignore tiny touch jitter, but keep the true end of the stroke.
    if (!d || (d < 0.012 && i < path.length - 1)) continue;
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
  return { samples, length };
}

function matchStroke(ref, stroke) {
  if (!ref || !stroke) return 0;
  const a = ref.samples, b = stroke.samples;
  const squared = a.reduce((sum, p, i) => sum + pointDistance(p, b[i]) ** 2, 0);
  const rms = Math.sqrt(squared / SAMPLES);
  const ends = (pointDistance(a[0], b[0]) + pointDistance(a[SAMPLES - 1], b[SAMPLES - 1])) / 2;
  // A small offset is forgivable. Repeatedly retracing the same shape
  // inflates its length even if its sampled points land near the model.
  const deviation = Math.abs(Math.log(stroke.length / ref.length));
  const shape = Math.exp(-((rms / 0.185) ** 1.8));
  const route = Math.exp(-((ends / 0.225) ** 1.65));
  const lengthFit = Math.exp(-((deviation / 0.72) ** 1.6));
  return 100 * shape * (0.75 + 0.25 * route) * lengthFit;
}

function feedback(refs, strokes, values, percent) {
  if (!strokes.length || !refs.length) return "半紙に書いてみよう";
  if (refs.length !== strokes.length) return `全部で${refs.length}画です`;
  if (percent >= 90) return "お見事です";
  const i = values.indexOf(Math.min(...values));
  const ref = refs[i], stroke = strokes[i];
  if (!stroke || !ref) return `${i + 1}画目は線を引こう`;
  if (values[i] >= 75) return "形がよく似ています";
  const reversed = { ...stroke, samples: [...stroke.samples].reverse() };
  if (matchStroke(ref, reversed) >= 70) return `${i + 1}画目の向きに注目`;
  if (refs.some((r, j) => i !== j && matchStroke(r, stroke) >= 75)) {
    return "書き順を見直そう";
  }
  const ratio = stroke.length / ref.length;
  if (ratio < 0.75 || ratio > 1.3) return `${i + 1}画目の長さに注目`;
  return `${i + 1}画目の形に注目`;
}

/** Returns an integer percent, a score per reference stroke, and a short hint. */
export function score(target, actual) {
  const refs = target.map(sampleStroke);
  const strokes = actual.map((path, i) => {
    const stroke = sampleStroke(path);
    // A short accidental mark is still a tap relative to a long model stroke.
    if (stroke && refs[i] && stroke.length < 0.2 * refs[i].length) return null;
    return stroke;
  });
  const values = refs.map((r, i) => matchStroke(r, strokes[i]));
  const mean = values.reduce((sum, n) => sum + n, 0) / (refs.length || 1);
  // A tap cannot stand in for an omitted stroke. Extra marks also cost points.
  const missing = refs.filter((_, i) => !strokes[i]).length;
  const extra = Math.max(0, strokes.length - refs.length);
  const percent = Math.round(mean * 0.75 ** missing * 0.55 ** extra);
  return {
    percent,
    perStroke: values.map(Math.round),
    hint: feedback(refs, strokes, values, percent),
  };
}

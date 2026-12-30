// src/title.svg
var title_default = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 376 108" fill="%23fff7df">%0A<title>書の間</title>%0A<g transform="skewX(-3) translate(5 0)">%0A  <!-- 書 -->%0A  <path d="M18 21Q38 19 72 12L82 17 73 40Q72 44 68 42L65 39 29 45 24 41 65 34 69 19Q55 21 26 26Z"/>%0A  <path d="M0 33Q23 32 83 22L91 22Q98 24 99 29Q96 30 87 29Q57 28 17 39Q10 41 6 38Z"/>%0A  <path d="M39 3Q44 0 55 6L53 13 51 53 45 56Q43 55 44 49L43 13Z"/>%0A  <path d="M17 51Q35 50 71 43L79 46 79 48 27 57ZM5 62Q33 59 73 53Q86 50 92 56L90 59Q62 57 18 67Q12 69 5 62Z"/>%0A  <path d="M25 69Q30 67 37 71L37 99Q33 106 29 99Z M31 71Q55 66 66 63L77 69 74 77 71 96Q68 105 63 101L60 94 63 71 35 76Z M34 83L58 77 65 80 63 82 34 88Z M33 94Q42 94 64 89L67 95 35 100Z"/>%0A  <!-- の -->%0A  <path d="M149 87C194 72 182 28 151 32C154 42 139 72 124 80C116 85 109 73 109 63C108 43 135 24 154 26C199 28 202 83 149 87ZM144 33C129 37 116 51 117 63C117 69 120 72 124 67Q141 50 144 33Z" fill-rule="evenodd"/>%0A  <!-- 間 -->%0A  <path d="M202 13Q206 13 214 17L211 89Q210 102 205 103Q201 101 200 92Q206 33 202 13Z M209 17L235 10 243 14Q240 19 239 41Q238 50 231 44L209 48 210 42 230 38 232 17 209 22Z M209 31L226 25 233 29 211 36Z"/>%0A  <path d="M252 13L260 13 280 7 291 13 289 20 291 86C290 99 287 106 281 104L266 89Q283 96 281 86L279 14 261 18 261 37 280 33 282 39 260 43Q256 46 254 39Z M259 25L273 21 278 24 258 30Z"/>%0A  <path d="M226 55Q230 54 235 56L236 84 232 90 229 86Z M233 56L256 49 264 54 261 81Q258 88 254 81L235 86 233 81 253 76 254 56 233 61Z M234 68L249 63 255 67 235 73Z"/>%0A</g>%0A<g transform="translate(315 37) rotate(-3)">%0A  <path fill="%23cc4328" d="M2 2Q26 -1 50 1Q54 3 52 30L52 51Q37 53 2 52Q-1 27 2 2Z"/>%0A  <g fill="none" stroke="%23ffe8cc" stroke-width="2.6" stroke-linejoin="round">%0A    <path d="M6 6H47V47H6Z M10 11H23V24H17 M28 11H41V24H35 M11 16L16 18M11 24L18 20 M29 16L34 18M29 24L36 20 M26 25L24 29H39V43H14V29H24 M14 36H39"/>%0A  </g>%0A</g>%0A</svg>%0A';

// src/brush.js
var clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
var mix = (a, b, t) => a + (b - a) * t;
var smooth = (t) => t * t * (3 - 2 * t);
var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function envelope(stops, t) {
  for (let i = 2; i < stops.length; i += 2) {
    if (t <= stops[i]) {
      return mix(stops[i - 1], stops[i + 1], smooth((t - stops[i - 2]) / (stops[i] - stops[i - 2])));
    }
  }
  return stops.at(-1);
}
var widths = {
  across: [0, 10, 0.047, 61, 0.14, 49, 0.46, 39, 0.72, 43, 0.85, 52, 0.932, 77, 0.989, 56, 1, 22],
  down: [0, 12, 0.038, 93, 0.115, 73, 0.35, 64, 0.74, 70, 0.88, 67, 0.96, 45, 1, 7],
  stop: [0, 12, 0.056, 90, 0.13, 67, 0.35, 63, 0.71, 67, 0.91, 74, 0.971, 64, 1, 37],
  left: [0, 32, 0.067, 81, 0.24, 78, 0.42, 69, 0.65, 49, 0.79, 31, 0.95, 9, 1, 0.6],
  right: [0, 6, 0.14, 36, 0.42, 55, 0.63, 74, 0.755, 89, 0.815, 88, 0.945, 23, 1, 0.5],
  mark: [0, 3, 0.05, 16, 0.25, 21, 0.45, 13, 0.76, 19, 0.9, 14, 1, 0.6]
};
function nibType(input) {
  const end = input.at(-1), previous = input[Math.floor((input.length - 1) * 0.77)];
  const dx = end.x - previous.x, dy = end.y - previous.y;
  if (Math.abs(dy) < Math.abs(dx) * 0.32) return "across";
  if (Math.abs(dx) < Math.abs(dy) * 0.29) return "down";
  return dx < 0 ? "left" : "right";
}
function sample(points) {
  if (points.length === 0) return [];
  const input = [];
  for (const p of points) {
    const previous = input.at(-1);
    const d = previous ? distance(previous, p) : 0;
    if (previous && d < 5e-4) continue;
    input.push({ ...p, d: (previous?.d || 0) + d });
  }
  const len = input.at(-1).d;
  if (len < 6e-3) return [];
  const steps = clamp(Math.ceil(len * 250), 12, 1100);
  const path = [];
  for (let i = 0, j = 1; i <= steps; i++) {
    const t = i / steps;
    while (j < input.length - 1 && input[j].d < len * t) j++;
    const a = input[j - 1], b = input[j];
    const f = (len * t - a.d) / (b.d - a.d);
    path.push({
      x: mix(a.x, b.x, f) * 1e3,
      y: mix(a.y, b.y, f) * 1e3,
      t,
      time: mix(a.time, b.time, f),
      pressure: mix(a.pressure, b.pressure, f)
    });
  }
  for (let pass = 0; pass < 2; pass++) {
    const copy = path.slice();
    const radius = clamp(Math.round(steps * 0.049 / len), 1, 13);
    for (let i = 1; i < steps; i++) {
      const p = copy[i];
      let x = p.x, y = p.y;
      let r = Math.min(i, steps - i, radius);
      if (distance(copy[i - r], copy[i + r]) < 0.87 * 2 * r * len * 1e3 / steps) r = Math.min(r, 4);
      for (let j = 1; j <= r; j++) {
        x += copy[i - j].x + copy[i + j].x;
        y += copy[i - j].y + copy[i + j].y;
      }
      path[i] = { ...p, x: x / (2 * r + 1), y: y / (2 * r + 1) };
    }
  }
  return path;
}
function prepare(points, { live = false, mark = false, seed = 1 } = {}) {
  const path = sample(points);
  if (!path.length) return [];
  const length = path.reduce((l, p, i) => i ? l + distance(p, path[i - 1]) : 0, 0);
  const type = mark ? "mark" : nibType(path);
  const profile = type === "down" && length < 650 ? widths.stop : widths[type];
  const entryWidth = widths[nibType(path.slice(0, Math.max(3, Math.ceil(path.length * 0.16))))];
  let velocity = 1, force = 1;
  return path.map((p, i) => {
    const back = path[Math.max(0, i - 3)], ahead = path[Math.min(path.length - 1, i + 3)];
    const span = distance(back, ahead) || 1;
    const dx = (ahead.x - back.x) / span, dy = (ahead.y - back.y) / span;
    const elapsed = ahead.time - back.time;
    if (elapsed > 0) velocity = mix(velocity, clamp(span / elapsed, 0.25, 3.4), 0.13);
    if (p.pressure > 0) force = mix(force, 0.65 + p.pressure * 0.72, 0.2);
    const speed = clamp(1.14 - velocity * 0.14, 0.76, 1.12);
    const t = p.t;
    const lean = 0.59 * (dx * dx - dy * dy) - 0.13 * Math.sin(8 * t + seed);
    const body = 50 + 19 * dy * dy;
    const start = clamp(t * length / 27);
    const flow = mark ? 1 : smooth(clamp((t - 0.23) / 0.23));
    const finalWidth = mix(envelope(entryWidth, t), envelope(profile, t), flow);
    const width = live ? mix(12, body, start) : mix(body, finalWidth, clamp(length / 195));
    const wave = 1 + 0.027 * Math.sin(19 * t + seed) + 0.011 * Math.sin(53 * t - seed);
    const r = width * 0.5 * speed * force * wave * clamp(Math.sqrt(length / 115), 0.44, 1);
    const entry = mark ? 0 : 1 - smooth(clamp(t * length / 40));
    const lift = !live && type === "right" ? smooth(clamp((t - 0.7) / 0.3)) : 0;
    return {
      x: p.x - 17 * entry + 7 * lift,
      y: p.y - 14 * entry - 14 * lift,
      nx: (-dy + dx * lean - 0.39 * lift) * r,
      ny: (dx + dy * lean - 0.14 * lift) * r,
      dry: clamp(t * 0.65 + 0.13 * velocity + 0.08 * Math.sin(t * 15 + seed)),
      t,
      seed
    };
  });
}
function ribbon(ctx, path, from, to, offset, width, rough, phase, color) {
  if (to <= from) return;
  ctx.beginPath();
  for (let side = -1; side <= 1; side += 2) {
    for (let i = side < 0 ? from : to; i >= from && i <= to; i -= side) {
      const p = path[i];
      const noise = Math.sin(i * 0.092 + phase) * 0.48 + Math.sin(i * 0.38 + 2 * phase) * 0.23 + Math.sin(i * 2.7 + phase + side * 4) * 0.29;
      const u = offset + side * width * (1 + rough * 0.4 * noise) + rough * noise * (0.64 + p.dry);
      ctx.lineTo(p.x + p.nx * u, p.y + p.ny * u);
    }
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
function paint(ctx, path, { progress = 1, live = false, mark = false } = {}) {
  if (!path.length) return;
  const last = path.length - 1;
  const stop = Math.floor(last * progress);
  const seed = path[0].seed;
  const edge = mark ? "#c8341630" : "#37312526";
  const dark = mark ? "#d43e1ee8" : "#161717";
  ribbon(ctx, path, 0, stop, 0, 1.055, 0.048, seed, edge);
  ribbon(ctx, path, 0, stop, 0, 0.978, 0.035, seed, dark);
  if (live) return;
  const random = (i) => {
    const n = Math.sin(699 * i + seed * 101) * 31415;
    return n - Math.floor(n);
  };
  for (let i = 0; i < 68; i++) {
    const u = random(i) * 2 - 1;
    const white = i % 3 !== 0;
    const x = random(i * 3.3);
    const from = Math.floor(last * x * 0.83);
    const end = Math.min(stop, Math.ceil(last * (x * 0.83 + random(i * 6) * 0.45 + 0.09)));
    const color = white ? "rgba(255,246,221," + (0.013 + 0.045 * x) + ")" : "#0503053a";
    ribbon(ctx, path, from, end, u, 4e-3 + random(i * 5) * 0.045, 0.033, i, color);
  }
  for (let i = 1; i <= 28; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const u = side * (0.94 + random(i) * 0.22);
    const start = Math.floor(last * random(i * 3.7) * 0.82);
    const end = Math.min(stop, start + Math.ceil(last * (0.15 + random(i * 2.1) * 0.45)));
    ribbon(ctx, path, start, end, u, 7e-3 + 0.014 * random(i * 8), 0.044, i, mark ? "#d3422088" : "#16161599");
  }
  for (let i = 1; i <= 21; i++) {
    const u = (i % 2 === 0 ? -1 : 1) * (0.46 + random(i) * 0.54);
    const start = Math.floor(last * (0.37 + 0.59 * random(i * 4)));
    const end = Math.min(stop, start + Math.ceil(last * (0.06 + random(i * 2.1) * 0.25)));
    ribbon(
      ctx,
      path,
      start,
      end,
      u,
      7e-3 + random(i * 6) * 0.012,
      0.012,
      i,
      "rgba(255,249,227," + (0.08 + 0.6 * path[start].dry * Math.abs(u)) + ")"
    );
  }
}
function circle() {
  const path = [];
  for (let i = 0; i <= 240; i++) {
    const a = -0.78 + 6.93 * i / 240;
    const radius = 0.456 + 0.012 * Math.sin(3 * a) + 0.01 * Math.cos(5 * a) - 0.035 * Math.max(0, (i - 206) / 34);
    path.push({ x: 0.498 + radius * Math.cos(a), y: 0.511 + (radius - 2e-3) * Math.sin(a) });
  }
  return prepare(path, { mark: true });
}

// src/score.js
var SAMPLES = 24;
var pointDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function sampleStroke(path) {
  if (!path || path.length < 2) return null;
  const points = [path[0]];
  const lengths = [0];
  let length = 0;
  for (let i = 1; i < path.length; i++) {
    const d = pointDistance(points[points.length - 1], path[i]);
    if (!d || d < 0.012 && i < path.length - 1) continue;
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
function matchStroke(ref, stroke2) {
  if (!ref || !stroke2) return 0;
  const a = ref.samples, b = stroke2.samples;
  const squared = a.reduce((sum, p, i) => sum + pointDistance(p, b[i]) ** 2, 0);
  const rms = Math.sqrt(squared / SAMPLES);
  const ends = (pointDistance(a[0], b[0]) + pointDistance(a[SAMPLES - 1], b[SAMPLES - 1])) / 2;
  const deviation = Math.abs(Math.log(stroke2.length / ref.length));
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
  const ref = refs[i], stroke2 = strokes[i];
  if (!stroke2 || !ref) return `${i + 1}画目は線を引こう`;
  if (values[i] >= 75) return "形がよく似ています";
  const reversed = { ...stroke2, samples: [...stroke2.samples].reverse() };
  if (matchStroke(ref, reversed) >= 70) return `${i + 1}画目の向きに注目`;
  if (refs.some((r, j) => i !== j && matchStroke(r, stroke2) >= 75)) {
    return "書き順を見直そう";
  }
  const ratio = stroke2.length / ref.length;
  if (ratio < 0.75 || ratio > 1.3) return `${i + 1}画目の長さに注目`;
  return `${i + 1}画目の形に注目`;
}
function score(target, actual) {
  const refs = target.map(sampleStroke);
  const strokes = actual.map((path, i) => {
    const stroke2 = sampleStroke(path);
    if (stroke2 && refs[i] && stroke2.length < 0.2 * refs[i].length) return null;
    return stroke2;
  });
  const values = refs.map((r, i) => matchStroke(r, strokes[i]));
  const mean = values.reduce((sum, n) => sum + n, 0) / (refs.length || 1);
  const missing = refs.filter((_, i) => !strokes[i]).length;
  const extra = Math.max(0, strokes.length - refs.length);
  const percent = Math.round(mean * 0.75 ** missing * 0.55 ** extra);
  return {
    percent,
    perStroke: values.map(Math.round),
    hint: feedback(refs, strokes, values, percent)
  };
}

// src/models.js
function stroke(...numbers) {
  const points = [];
  for (let i = 0; i < numbers.length; i += 2) {
    points.push({ x: numbers[i], y: numbers[i + 1] });
  }
  return points;
}
var models = [
  {
    name: "木",
    reading: "き",
    paths: [
      stroke(0.2, 0.35, 0.37, 0.34, 0.58, 0.32, 0.8, 0.3),
      stroke(0.5, 0.12, 0.51, 0.36, 0.5, 0.62, 0.49, 0.87),
      stroke(0.49, 0.35, 0.42, 0.49, 0.33, 0.62, 0.22, 0.73, 0.13, 0.78),
      stroke(0.52, 0.37, 0.6, 0.51, 0.71, 0.65, 0.87, 0.75)
    ]
  },
  {
    name: "山",
    reading: "やま",
    paths: [
      stroke(0.5, 0.16, 0.51, 0.4, 0.5, 0.78),
      stroke(0.2, 0.38, 0.19, 0.57, 0.2, 0.78, 0.44, 0.78, 0.69, 0.76, 0.8, 0.75),
      stroke(0.8, 0.35, 0.81, 0.56, 0.8, 0.82)
    ]
  },
  {
    name: "川",
    reading: "かわ",
    paths: [
      stroke(0.26, 0.17, 0.27, 0.35, 0.26, 0.53, 0.22, 0.7, 0.12, 0.84),
      stroke(0.5, 0.2, 0.5, 0.4, 0.49, 0.6, 0.49, 0.76),
      stroke(0.76, 0.15, 0.76, 0.37, 0.75, 0.62, 0.75, 0.86)
    ]
  }
];

// src/view.js
var icon = (path) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
var help = icon('<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2.3c-1.4 1-2 1.3-2 2.7m0 3v.2"/>');
var play = icon('<circle cx="12" cy="12" r="9.5"/><path d="m10 8 6 4-6 4Z" stroke-width="1" fill="currentColor"/>');
var undo = icon('<path d="m8 5-5 5 5 5m-5-5h12a6 6 0 0 1 0 12h-3" transform="translate(0 -1.5)"/>');
var clear = icon('<path d="M3.5 4.5v6h6m-6 0a8.5 8.5 0 1 1 1.1 6"/>');
var check = icon('<path d="m5 12 5 5L20 6" stroke-width="2.1"/>');
var next = icon('<path d="M3 12h17m-7-7 7 7-7 7"/>');
var save = icon('<path d="M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5"/>');
var weight = '<i class="weight" aria-hidden="true"><i></i></i>';
var tabs = models.map((m, i) => `<button data-index="${i}" aria-label="${m.name}（${m.reading}）">${m.name}</button>`).join("");
var markup = `
<div class="space" lang="ja">
  <div class="stage">
    <header>
      <img alt="書の間" class="name" draggable="false">
      <nav aria-label="お題を選ぶ">${tabs}</nav>
      <button class="help" aria-label="遊び方">${help}<span>遊び方</span></button>
    </header>
    <div class="desk">
      <div class="paper sample">
        <div class="sheet">
          <canvas class="model" aria-label="お手本"></canvas>
        </div>
        <span class="label">お手本</span>
        <i class="seal" aria-hidden="true"></i>
      </div>
      <div class="tools">
        <div class="practice">
          <button class="play">${play}<span>筆順を見る</span></button>
          <button class="trace" role="switch" aria-checked="false"><i></i>なぞり書き</button>
        </div>
        <div class="result" role="status" hidden>
          <div class="grade"><span>類似度</span><b></b><small>%</small></div>
          <span class="hint"></span>
        </div>
      </div>
      <div class="paper writing">
        <div class="sheet">
          <canvas class="ghost" aria-hidden="true" hidden></canvas>
          <canvas class="ink" aria-label="半紙"></canvas>
          <canvas class="active" aria-hidden="true"></canvas>
          <span class="prompt">ここに書く</span>
          <span class="count"></span>
        </div>
        ${weight}${weight}
      </div>
      <div class="utensils" aria-hidden="true"><i class="brushes"></i><i class="suzuri"></i></div>
      <div class="actions">
        <div class="writing-tools">
          <button class="undo">${undo}一画戻す</button>
          <button class="clear">${clear}書き直す</button>
          <button class="finish main">採点する${check}</button>
        </div>
        <div class="finished-tools" hidden>
          <button class="save" aria-label="作品を保存" title="作品を保存">${save}</button>
          <button class="retry">${clear}もう一度</button>
          <button class="next main">次の文字${next}</button>
        </div>
      </div>
    </div>
  </div>
  <dialog aria-label="遊び方">
    <h2>遊び方</h2>
    <p>木・山・川から一文字選び、お手本を見ながら半紙に指やマウスで書きます。</p>
    <p>ゆっくり運ぶと太く、速く払うと細くなります。迷ったら「筆順を見る」や「なぞり書き」を試してみてください。</p>
    <p>「採点する」でお手本との類似度を表示します。形・位置・長さ・向き・筆順・画数を比べ、60%以上で朱丸がつきます。</p>
    <form method="dialog"><button class="main">閉じる</button></form>
  </dialog>
</div>`;

// src/paper.js
var surfaces;
function texture() {
  if (surfaces) return surfaces;
  let seed = 6;
  function noise() {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  const side = 384;
  const tile = document.createElement("canvas");
  tile.width = tile.height = side;
  const ctx = tile.getContext("2d");
  function grain(cloth) {
    const pixels = ctx.createImageData(side, side);
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        const n = 4 * (x + side * y);
        const weave = cloth ? (x % 3 === 0 ? 0.13 : 0) + (y % 3 === 0 ? 0.09 : 0) - 0.11 : 0;
        const h = noise() + weave;
        const tint = h > 0.5 ? 255 : 0;
        pixels.data.set([tint, tint, tint, Math.abs(h - 0.5) * (cloth ? 33 : 19)], n);
      }
    }
    ctx.putImageData(pixels, 0, 0);
    if (!cloth) {
      for (let i = 0; i < 3300; i++) {
        const x = noise() * side, y = noise() * side;
        const dx = (noise() - 0.5) * 18, dy = (noise() - 0.5) * 11;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + dx * 0.45, y + dy * 0.55 + noise() * 3, x + dx, y + dy);
        ctx.lineWidth = 0.2 + noise() * 0.95;
        ctx.strokeStyle = noise() > 0.5 ? "#fffefa9e" : "#6c502812";
        ctx.stroke();
      }
    }
    return "url(" + tile.toDataURL() + ")";
  }
  surfaces = { felt: grain(true), paper: grain(false) };
  return surfaces;
}

// src/style.css
var style_default = `/* src/style.css */
:host {
  display: block;
  height: 100%;
  container: board / size;
  isolation: isolate;
  color-scheme: only light;
}
* {
  box-sizing: border-box;
}
[hidden] {
  display: none !important;
}
.space {
  --milk: #faf3df;
  --gold: #e1c590;
  --red: #be4027;
  --mincho:
    "Hiragino Mincho ProN",
    "Yu Mincho",
    "YuMincho",
    "Noto Serif CJK JP",
    serif;
  --gap: clamp(28px, 3.8cqw, 64px);
  --sheet: min(31cqw, calc((100cqh - 229px) * .72754), 552px);
  --width: calc(var(--sheet) * 2.66 + var(--gap) * 2);
  --ui: clamp(14px, 1.28cqw, 18px);
  position: relative;
  height: 100%;
  width: 100%;
  display: grid;
  place-items: safe center;
  overflow: auto;
  background:
    radial-gradient(
      ellipse at 46% 35%,
      #364953,
      #223640 57%,
      #162830);
  color: var(--milk);
  font: 500 var(--ui)/1.55 var(--mincho);
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
}
.space::before,
.space::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.space::before {
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 760">%0A  <defs>%0A    <linearGradient id="stem" x2="1" y2="0">%0A      <stop stop-color="%23af9966"/><stop offset=".42" stop-color="%23ebd499"/><stop offset="1" stop-color="%23b99c5c"/>%0A    </linearGradient>%0A    <path id="leaf" d="M0 0Q19 -13 42 -14Q70 -15 115 2Q62 -4 43 -1Q16 4 0 0ZM10 -1Q38 -9 66 -6Q43 -11 10 -1" fill-rule="evenodd"/>%0A    <g id="sprig" fill="url(%23stem)">%0A      <path d="M0 1Q58 -10 122 24Q59 -7 0 4Z"/>%0A      <use href="%23leaf" transform="translate(20 0) rotate(79) scale(.98 .84)"/>%0A      <use href="%23leaf" transform="translate(28 0) rotate(-28) scale(.91 .7)"/>%0A      <use href="%23leaf" transform="translate(44 3) rotate(50) scale(.75 .72)"/>%0A      <use href="%23leaf" transform="translate(53 6) rotate(32) scale(.98 .78)"/>%0A      <use href="%23leaf" transform="translate(76 9) rotate(-5) scale(.94 .68)"/>%0A      <use href="%23leaf" transform="translate(86 13) rotate(42) scale(.95 .79)"/>%0A      <use href="%23leaf" transform="translate(107 19) rotate(21) scale(.84 .63)"/>%0A    </g>%0A  </defs>%0A  <g opacity=".47" fill="url(%23stem)" transform="translate(25 -65) rotate(7)">%0A    <path d="M5 -3H28Q24 81 31 145L7 147Q10 85 5 -3M7 151L31 150Q24 236 30 310L6 313Q10 228 7 151M6 317L30 315Q23 386 28 488L4 489Q11 417 6 317M3 493L29 492Q23 595 31 739H2Q8 596 3 493"/>%0A    <path d="M2 146Q19 140 34 143L36 148 3 152ZM0 312Q20 306 35 311L35 315 1 319ZM0 488L34 486 33 492 3 493Z"/>%0A    <path d="M26 311Q54 198 106 139L66 207Q40 257 34 310Z"/>%0A    <use href="%23sprig" transform="translate(60 205) rotate(-32) scale(1.14)"/>%0A    <use href="%23sprig" transform="translate(34 265) rotate(19) scale(.95)"/>%0A    <use href="%23sprig" transform="translate(91 159) rotate(-89) scale(.93)"/>%0A  </g>%0A  <g fill="url(%23stem)">%0A    <path d="M0 560Q25 457 80 374Q111 327 123 316Q83 371 63 407Q29 469 0 599Z"/>%0A    <path d="M22 495Q73 441 144 427L89 445Q59 458 20 504Z"/>%0A    <use href="%23sprig" transform="translate(79 379) rotate(-24) scale(1.13)"/>%0A    <use href="%23sprig" transform="translate(57 417) rotate(99) scale(.79)"/>%0A    <use href="%23sprig" transform="translate(93 441) rotate(22) scale(.92)"/>%0A    <use href="%23leaf" transform="translate(123 319) rotate(-58) scale(.94 .69)"/>%0A    <use href="%23leaf" transform="translate(118 323) rotate(-26) scale(.8 .53)"/>%0A    <use href="%23leaf" transform="translate(42 468) rotate(62) scale(1.5 1.2)"/>%0A    <use href="%23leaf" transform="translate(32 494) rotate(89) scale(1.43 1.12)"/>%0A  </g>%0A</svg>%0A') left -2cqw top -6cqh / auto min(98cqh, 48cqw) no-repeat;
  opacity: .31;
}
.space::after {
  background: var(--felt);
  mix-blend-mode: overlay;
}
.stage {
  width: var(--width);
  position: relative;
  z-index: 1;
  margin: 20px 0;
}
header {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  margin-bottom: clamp(20px, 3.65cqh, 44px);
}
.name {
  display: block;
  width: clamp(128px, 14cqw, 184px);
  max-width: 100%;
}
button {
  appearance: none;
  color: inherit;
  font: inherit;
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .49em;
  letter-spacing: .045em;
  white-space: nowrap;
  transition:
    opacity .2s,
    color .18s,
    background-color .18s,
    transform .15s;
  touch-action: manipulation;
}
button:focus-visible {
  outline: 2px solid #deb873;
  outline-offset: 4px;
}
button svg {
  width: 1.35em;
  height: 1.35em;
  color: var(--gold);
  flex-shrink: 0;
}
button:disabled {
  cursor: default;
  opacity: .54;
}
button:active:enabled {
  transform: translateY(1px);
}
.help {
  justify-self: end;
}
nav {
  display: flex;
  align-items: center;
  gap: clamp(12px, 1.35cqw, 24px);
}
nav::before,
nav::after {
  content: "";
  width: clamp(28px, 5cqw, 94px);
  height: 7px;
  background:
    radial-gradient(
      closest-side,
      var(--gold) 75%,
      transparent 100%) right center / 6px 6px no-repeat,
    linear-gradient(
      90deg,
      transparent,
      #dec089bb) left center / 98% 1px no-repeat;
}
nav::after {
  transform: rotate(180deg);
}
nav button {
  --d: clamp(47px, 4.4cqw, 62px);
  width: var(--d);
  height: var(--d);
  border: 1px solid #d5b9858c;
  border-radius: 50%;
  font-size: calc(var(--d) * .48);
  letter-spacing: 0;
  line-height: 1;
  position: relative;
}
nav button[aria-pressed=true] {
  background:
    linear-gradient(
      145deg,
      #d54b2e,
      #ad311d);
  border-color: #ef9971c9;
  box-shadow:
    0 2px 4px #0a151873,
    inset 0 0 0 3px var(--red),
    inset 0 0 0 4px #ffe7b34f;
}
.desk {
  position: relative;
  display: grid;
  grid-template-columns: var(--sheet) var(--sheet) calc(var(--sheet) * .66);
  grid-template-areas: "sample writing implements" "tools actions .";
  gap: clamp(26px, 3.9cqh, 45px) var(--gap);
}
.utensils {
  grid-area: implements;
  display: grid;
  grid-template-columns: 44% 56%;
  align-self: stretch;
  pointer-events: none;
}
.brushes {
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="144" height="550" viewBox="0 0 144 550" fill="none">%0A  <defs>%0A    <filter id="fdSoft" x="-55%" y="-35%" width="210%" height="170%" color-interpolation-filters="sRGB">%0A      <feGaussianBlur stdDeviation="4.1"/>%0A    </filter>%0A    <filter id="fdNear" x="-50%" y="-18%" width="200%" height="136%" color-interpolation-filters="sRGB">%0A      <feGaussianBlur stdDeviation="1.45"/>%0A    </filter>%0A    <linearGradient id="fdWood">%0A      <stop offset="0%" stop-color="%2372411e"/>%0A      <stop offset="4%" stop-color="%23a26730"/>%0A      <stop offset="14%" stop-color="%23dd9d51"/>%0A      <stop offset="29%" stop-color="%23f5c57c"/>%0A      <stop offset="38%" stop-color="%23edb865"/>%0A      <stop offset="52%" stop-color="%23dda24e"/>%0A      <stop offset="71%" stop-color="%23c48238"/>%0A      <stop offset="89%" stop-color="%238e4d1f"/>%0A      <stop offset="96%" stop-color="%23643415"/>%0A      <stop offset="100%" stop-color="%23965021"/>%0A    </linearGradient>%0A    <linearGradient id="fdAge" x2="0" y2="1">%0A      <stop offset="0%" stop-color="%233d1001" stop-opacity=".77"/>%0A      <stop offset="2%" stop-color="%237a2b02" stop-opacity=".24"/>%0A      <stop offset="17%" stop-color="%23ca680f" stop-opacity=".04"/>%0A      <stop offset="29%" stop-color="%23853c05" stop-opacity=".03"/>%0A      <stop offset="46%" stop-color="%23fffbb8" stop-opacity=".14"/>%0A      <stop offset="63%" stop-color="%23fffbb8" stop-opacity=".02"/>%0A      <stop offset="83%" stop-color="%23aa4600" stop-opacity=".10"/>%0A      <stop offset="96%" stop-color="%239c4200" stop-opacity=".24"/>%0A      <stop offset="100%" stop-color="%232b1003" stop-opacity=".75"/>%0A    </linearGradient>%0A    <linearGradient id="fdJoint" x2=".06" y2="1">%0A      <stop offset="0%" stop-color="%239c470b" stop-opacity="0"/>%0A      <stop offset="34%" stop-color="%23743005" stop-opacity=".2"/>%0A      <stop offset="55%" stop-color="%23491e05" stop-opacity=".75"/>%0A      <stop offset="63%" stop-color="%23ffca6d" stop-opacity=".36"/>%0A      <stop offset="78%" stop-color="%23914005" stop-opacity=".26"/>%0A      <stop offset="100%" stop-color="%23bc5203" stop-opacity="0"/>%0A    </linearGradient>%0A    <linearGradient id="fdUrushi">%0A      <stop offset="0%" stop-color="%230c0909"/>%0A      <stop offset="8%" stop-color="%23242021"/>%0A      <stop offset="19%" stop-color="%23413734"/>%0A      <stop offset="26%" stop-color="%23625650"/>%0A      <stop offset="33%" stop-color="%23373030"/>%0A      <stop offset="48%" stop-color="%23201917"/>%0A      <stop offset="80%" stop-color="%23090709"/>%0A      <stop offset="94%" stop-color="%23171316"/>%0A      <stop offset="100%" stop-color="%23393434"/>%0A    </linearGradient>%0A    <linearGradient id="fdBrass">%0A      <stop offset="0%" stop-color="%238c5017"/>%0A      <stop offset="11%" stop-color="%23dbaa53"/>%0A      <stop offset="25%" stop-color="%23fff6bd"/>%0A      <stop offset="45%" stop-color="%23ecc373"/>%0A      <stop offset="80%" stop-color="%23a36a28"/>%0A      <stop offset="92%" stop-color="%23714010"/>%0A      <stop offset="100%" stop-color="%23c69747"/>%0A    </linearGradient>%0A    <linearGradient id="fdSumi" gradientUnits="userSpaceOnUse" x1="-14" x2="14">%0A      <stop offset="0%" stop-color="%230c0d0f"/>%0A      <stop offset="12%" stop-color="%23222325"/>%0A      <stop offset="24%" stop-color="%233d3b39"/>%0A      <stop offset="32%" stop-color="%232f2f30"/>%0A      <stop offset="52%" stop-color="%23121316"/>%0A      <stop offset="79%" stop-color="%2306080b"/>%0A      <stop offset="98%" stop-color="%23181a1c"/>%0A    </linearGradient>%0A    <linearGradient id="fdHair" x2=".03" y2="1">%0A      <stop offset="0%" stop-color="%235f513d"/>%0A      <stop offset="6%" stop-color="%23dfceac"/>%0A      <stop offset="19%" stop-color="%23b3946d"/>%0A      <stop offset="26%" stop-color="%23a3907a" stop-opacity=".46"/>%0A      <stop offset="40%" stop-color="%230e1013" stop-opacity=".2"/>%0A      <stop offset="56%" stop-color="%2306080c" stop-opacity=".12"/>%0A      <stop offset="100%" stop-color="%2300030a" stop-opacity=".97"/>%0A    </linearGradient>%0A    <linearGradient id="fdShell" x1=".48" y1="0" x2=".55" y2="1">%0A      <stop offset="0%" stop-color="%23fffef4"/>%0A      <stop offset="28%" stop-color="%23f9f4e6"/>%0A      <stop offset="56%" stop-color="%23e7e2d3"/>%0A      <stop offset="87%" stop-color="%23c1b9a5"/>%0A      <stop offset="100%" stop-color="%23867e6b"/>%0A    </linearGradient>%0A    <linearGradient id="fdHeel" x1=".51" y1="0" x2=".51" y2="1">%0A      <stop offset="0%" stop-color="%23d4ceba"/>%0A      <stop offset="47%" stop-color="%23aca997"/>%0A      <stop offset="78%" stop-color="%23817967"/>%0A      <stop offset="100%" stop-color="%23544c41"/>%0A    </linearGradient>%0A    <linearGradient id="fdShade">%0A      <stop offset="0%" stop-color="%2351534e" stop-opacity="0"/>%0A      <stop offset="18%" stop-color="%23706d5f" stop-opacity=".1"/>%0A      <stop offset="40%" stop-color="%23423e36" stop-opacity=".66"/>%0A      <stop offset="65%" stop-color="%23857964" stop-opacity="0"/>%0A      <stop offset="90%" stop-color="%23493e29" stop-opacity=".25"/>%0A      <stop offset="100%" stop-color="%232d2414" stop-opacity=".48"/>%0A    </linearGradient>%0A    <linearGradient id="fdFineWood">%0A      <stop stop-color="%2357301e"/>%0A      <stop offset=".1" stop-color="%2391522b"/>%0A      <stop offset=".28" stop-color="%23e8af7c"/>%0A      <stop offset=".43" stop-color="%23cd8554"/>%0A      <stop offset=".7" stop-color="%23a55628"/>%0A      <stop offset=".94" stop-color="%23582b12"/>%0A      <stop offset="1" stop-color="%23713517"/>%0A    </linearGradient>%0A    <linearGradient id="fdFineHair" x2="0" y2="1">%0A      <stop stop-color="%23baa793"/>%0A      <stop offset=".2" stop-color="%23cbc0a9"/>%0A      <stop offset=".4" stop-color="%237f766d" stop-opacity=".62"/>%0A      <stop offset=".57" stop-color="%23232226" stop-opacity=".38"/>%0A      <stop offset="1" stop-color="%23020509"/>%0A    </linearGradient>%0A    <path id="fdStand" d="M8 382Q8 376 15 368Q18 364 19 357C21 346 24 343 28 344C34 344 33 354 38 358Q49 366 57 352C63 340 64 335 71 335C81 334 81 355 90 359Q99 363 105 351C108 345 111 342 114 344C118 346 118 360 122 365Q133 380 129 385C126 390 98 391 66 390L20 390Q8 390 8 382Z"/>%0A    <path id="fdBamboo" d="M-10.6 73C-10 132-10.8 156-10.4 201Q-9.8 285-11.5 390L11.4 390Q10.5 279 10.7 202Q10.6 151 10.5 73Z"/>%0A    <path id="fdBristle" d="M-11.7 429C-12.1 446-15.3 455-14 470C-12.9 483-7.6 495-9.2 507Q-10.5 520-19 531.4C-5.4 523 7.2 505.4 11.7 486C15.6 468 13.1 454 11.8 429Z"/>%0A    <path id="fdCord" d="M-1 51C-.2 39-13.9 31-9.5 17C-5.8 4 9 5.7 9.6 18C10.5 31 1.5 39 1 51"/>%0A    <g id="fdJointLine">%0A      <path fill="url(%23fdJoint)" d="M-10.5-8H10.4Q10.4-2 11 0Q10.3 5 10.5 11H-10.6Q-10 3-11-.4Z"/>%0A      <path d="M-10.6.1Q-8 1-7.3.4T-3 .6Q2 2 5.2.9T10.7.6" stroke="%234c2009" stroke-width=".65" opacity=".62"/>%0A      <path d="M-10.4 1Q-8 2-7 1.4T-3 1.6Q1 3 5 2" stroke="%23ffdf96" stroke-width=".8" opacity=".65"/>%0A      <path d="M-7.5 1Q-7-7-8-12Q-6.2-7-6.7-.4L-5 0ZM3 3Q5 6 4 18Q4 6 2 3Z" fill="%23572502" opacity=".4"/>%0A    </g>%0A    <g id="fdPine" fill="%232a4771">%0A      <path d="M-.8 0Q2-5-.3-9L0-15Q1-10 1.7-8L2-5L1 0ZM1-6L-5-10L-4-8ZM1-9L5-12L5-11Z"/>%0A      <path d="M-4-14Q-2-17 0-18Q1-18 4-14Q2-15 0-14ZM1-11Q4-14 6-14L9-11L6-12L5-11ZM-10-9L-6-12L-3-12L0-9L-5-10L-6-9ZM1-4L3-7L7-8L10-6L6-6L6-5Z"/>%0A    </g>%0A    <g id="fdSilhouette" fill="%23000">%0A      <use href="%23fdCord" stroke="%23000" fill="none" stroke-width="3"/>%0A      <path d="M-10 50H10L12 431H-12Z"/>%0A      <use href="%23fdBristle"/>%0A    </g>%0A%0A    <path id="fdFineTip" d="M-11.7 429Q-13 452-10 463Q-5 479 .4 504Q3 485 9 466C14 449 11.8 435 11.7 429Z"/>%0A    <g id="fdSilhouetteFine" fill="%23000">%0A      <use href="%23fdCord" stroke="%23000" fill="none" stroke-width="3"/>%0A      <path d="M-10 50H10L12 431H-12Z"/>%0A      <use href="%23fdFineTip"/>%0A    </g>%0A  <g id="fdString">%0A    <!-- Twisted silk -->%0A    <use href="%23fdCord" stroke="%23481815" stroke-width="4.7"/>%0A    <use href="%23fdCord" stroke="%23ab3b21" stroke-width="3.3" x="-.4" y=".25"/>%0A    <use href="%23fdCord" stroke="%23fbb478" stroke-dasharray=".3 1.65" stroke-width="1.92" opacity=".64" x="-.65" y=".45"/>%0A    <use href="%23fdCord" stroke="%23fdb58d" stroke-width=".6" x="-1.25" y=".85" opacity=".63"/>%0A    <path d="M-4.2 42H4.2V50H-4.2Z" fill="%23752414"/>%0A    <path d="M-4 43L4 42M-4 45L4 44M-4 47L4 46" stroke="%23d15a31" stroke-width="1.5"/>%0A    <path d="M-3 43L0 42.5M-3 45L1 44.5M-3 47L0 46.5" stroke="%23f8ad7d"/>%0A  </g>%0A  <g id="fdBambooVeins">%0A    <!-- Bamboo -->%0A    <use href="%23fdBamboo" fill="url(%23fdAge)"/>%0A    <path d="M-7 74Q-6 133-7 182T-8 387L-7 387Q-5 320-5.5 250T-5 74Z" fill="%23ffe9a2" opacity=".32"/>%0A    <path d="M-3 77Q-4 168-3 222T-4 384M5.5 78Q4 149 6 183T6 385M-8 90L-7.6 188M-9 179Q-8 236-9.5 334M1 157L.5 243L1 315M7 90L8 193L7 266L8.6 363" stroke="%23623005" opacity=".3" stroke-width=".58"/>%0A    <path d="M-6.5 80L-6 153M-6.3 171Q-6 213-6.8 286M-6.7 301L-7.6 378M-1 88Q-.5 111-1.2 160M2.8 242L2 325" stroke="%23fff9c5" opacity=".55" stroke-width=".6"/>%0A    <path d="M-8.4 77L-8.2 162M-7.3 195L-8 372M1.4 78Q2.5 168 1.4 204V378M4.5 86L3.9 227M-3 170L-3.6 355M8.6 228L9 368" stroke="%234a1c00" opacity=".4" stroke-width=".66" stroke-dasharray=".4 3 1 6 7 3 4 4 .2 2 1.5 5"/>%0A    <path d="M-5 85L-5 164M5 139L4.3 251M-4 206L-5 378M0 220L-1 348" stroke="%23fce2a5" opacity=".68" stroke-width=".55" stroke-dasharray=".6 12 9 4 2 5 13 2 .4 5 2.5 5"/>%0A    <use href="%23fdJointLine" transform="translate(0 143)"/>%0A    <use href="%23fdJointLine" transform="translate(0 305) scale(-1.02 1.12)"/>%0A    <path d="M-3 144Q-2 146-1.6 156Q.2 150-2 144M-8 300Q-8 305-8.6 304L-9 295Z" fill="%23712d02" opacity=".42"/>%0A  </g>%0A  <g id="fdCap">%0A    <!-- Lacquer cap -->%0A    <path d="M-10.9 74V55Q-10.8 47 0 47Q10.8 47 10.9 55V74Q.1 76-10.9 74Z" fill="url(%23fdUrushi)"/>%0A    <path d="M-10.9 70Q0 71 10.9 70L10.9 73Q0 74-10.9 73ZM-10.9 66Q0 67 10.9 66V67Q0 68-10.9 67Z" fill="url(%23fdBrass)"/>%0A    <path d="M-9.6 53Q-7 47-.4 48Q-5.5 49-6.4 52Z" fill="%23f4dbbb" opacity=".6"/>%0A    <path d="M-6 54V62M-4.5 54V64M-8 50L-6 49M9 57V65" stroke="%23ffefd9" stroke-width=".72" opacity=".48"/>%0A  </g>%0A  <g id="fdInk">%0A    <!-- Wet hairs -->%0A    <use href="%23fdBristle" fill="url(%23fdSumi)"/>%0A    <use href="%23fdBristle" fill="url(%23fdHair)"/>%0A    <path d="M-12 429Q-10 431-8 431Q-13 460-12 472L-15 462ZM12 429Q8 431 4 431Q9 447 10 466Q12 481 3 504Q17 484 13 460Z" fill="%230c0b0b" opacity=".33"/>%0A    <path d="M-12 434Q-14 455-13 470T-9 499M-7 434Q-10 464-6 488T-16 529M9 430Q18 469 8 495M11 432Q18 473 8 497M-9 431Q-15 467-11 480T-10 515M4 434C16 495-4 513-18 532M-3 435Q-9 471-6 488T-12 521" stroke="%23090a0b" stroke-width=".62" opacity=".79"/>%0A    <path d="M-10 434Q-16 464-12 479M-8 432Q-13 452-11 474M-5 433L-7 456M-4 431L-5 449M-2 430L-2 450M2 431L3 455M5 433L7 452M8 431L12 458M11 433L13 466" stroke="%23453223" stroke-width=".9" opacity=".68"/>%0A    <path d="M-9 431L-12 458M-6 431Q-9 453-8 463M-3 430L-4 453M1 431L2 446M6 431L9 451M9 431L12 454" stroke="%23f1deb3" stroke-width=".88" opacity=".69"/>%0A    <path d="M-6 447Q-8 470-5 485C-12 466-9 456-6 447ZM-9 463L-9 474L-8 478ZM-2 456Q-4 466-1 476M-12 457L-13 475" fill="%23e4e5dd" opacity=".32"/>%0A    <path d="M-10 454C-13 473-4 488-7 505M-8 473Q-6 482-5 498M-5 453Q-7 464-4 479M-6 462Q-6 468-5 473M-3 460L-3 466M-1 476Q3 500-8 516M12 479Q11 493 3 505" stroke="%23c8cdd4" opacity=".43" stroke-width=".66"/>%0A    <path d="M-8 465L-8 469M-10 462L-10 467M-7 471L-6.5 474M-4.5 458L-4.5 464" stroke="%23f7fafc" stroke-width=".78" opacity=".65"/>%0A    <path d="M-12 444Q-18 464-13 477M-12 481Q-4 512-19 533M-10 506Q-13 520-22 529M-6 519Q-15 531-20 532M-1 516Q-13 529-16 530M10 438Q18 460 13 476" stroke="%230a0b0c" stroke-width=".55"/>%0A  </g>%0A  <g id="fdCollar">%0A    <!-- Horn collar and gold bands -->%0A    <path d="M-11.4 387Q0 385 11.4 387L12.3 430Q0 433-12.3 430Z" fill="url(%23fdUrushi)"/>%0A    <path d="M-11.7 388Q0 386.5 11.7 388L11.7 391Q0 390  -11.7 391ZM-11.7 393Q0 392 11.7 393V394Q0 393-11.7 394ZM-12 419Q0 421 12 419V420Q0 422-12 420ZM-12 422Q0 424 12 422V425Q0 427-12 425Z" fill="url(%23fdBrass)"/>%0A    <path d="M-11.7 397Q0 396 11.7 397M-12 417Q0 419 12 417M-12 427.5Q0 430 12 427.5" stroke="%23050709" opacity=".9"/>%0A    <path d="M-7 397V415M-5.4 398V413M-7 427V429M10 396V416" stroke="%23ffeccc" stroke-width=".72" opacity=".43"/>%0A    <path d="M-4 407Q0 401 4 407Q0 413-4 407ZM-2.7 407Q0 410 2.7 407Q0 404-2.7 407ZM-1.2 407Q0 405 1.2 407Q0 409-1.2 407ZM0 403L-1 402L0 401L1 402ZM0 411L-1 412L0 413L1 412Z" fill="url(%23fdBrass)" fill-rule="evenodd"/>%0A  </g>%0A%0A  <g id="fdFineInk">%0A    <use href="%23fdFineTip" fill="url(%23fdSumi)"/>%0A    <use href="%23fdFineTip" fill="url(%23fdFineHair)"/>%0A    <path d="M-11 433Q-12 445-10 454M-8 432Q-9 452-4 464M-5 432Q-7 459-2 476M-2 432Q-4 446-2 462M2 431L3 456M6 431Q10 445 6 456M10 431Q12 446 7 464" stroke="%2341362c" stroke-width="1" opacity=".6"/>%0A    <path d="M-9.5 432L-9 450M-6 432Q-7 445-6 454M-3 432L-4 449M1 431L0 451M4 431L5 445M8 431L10 445" stroke="%23faeacc" opacity=".7"/>%0A    <path d="M-7 457Q-6 461-5 466M-5 457Q-5 465-2 475M-9 445L-8 456M-2 454Q-2 465 0 468M9 451Q11 457 6 469" stroke="%23dce2e3" opacity=".53" stroke-width=".83"/>%0A    <path d="M-12 445Q-12 461-5 476M-8 473Q0 493 1 506M1 501Q4 486 6 480M11 439Q16 452 8 474" stroke="%23111418" stroke-width=".77"/>%0A  </g>%0A  <g id="fdShadows">%0A    <use href="%23fdSilhouette" transform="translate(44 544) scale(1 -1)"/>%0A    <use href="%23fdSilhouetteFine" transform="translate(96 489) scale(.54 -.855)"/>%0A  </g>%0A  </defs>%0A  <g transform="translate(0 -212)">%0A    <use href="%23fdStand" fill="%23000" transform="translate(4 8)" filter="url(%23fdSoft)" opacity=".6"/>%0A    <use href="%23fdStand" fill="url(%23fdHeel)" transform="translate(0 4)"/>%0A    <use href="%23fdStand" fill="url(%23fdShell)"/>%0A    <path d="M12 376Q19 370 22 357Q23 348 28 346C23 355 26 364 20 371ZM54 359C61 351 66 337 72 338Q69 338 67 346Q64 355 54 359ZM102 358Q108 345 113 345Q109 351 108 356Z" fill="white" opacity=".9"/>%0A    <path d="M74 337Q81 348 84 354L90 360Q85 362 80 357Q76 354 74 337M114 348Q116 359 124 369Q115 366 114 348" fill="%23b1a994" opacity=".7"/>%0A    <g fill="%23295382">%0A      <path d="M12 378L20 366L22 361L29 357L34 362L43 369L55 376L47 382H18Z" opacity=".43"/>%0A      <path d="M52 374L65 358L68 356L71 351L78 358L80 359L84 363L98 368L106 372L72 375Z" opacity=".37"/>%0A      <path d="M57 374L68 359L66 366L70 362L65 372L73 370L75 362L81 367L86 373Z" opacity=".4"/>%0A      <path d="M10 377L19 372L22 372L26 368L29 366L32 370L32 374L41 377L45 384Q21 383 9 381Z" opacity=".63"/>%0A      <path d="M15 380L22 375L28 374L32 379L41 382L16 381ZM71 381Q88 378 95 378L102 375L113 373L119 366L128 377L128 382L102 383Z"/>%0A      <path d="M54 376Q74 374 84 376ZM77 378Q70 377 63 378ZM58 383Q95 381 101 383Z"/>%0A      <path d="M66 349Q68 348 69 349Q70 347 73 347L69 350ZM61 355Q62 354 64 354L66 352L64 355Z"/>%0A    </g>%0A    <use href="%23fdPine" transform="translate(111 376) scale(.97)"/>%0A    <use href="%23fdPine" transform="translate(119 376) scale(.56)"/>%0A    <use href="%23fdPine" transform="translate(27 378) scale(.6)"/>%0A    <path d="M9 382Q12 386 32 385T68 386Q122 387 129 382" stroke="%23254671" stroke-width="1.25"/>%0A    <path d="M9 384Q12 388 32 387T68 388Q122 389 129 384" stroke="%2333527b" stroke-width=".6"/>%0A    <use href="%23fdStand" fill="url(%23fdShade)"/>%0A    <path d="M12 378Q18 377 26 361M68 343Q66 347 62 352M24 347Q26 344 29 346M106 351Q109 345 111 345" stroke="%23fff" opacity=".68" stroke-linecap="round"/>%0A  </g>%0A  <use href="%23fdShadows" transform="translate(6 6)" filter="url(%23fdSoft)" opacity=".58"/>%0A  <use href="%23fdShadows" transform="translate(2.5 2)" filter="url(%23fdNear)" opacity=".54"/>%0A  <g transform="translate(44 544) scale(1 -1)" stroke-linecap="round">%0A    <use href="%23fdString"/>%0A    <use href="%23fdBamboo" fill="url(%23fdWood)"/>%0A    <use href="%23fdBambooVeins"/>%0A    <use href="%23fdCap"/>%0A    <use href="%23fdInk"/>%0A    <use href="%23fdCollar"/>%0A  </g>%0A  <g transform="translate(96 489) scale(.54 -.855)" stroke-linecap="round">%0A    <use href="%23fdString"/>%0A    <use href="%23fdBamboo" fill="url(%23fdFineWood)"/>%0A    <use href="%23fdBambooVeins" opacity=".78"/>%0A    <use href="%23fdCap"/>%0A    <use href="%23fdFineInk"/>%0A    <use href="%23fdCollar"/>%0A  </g>%0A</svg>%0A') center / contain no-repeat;
}
.suzuri {
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="184" height="550" viewBox="0 0 184 550" fill="none">%0A<defs>%0A  <filter id="shadow" x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>%0A  <filter id="stone"><feTurbulence baseFrequency=".67" numOctaves="3" type="fractalNoise" seed="12"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/></filter>%0A  <linearGradient id="edge" x2=".85" y2="1">%0A    <stop stop-color="%2385837d"/><stop offset=".15" stop-color="%23514f4e"/><stop offset=".43" stop-color="%23252728"/><stop offset=".72" stop-color="%23101012"/><stop offset="1" stop-color="%23232324"/>%0A  </linearGradient>%0A  <linearGradient id="frame" x2=".5" y2="1">%0A    <stop stop-color="%23434343"/><stop offset=".27" stop-color="%2326282a"/><stop offset=".54" stop-color="%233c3b3a"/><stop offset="1" stop-color="%23252322"/>%0A  </linearGradient>%0A  <radialGradient id="slate" cx=".6" cy=".65" r=".65">%0A    <stop stop-color="%23313131"/><stop offset=".65" stop-color="%23212123"/><stop offset=".92" stop-color="%231b1a1b"/><stop offset="1" stop-color="%230b0b0d"/>%0A  </radialGradient>%0A  <linearGradient id="pool" x1="0" x2=".28" y2="1">%0A    <stop stop-color="%23020305"/><stop offset=".37" stop-color="%23060708"/><stop offset=".81" stop-color="%2312151a"/><stop offset="1" stop-color="%23050508"/>%0A  </linearGradient>%0A  <linearGradient id="shine" x2=".96" y2=".6">%0A    <stop stop-color="%23a5acb5" stop-opacity=".52"/><stop offset=".77" stop-color="%23858a8c" stop-opacity=".06"/>%0A  </linearGradient>%0A  <radialGradient id="glaze" cx=".3" cy=".26" r=".78">%0A    <stop stop-color="%23fffffa"/><stop offset=".44" stop-color="%23f3f0e6"/><stop offset=".76" stop-color="%23d7d6cf"/><stop offset=".89" stop-color="%23b5b4ac"/><stop offset="1" stop-color="%236c6c72"/>%0A  </radialGradient>%0A  <linearGradient id="brass">%0A    <stop stop-color="%23976731"/><stop offset=".35" stop-color="%23ecc889"/><stop offset=".77" stop-color="%239b702f"/><stop offset="1" stop-color="%23d4a567"/>%0A  </linearGradient>%0A  <g id="blossom">%0A    <path d="M0-1C-15-9-5-17 0-14C6-16 13-9 0-1M1-1C6-17 20-7 14-1C14 5 9 6 1-1M1 0Q21 4 10 13Q1 17 1 0M-1 0Q4 18-10 13Q-20 7-1 0M-2 0Q-18 10-16-4Q-15-15-2 0" fill="%23244c7b"/>%0A    <path d="m-5-4 9 8m-3-9-3 9M4-3l-9 6" stroke="%23e7e6d8"/>%0A    <circle r="2" fill="%23f5f3e6"/>%0A  </g>%0A</defs>%0A<!-- Porcelain water dropper -->%0A<g transform="translate(85 77)">%0A  <ellipse cx="7" cy="10" rx="40" ry="38" fill="%2303090c" opacity=".72" filter="url(%23shadow)"/>%0A  <path d="M-38 0Q-42-22-17-33C3-43 7-33 26-34L42-41Q46-44 47-38Q38-30 38-13C50 24 23 42-1 41Q-40 40-38 0Z" fill="url(%23glaze)"/>%0A  <path d="M27-25Q38-33 45-40" stroke="%23f7f5eb" stroke-width="4" stroke-linecap="round"/>%0A  <ellipse cx="45" cy="-40" rx="2.3" ry="1.4" transform="rotate(36 45 -40)" fill="%232a323e"/>%0A  <circle r="35" stroke="%23385475" stroke-width="1.5"/>%0A  <circle r="32.5" stroke="%2331547e" stroke-width=".6"/>%0A  <path d="M-17 26Q-12-6-28-13M-15 14Q4-2 20-5M4 0Q17-11 8-24M-12 15Q0 20 10 22" stroke="%232b4b6e" stroke-width="1.65"/>%0A  <path d="M-14 9Q-6 3-9-10Q-17-6-14 9M11-6Q27-10 23-20Q12-17 11-6M1 3Q16 11 21 3Q15-2 1 3" fill="%23355f8a"/>%0A  <use href="%23blossom" transform="translate(-18 -8) scale(.8)"/>%0A  <use href="%23blossom" transform="translate(9 -17) scale(.64)"/>%0A  <use href="%23blossom" transform="translate(11 19) scale(.53)"/>%0A  <circle r="4.5" fill="%23f9f9f2" stroke="%2331547e"/>%0A  <circle r="2.5" fill="%2323262b"/>%0A  <path d="M-28-15Q-23-27-12-29" stroke="%23fff" opacity=".77" stroke-width="3" stroke-linecap="round"/>%0A</g>%0A<!-- Decorated ink stick on a lacquer rest -->%0A<g transform="translate(23 146)">%0A  <rect x="5" y="5" width="137" height="53" rx="8" fill="%23030507" opacity=".85" filter="url(%23shadow)"/>%0A  <rect width="135" height="52" rx="6" fill="%23321d18" stroke="%23150f0b" stroke-width="2"/>%0A  <rect x="1" y="1" width="133" height="46" rx="5" fill="%236a3626" stroke="%23995c42"/>%0A  <rect x="6" y="5" width="123" height="37" rx="4" fill="%232e1915" stroke="%23381c17" stroke-width="2"/>%0A  <rect x="11" y="8" width="113" height="34" rx="1" fill="%23090a0a"/>%0A  <path d="M11 8H123L119 36H11Z" fill="url(%23frame)" stroke="%23757169" stroke-width=".8"/>%0A  <path d="M14 10H119L117 34H14Z" fill="%2319191a"/>%0A  <path d="M20 13H108M20 31H108" stroke="url(%23brass)" stroke-width=".72"/>%0A  <g stroke="url(%23brass)" stroke-width="1.25" stroke-linecap="round">%0A    <path d="M23 24Q40 30 43 21C48 8 65 30 72 21Q80 14 96 21M39 25Q59 21 58 27C57 31 49 29 52 26M73 20C69 12 57 16 62 19"/>%0A    <path d="M32 28Q34 17 41 18L37 25M78 19Q89 16 91 27L80 23M92 20Q103 15 109 23Q96 25 92 20Z"/>%0A  </g>%0A  <circle cx="28" cy="20" r="3.5" fill="%23ba7530"/>%0A</g>%0A<!-- Cut stone, sloping grinding surface and the well of wet ink -->%0A<g transform="translate(9 226)">%0A  <rect x="5" y="8" width="164" height="263" rx="11" fill="%2303080a" opacity=".87" filter="url(%23shadow)"/>%0A  <rect y="3" width="163" height="264" rx="8" fill="%23101012" stroke="%2306080a"/>%0A  <rect width="163" height="259" rx="6.5" fill="url(%23frame)" stroke="url(%23edge)" stroke-width="3"/>%0A  <path d="M1 251V9Q1 1 9 1H156" stroke="%23bbb6ac" opacity=".45" stroke-width="1.1"/>%0A  <rect x="11" y="12" width="141" height="235" rx="12" fill="url(%23slate)" stroke="%230c0d0f" stroke-width="2"/>%0A  <path d="M152 20V232Q152 248 138 248H24Q16 248 14 242" stroke="%23a7a399" opacity=".47" stroke-width="2"/>%0A  <path d="M15 238V124Q15 86 48 84H113Q147 86 147 121V237" stroke="%23080909" stroke-width="5"/>%0A  <path d="M20 235V125Q18 89 50 88H115Q142 89 143 118V236" stroke="%23b2aaa2" stroke-width="1.6" opacity=".2"/>%0A  <rect width="162" height="259" rx="7" fill="%237a716a" filter="url(%23stone)" opacity=".19"/>%0A  <ellipse cx="76" cy="171" rx="45" ry="59" fill="%23171619" opacity=".22"/>%0A  <path d="M30 190C28 131 49 114 89 118C145 121 149 213 87 222M40 160C58 116 109 131 119 148" stroke="%237a7470" stroke-width="1.45" opacity=".1"/>%0A  <path d="M13 25Q13 14 28 14H135Q151 14 150 30V109Q147 83 118 82H55Q17 82 13 112Z" fill="url(%23pool)"/>%0A  <path d="M16 66L61 16H118L60 80Q35 80 16 96Z" fill="url(%23shine)" opacity=".37"/>%0A  <path d="M18 28Q17 17 28 17H113M145 34V62" stroke="%23b6c3c7" stroke-width="1.4" stroke-linecap="round" opacity=".41"/>%0A  <path d="M15 107Q18 81 54 81H118Q145 82 148 101" stroke="url(%23shine)" stroke-width="2"/>%0A  <path d="M21 97Q33 81 55 84H101" stroke="%238c8c92" opacity=".41" stroke-width="1.2"/>%0A  <g fill="%23050508" stroke="%23777e88" stroke-width=".65">%0A    <circle cx="26" cy="32" r="2"/><circle cx="31" cy="27" r="1.5"/><circle cx="24" cy="25" r="1"/><circle cx="139" cy="74" r="1.7"/>%0A  </g>%0A</g>%0A</svg>%0A') center / contain no-repeat;
}
.sample {
  grid-area: sample;
}
.writing {
  grid-area: writing;
}
.tools {
  grid-area: tools;
}
.actions {
  grid-area: actions;
}
.actions,
.tools {
  container: controls / inline-size;
}
.paper {
  position: relative;
  isolation: isolate;
  container-type: inline-size;
  width: 100%;
  aspect-ratio: 243 / 334;
  align-self: center;
}
.sheet,
.sample::before,
.sample::after {
  position: absolute;
  inset: 0;
  background:
    var(--paper),
    radial-gradient(
      ellipse at 22% 10%,
      #fffdf6ba,
      transparent 76%),
    linear-gradient(
      125deg,
      #f2eddf,
      #faf8f0 41%,
      #f8f6eb 79%,
      #f3eedf);
  box-shadow:
    inset 0 0 10px #b4925813,
    .4px .6px 1px #100e0c40,
    1px 3px 5px #13131344;
}
.sample::before,
.sample::after {
  content: "";
  z-index: -1;
  transform: rotate(-1.45deg) translate(-.38%, .65%);
  background: var(--paper), #eae6d9;
  box-shadow: 2px 3px 7px #07101469;
}
.sample::after {
  transform: rotate(.85deg) translate(.48%, .25%);
  background: var(--paper), #f5f0e4;
}
.writing::before {
  content: "";
  position: absolute;
  inset: -3.35% -4.6%;
  background:
    var(--felt),
    linear-gradient(
      130deg,
      #21232a,
      #121418 77%,
      #191b20);
  border-radius: 2px;
  box-shadow: inset 0 0 2px #8379696b, 1px 3px 6px #0410146b;
}
.writing .sheet::before,
.writing .sheet::after {
  content: "";
  position: absolute;
  pointer-events: none;
  opacity: .54;
}
.writing .sheet::before {
  top: 50%;
  width: 100%;
  height: 2px;
  background: linear-gradient(#97835b68 50%, #fff);
}
.writing .sheet::after {
  left: 50%;
  height: 100%;
  width: 2px;
  background:
    linear-gradient(
      90deg,
      #97835b68 50%,
      #fff);
}
canvas {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  mix-blend-mode: multiply;
}
.ink {
  pointer-events: auto;
  touch-action: none;
  cursor: crosshair;
}
.ghost {
  opacity: .146;
}
.done .ink {
  pointer-events: none;
}
.writing.done .sheet::before,
.writing.done .sheet::after {
  opacity: 0;
}
.label {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 3.3cqw;
  left: 50%;
  transform: translateX(-50%);
  top: 6.3%;
  color: #695e4f;
  font-size: max(11px, 4.45cqw);
  letter-spacing: .23em;
  white-space: nowrap;
}
.label::before,
.label::after {
  content: "";
  width: 8cqw;
  height: 1px;
  background: #b09a6aa6;
}
.label::before {
  margin-right: .23em;
}
.seal {
  position: absolute;
  bottom: 6%;
  left: 10.5%;
  width: 9%;
  aspect-ratio: 1;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">%0A  <defs>%0A    <filter id="f">%0A      <feTurbulence type="fractalNoise" baseFrequency=".23" numOctaves="3" result="n" seed="3"/>%0A      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" xChannelSelector="R" yChannelSelector="G"/>%0A    </filter>%0A  </defs>%0A  <g filter="url(%23f)" fill="none" stroke="%23c7432b" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">%0A    <path d="M4 5 60 4 59 59 5 60Z"/>%0A    <path d="M15 13H49V25H15M11 19H53M32 10V36M15 31H49M11 37H53M15 42H49V54H15ZM16 48H48" stroke-width="3.45"/>%0A  </g>%0A</svg>%0A') center / contain no-repeat;
  transform: rotate(-4deg);
  mix-blend-mode: multiply;
}
.weight {
  position: absolute;
  top: 4.4%;
  width: 34%;
  height: 3.4%;
  left: -7.15%;
  z-index: 2;
  transform: rotate(-37deg);
  border-radius: 2px;
  pointer-events: none;
  background:
    linear-gradient(
      #15171a,
      #646568 9%,
      #44484b 17%,
      #33363a 25%,
      #27292a 60%,
      #17181c 73%,
      #101113 80%,
      #1c1d1e 94%,
      #000);
  box-shadow:
    0 1px 1px #0009,
    0 .55cqw .7cqw #30210975,
    .25cqw 1cqw 1.36cqw #20160860;
}
.weight + .weight {
  left: auto;
  right: -7.15%;
  transform: rotate(37deg);
}
.weight::before,
.weight::after {
  position: absolute;
  content: "";
  top: 0;
  width: 5%;
  height: 100%;
  background:
    linear-gradient(
      90deg,
      #42311a66,
      transparent 16% 82%,
      #28130077),
    linear-gradient(
      #785930,
      #ffe5a7 11%,
      #c69f5b 24%,
      #a17a44 60%,
      #50371e 77%,
      #75542c 96%,
      #2a1f17);
  box-shadow: inset 0 0 1px #211507, 1px 0 1px #16110c;
  border-radius: 1px;
}
.weight::before {
  left: -.25%;
}
.weight::after {
  right: -.25%;
}
.weight i {
  position: absolute;
  inset: 0 7%;
  border-inline: 1px solid #c498598c;
  background:
    linear-gradient(
      90deg,
      transparent,
      #fff1cf16,
      transparent);
}
.prompt,
.count {
  position: absolute;
  z-index: 1;
  pointer-events: none;
  color: #837964;
  letter-spacing: .13em;
}
.prompt {
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-shadow: 0 0 .3em #faf8f0;
  font-size: max(12px, 4.5cqw);
  line-height: 1.9;
  padding: 0 .75em;
  background: var(--paper), #faf8f0;
  border-radius: 48%;
  white-space: nowrap;
}
.count {
  bottom: 4%;
  right: 6%;
  font-size: max(11px, 3.85cqw);
  font-variant-numeric: tabular-nums;
}
.practice,
.result,
.writing-tools,
.finished-tools {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.practice,
.result {
  justify-content: center;
  gap: clamp(20px, 3.2cqw, 52px);
}
.trace i {
  width: 2.15em;
  height: 1.25em;
  border-radius: 2em;
  background: #0c1c2599;
  border: 1px solid #b5baa997;
  padding: .135em;
  display: flex;
  align-items: center;
}
.trace i::before {
  content: "";
  width: .82em;
  height: .82em;
  background: var(--milk);
  border-radius: 50%;
}
.trace[aria-checked=true] i {
  background: var(--red);
  border-color: #dfa86e;
  justify-content: flex-end;
}
.play[aria-pressed=true] {
  color: var(--gold);
}
.main {
  font-size: 1.06em;
  min-height: clamp(48px, 6.4cqh, 58px);
  padding: .5em 1.35em;
  background:
    linear-gradient(
      165deg,
      #cb482d,
      #b43621);
  box-shadow:
    0 2px 4px #0e1c2566,
    inset 0 0 0 1px #f698616e,
    inset 0 0 0 4px var(--red),
    inset 0 0 0 5px #eaca912f;
  border-radius: 5px;
  color: white;
  letter-spacing: .095em;
  font-weight: 600;
  gap: .65em;
}
.main svg {
  color: currentColor;
  width: 1.18em;
  height: 1.18em;
}
.main:disabled {
  opacity: .85;
  filter: saturate(.84);
}
.save {
  min-width: 42px;
}
.grade {
  display: flex;
  align-items: baseline;
  gap: 4px;
  white-space: nowrap;
}
.grade b {
  font: 500 2.5em/1 Georgia, serif;
  color: var(--gold);
  margin-left: .18em;
}
.grade small {
  font-size: 1.22em;
  color: var(--gold);
}
.hint {
  letter-spacing: .05em;
}
dialog {
  width: min(400px, 92vw);
  padding: clamp(20px, 5vw, 38px);
  color: #242c2d;
  border: 0;
  background: var(--paper), #faf6ea;
  box-shadow: 0 10px 40px #1118;
  font-size: 16px;
  line-height: 1.8;
  border-radius: 3px;
}
h2 {
  text-align: center;
  letter-spacing: .18em;
  margin: 0 auto 20px;
}
dialog button {
  margin: 26px auto 0;
  display: flex;
}
dialog::backdrop {
  background: #09161bbb;
}
@media (hover: hover) {
  button:enabled:hover {
    color: var(--gold);
  }
  nav button[aria-pressed=false]:hover {
    background: #fbdeab19;
    border-color: var(--gold);
  }
  .main:enabled:hover {
    color: #fff;
    filter: brightness(1.1);
  }
}
@container board (max-width: 955px) {
  .space {
    --sheet: min(35.6cqw, calc((100cqh - 195px) * .72754));
    --width: calc(2.33 * var(--sheet) + 2 * var(--gap));
    --ui: 14px;
  }
  .desk {
    grid-template-columns: var(--sheet) var(--sheet) calc(var(--sheet) * .33);
  }
  .utensils {
    grid-template-columns: 100%;
  }
  .suzuri {
    display: none;
  }
  .main {
    padding-inline: 1em;
  }
  .result {
    gap: .7em;
  }
}
@container board (max-height: 730px) {
  .space {
    --sheet: min(32cqw, calc((100cqh - 165px) * .72754));
    --ui: 14px ;
  }
  .stage {
    margin: 12px 0;
  }
  header {
    margin-bottom: 24px;
  }
  .desk {
    row-gap: 24px;
  }
  nav button {
    --d: 45px ;
  }
  .name {
    width: 140px;
  }
}
@container board (max-width: 765px) or (max-height: 600px) {
  .space {
    --sheet: min(43cqw, calc((100cqh - 160px) * .72754));
    --width: calc(2 * var(--sheet) + var(--gap));
    --ui: 13px;
  }
  .desk {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas: "sample writing" "tools actions";
  }
  .utensils {
    display: none;
  }
  .main {
    padding: .5em .88em;
  }
  .main svg {
    display: none;
  }
  .result {
    flex-direction: column;
    gap: 3px;
  }
  .grade b {
    font-size: 2em;
  }
  .practice {
    gap: 1em;
  }
  nav::before,
  nav::after {
    display: none;
  }
}
@container controls (max-width: 390px) {
  .writing-tools,
  .finished-tools {
    font-size: clamp(12px, 4.18cqw, 16px);
    gap: 4px;
  }
  .writing-tools .main,
  .finished-tools .main {
    padding-inline: 1em;
  }
}
@container controls (max-width: 338px) {
  .writing-tools .main svg,
  .finished-tools .main svg {
    display: none;
  }
  .writing-tools,
  .finished-tools {
    font-size: clamp(12px, 4.52cqw, 14px);
  }
  .practice {
    font-size: 14px;
  }
  .result {
    flex-direction: column;
    gap: 1px;
  }
  .grade b {
    font-size: 1.8em;
  }
}
@container controls (max-width: 268px) {
  .writing-tools,
  .finished-tools {
    font-size: 12px;
  }
  .writing-tools button svg,
  .finished-tools .retry svg {
    display: none;
  }
  .writing-tools .main,
  .finished-tools .main {
    padding-inline: .83em;
  }
  .practice {
    font-size: 13px;
  }
}
@container board (max-width: 559px) or ((max-width: 970px) and (max-aspect-ratio: 4/5)) {
  .space {
    --width: min(86cqw, max(230px, calc((100cqh - 175px) * .538)));
    --ui: clamp(13px, 3.95cqw, 17px);
  }
  .stage {
    margin: 10px 0;
  }
  .desk {
    grid-template-areas: "sample tools implements" "writing writing writing" "actions actions actions";
    grid-template-columns: 30% 1fr 22%;
    row-gap: clamp(17px, 2.65cqh, 32px);
    column-gap: 2%;
  }
  .utensils {
    display: grid;
    grid-template-columns: 44% 56%;
  }
  .suzuri {
    display: block;
  }
  .name {
    width: min(100%, 30cqw);
  }
  .help span {
    display: none;
  }
  .help {
    min-width: 33px;
    margin-right: -4px;
  }
  .help svg {
    width: 23px;
    height: 23px;
  }
  nav {
    gap: clamp(6px, 2.3cqw, 12px);
  }
  nav button {
    --d: clamp(38px, 10.6cqw, 54px);
    min-height: 38px;
  }
  nav::before,
  nav::after {
    display: none;
  }
  header {
    grid-template-columns: 1fr auto .4fr;
    margin-bottom: clamp(12px, 1.95cqh, 23px);
    gap: 3%;
  }
  .practice,
  .result {
    flex-direction: column;
    justify-content: center;
    width: fit-content;
    align-items: flex-start;
    margin: auto;
    gap: .3em;
  }
  .practice {
    font-size: clamp(12px, 10cqw, 16px);
  }
  .sample .label {
    font-size: clamp(9px, 8.5cqw, 15px);
    top: 3%;
  }
  .sample .seal {
    width: 12%;
    bottom: 4%;
  }
  .grade {
    gap: 2px;
    font-size: .9em;
  }
  .grade b {
    font-size: 2.25em;
  }
  .hint {
    text-align: center;
    font-size: .85em;
  }
  .main {
    min-height: 46px;
  }
  .writing-tools button,
  .finished-tools button {
    gap: .35em;
  }
  .space::before {
    opacity: .2;
    background-size: auto 105cqw;
  }
  .actions {
    margin: 0 -3%;
  }
}
@container board (max-height: 705px) and (max-width: 559px) {
  .space {
    --ui: 13px;
    --width: min(86cqw, max(230px, calc((100cqh - 145px) * .552))) ;
  }
  .stage {
    margin: 6px 0;
  }
  .desk {
    row-gap: 16px;
    grid-template-columns: 30% 1fr 13%;
  }
  .utensils {
    grid-template-columns: 100%;
  }
  .suzuri {
    display: none;
  }
  .main {
    min-height: 42px;
  }
  header {
    margin-bottom: 9px;
  }
  .practice {
    gap: 0;
  }
  nav button {
    --d: 37px;
    min-height: 37px;
  }
  .help {
    min-width: 30px;
    min-height: 38px;
  }
}
@container board (max-height: 513px) and (min-width: 560px) {
  .space {
    --ui: clamp(12px,1.8cqw,15px);
    --sheet: min(28.2cqw, 64cqh);
    --gap: min(3.2cqw, 6.6cqh);
    --aside: min(15.4cqw, 33cqh);
    --width: calc(2 * var(--sheet) + 3 * var(--gap) + 2 * var(--aside));
  }
  .stage {
    margin: 0;
    display: grid;
    grid-template-columns: var(--aside) var(--sheet) var(--sheet) var(--aside);
    grid-template-rows: auto auto;
    column-gap: var(--gap);
    grid-template-areas: "head sample writing tools" "head sample writing actions";
  }
  .desk {
    display: contents;
  }
  header {
    display: flex;
    flex-direction: column;
    grid-area: head;
    justify-content: space-between;
    margin: 0;
  }
  .name {
    width: 100%;
    max-width: 147px;
  }
  nav {
    flex-direction: column;
    gap: 2.2cqh;
  }
  nav button {
    --d: clamp(38px, 12cqh, 51px);
    min-height: 38px;
  }
  .tools,
  .actions {
    container-type: normal;
    align-self: center;
  }
  .practice,
  .result,
  .writing-tools,
  .finished-tools {
    flex-direction: column;
    gap: 1.2cqh;
    height: auto;
    justify-content: center;
    font-size: var(--ui);
  }
  .grade {
    flex-wrap: wrap;
    justify-content: center;
    gap: 2px;
  }
  .grade b {
    font-size: 1.8em;
  }
  .hint {
    text-align: center;
  }
  .practice svg,
  .trace i,
  .actions svg {
    display: none;
  }
  .trace[aria-checked=true] {
    background: #ba442d;
    border-radius: 3px;
  }
  .save svg {
    display: block;
  }
  button {
    min-height: min(10.5cqh, 47px);
    letter-spacing: 0;
  }
  .main {
    padding: .4em .55em;
    width: 100%;
  }
  .practice,
  .writing-tools,
  .finished-tools {
    align-items: stretch;
  }
  .trace,
  .play {
    box-shadow: inset 0 0 0 1px #f0d39c73;
    border-radius: 3px;
  }
}
@media (prefers-reduced-motion: reduce) {
  button {
    transition: none;
  }
}
`;

// src/shodo.js
var sheetWidth = 1215;
var sheetHeight = 1670;
var scale = sheetWidth / 1e3;
var margin = (sheetHeight - sheetWidth) / 2;
function surface(canvas) {
  canvas.width = sheetWidth;
  canvas.height = sheetHeight;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, margin);
  return ctx;
}
function wipe(ctx) {
  ctx.save();
  ctx.resetTransform();
  ctx.clearRect(0, 0, sheetWidth, sheetHeight);
  ctx.restore();
}
var limit = (n) => Math.max(0, Math.min(1, n));
function paintStroke(ctx, stroke2, seed, live = false) {
  const path = prepare(stroke2, { seed, live });
  if (path.length) {
    paint(ctx, path, { live });
  } else {
    const { x, y } = stroke2[0];
    ctx.beginPath();
    ctx.ellipse(x * 1e3, y * 1e3, 18, 13, 0.65, 0, Math.PI * 2);
    ctx.fillStyle = "#181818";
    ctx.fill();
  }
}
function mount(container, { character = "木", onResult } = {}) {
  function lookup(name) {
    const m = models.find((item) => item.name === name);
    if (!m) throw new RangeError("Unknown shodo character: " + name);
    return m;
  }
  let model = lookup(character);
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "open" });
  const $ = (selector) => root.querySelector(selector);
  root.innerHTML = "<style>" + style_default + "</style>" + markup;
  $(".name").src = title_default;
  const space = $(".space");
  const { felt, paper } = texture();
  space.style.setProperty("--felt", felt);
  space.style.setProperty("--paper", paper);
  container.append(host);
  const tabs2 = [...root.querySelectorAll("[data-index]")];
  const pad = $(".ink");
  const ink = surface(pad);
  const sample2 = surface($(".model"));
  const ghost = surface($(".ghost"));
  const overlay = surface($(".active"));
  const dialog = $("dialog");
  const strokes = [];
  let reference, result = null, active = null, tracing = false;
  let demoFrame, inkFrame, ringFrame;
  function update() {
    const done = Boolean(result);
    const blank = !strokes.length;
    $(".practice").hidden = $(".writing-tools").hidden = done;
    $(".result").hidden = $(".finished-tools").hidden = !done;
    $(".ghost").hidden = !tracing || done;
    $(".prompt").hidden = tracing || !blank || Boolean(active);
    $(".count").hidden = done;
    $(".count").textContent = strokes.length + " / " + model.paths.length + "画";
    $(".writing").classList.toggle("done", done);
    $(".undo").disabled = $(".clear").disabled = $(".finish").disabled = blank || Boolean(active);
    $(".trace").setAttribute("aria-checked", String(tracing));
    $(".play").setAttribute("aria-pressed", String(Boolean(demoFrame)));
    $(".play span").textContent = demoFrame ? "再生を止める" : "筆順を見る";
    for (const [i, tab] of tabs2.entries()) tab.setAttribute("aria-pressed", String(model === models[i]));
    $(".model").setAttribute("aria-label", "お手本 " + model.name + "（" + model.reading + "）");
    if (result) {
      $(".grade b").textContent = result.percent;
      $(".hint").textContent = result.hint;
    }
  }
  function stopDemo() {
    cancelAnimationFrame(demoFrame);
    demoFrame = null;
    wipe(sample2);
    sample2.save();
    sample2.resetTransform();
    sample2.drawImage(ghost.canvas, 0, 0);
    sample2.restore();
  }
  function showDemo() {
    if (demoFrame) {
      stopDemo();
      update();
      return;
    }
    const start = performance.now();
    const period = 940;
    let completed = 0;
    wipe(sample2);
    function frame(time) {
      const position = Math.max(0, time - start) / period;
      const i = Math.floor(position);
      if (i >= reference.length) {
        stopDemo();
        update();
        return;
      }
      const progress = limit((position - i) / 0.82);
      const current = reference[i];
      wipe(sample2);
      for (let k = 0; k < i; k++) paint(sample2, reference[k]);
      paint(sample2, current, { progress });
      const p = current[Math.floor(progress * (current.length - 1))];
      sample2.beginPath();
      sample2.arc(p.x, p.y, 18, 0, 2 * Math.PI);
      sample2.fillStyle = "#d04929";
      sample2.fill();
      sample2.strokeStyle = "#fff4de";
      sample2.lineWidth = 4;
      sample2.stroke();
      if (i >= completed) {
        completed = i + 1;
        $(".play span").textContent = completed + "画目・停止";
      }
      demoFrame = requestAnimationFrame(frame);
    }
    demoFrame = requestAnimationFrame(frame);
    update();
  }
  function animateRing() {
    const ring = circle();
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 670;
    const start = performance.now();
    function draw(time) {
      const t = duration ? limit((time - start) / duration) : 1;
      wipe(overlay);
      paint(overlay, ring, { progress: 1 - (1 - t) ** 1.54, mark: true });
      if (t < 1) ringFrame = requestAnimationFrame(draw);
    }
    draw(start);
  }
  function finish() {
    if (active || result || !strokes.length) return;
    stopDemo();
    const assessment = score(model.paths, strokes);
    result = {
      ...assessment,
      character: model.name,
      strokeCount: strokes.length,
      passed: assessment.percent >= 60,
      traced: strokes.some((stroke2) => stroke2[0].guided)
    };
    update();
    if (result.passed) animateRing();
    const detail = result;
    container.dispatchEvent(new CustomEvent("shodo:result", { bubbles: true, composed: true, detail }));
    onResult?.(detail);
  }
  function point(e, box) {
    return {
      x: limit((e.clientX - box.left) / box.width),
      y: 0.5 + (limit((e.clientY - box.top) / box.height) - 0.5) * sheetHeight / sheetWidth,
      time: e.timeStamp,
      pressure: e.pointerType === "pen" && e.pressure > 0 ? e.pressure : void 0
    };
  }
  function preview() {
    inkFrame = null;
    wipe(overlay);
    if (active) paintStroke(overlay, active.points, strokes.length + 1, true);
  }
  function startStroke(e) {
    if (active || result || e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    pad.setPointerCapture(e.pointerId);
    const box = pad.getBoundingClientRect();
    active = { id: e.pointerId, points: [{ ...point(e, box), guided: tracing }] };
    update();
    preview();
  }
  function addPoints(e) {
    if (e.pointerId !== active?.id) return;
    const box = pad.getBoundingClientRect();
    const events = e.getCoalescedEvents?.() || [];
    const path = active.points;
    for (const event of events.length ? events : [e]) {
      const next2 = point(event, box);
      const prev = path.at(-1);
      if (Math.hypot(next2.x - prev.x, next2.y - prev.y) < 2e-3) continue;
      path.push(next2);
    }
    if (!inkFrame) inkFrame = requestAnimationFrame(preview);
  }
  function release() {
    if (!active) return;
    const { id } = active;
    active = null;
    if (pad.hasPointerCapture(id)) pad.releasePointerCapture(id);
    cancelAnimationFrame(inkFrame);
    inkFrame = null;
    wipe(overlay);
  }
  function endStroke(e) {
    if (active?.id !== e.pointerId) return;
    if (e.type === "pointerup") {
      addPoints(e);
      strokes.push(active.points);
      paintStroke(ink, active.points, strokes.length);
    }
    release();
    update();
  }
  function reset() {
    release();
    cancelAnimationFrame(ringFrame);
    stopDemo();
    strokes.length = 0;
    result = null;
    wipe(ink);
    wipe(overlay);
    update();
  }
  function select(name) {
    model = lookup(name);
    wipe(ghost);
    reference = model.paths.map((s, i) => prepare(s, { seed: i + 1 }));
    for (const path of reference) paint(ghost, path);
    reset();
  }
  function saveArt() {
    const sheet = document.createElement("canvas");
    sheet.width = sheetWidth;
    sheet.height = sheetHeight;
    const ctx = sheet.getContext("2d");
    ctx.fillStyle = "#faf7eb";
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    ctx.drawImage(pad, 0, 0);
    const link = document.createElement("a");
    link.download = "書の間-" + model.name + ".png";
    link.href = sheet.toDataURL();
    link.click();
  }
  root.addEventListener("click", (e) => {
    if (active) e.stopPropagation();
  }, true);
  pad.addEventListener("pointerdown", startStroke);
  pad.addEventListener("pointermove", addPoints);
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    pad.addEventListener(type, endStroke);
  }
  pad.addEventListener("contextmenu", (e) => e.preventDefault());
  $(".help").onclick = () => {
    stopDemo();
    update();
    dialog.showModal();
  };
  $(".play").onclick = showDemo;
  $(".trace").onclick = () => {
    tracing = !tracing;
    update();
  };
  $(".undo").onclick = () => {
    strokes.pop();
    wipe(ink);
    strokes.forEach((s, i) => paintStroke(ink, s, i + 1));
    update();
  };
  $(".clear").onclick = $(".retry").onclick = reset;
  $(".finish").onclick = finish;
  $(".save").onclick = saveArt;
  $(".next").onclick = () => select(models[(models.indexOf(model) + 1) % models.length].name);
  tabs2.forEach((btn, i) => {
    btn.onclick = () => {
      if (models[i] !== model) select(models[i].name);
    };
  });
  select(character);
  return {
    reset,
    select,
    destroy() {
      release();
      cancelAnimationFrame(demoFrame);
      cancelAnimationFrame(ringFrame);
      dialog.close();
      host.remove();
    }
  };
}
export {
  models,
  mount,
  score
};

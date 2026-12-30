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
        <div class="square">
          <canvas class="model" aria-label="お手本"></canvas>
        </div>
        ${weight}<span class="label">お手本</span>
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
        <div class="square">
          <canvas class="ghost" aria-hidden="true" hidden></canvas>
          <canvas class="ink" aria-label="半紙"></canvas>
          <canvas class="active" aria-hidden="true"></canvas>
          <span class="prompt">ここに書く</span>
          <span class="count"></span>
        </div>
        ${weight}<span class="label">半紙</span>
      </div>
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
  --gap: clamp(16px, 2.4cqw, 36px);
  --width: min(80cqw, 1136px, max(560px, calc((100cqh - 218px) * 1.83 + var(--gap))));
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
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-areas: "sample writing" "tools actions";
  gap: clamp(15px, 2.55cqh, 30px) var(--gap);
  position: relative;
}
.desk::after {
  content: "";
  position: absolute;
  top: -2%;
  width: 13%;
  height: 94%;
  max-width: calc(50cqw - 50% - 6px);
  left: calc(100% + 4px);
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="550" viewBox="0 0 128 550" fill="none">%0A  <defs>%0A    <filter id="fdSoft" x="-55%" y="-35%" width="210%" height="170%" color-interpolation-filters="sRGB">%0A      <feGaussianBlur stdDeviation="4.1"/>%0A    </filter>%0A    <filter id="fdNear" x="-50%" y="-18%" width="200%" height="136%" color-interpolation-filters="sRGB">%0A      <feGaussianBlur stdDeviation="1.45"/>%0A    </filter>%0A    <linearGradient id="fdWood">%0A      <stop offset="0%" stop-color="%2372411e"/>%0A      <stop offset="4%" stop-color="%23a26730"/>%0A      <stop offset="14%" stop-color="%23dd9d51"/>%0A      <stop offset="29%" stop-color="%23f5c57c"/>%0A      <stop offset="38%" stop-color="%23edb865"/>%0A      <stop offset="52%" stop-color="%23dda24e"/>%0A      <stop offset="71%" stop-color="%23c48238"/>%0A      <stop offset="89%" stop-color="%238e4d1f"/>%0A      <stop offset="96%" stop-color="%23643415"/>%0A      <stop offset="100%" stop-color="%23965021"/>%0A    </linearGradient>%0A    <linearGradient id="fdAge" x2="0" y2="1">%0A      <stop offset="0%" stop-color="%233d1001" stop-opacity=".77"/>%0A      <stop offset="2%" stop-color="%237a2b02" stop-opacity=".24"/>%0A      <stop offset="17%" stop-color="%23ca680f" stop-opacity=".04"/>%0A      <stop offset="29%" stop-color="%23853c05" stop-opacity=".03"/>%0A      <stop offset="46%" stop-color="%23fffbb8" stop-opacity=".14"/>%0A      <stop offset="63%" stop-color="%23fffbb8" stop-opacity=".02"/>%0A      <stop offset="83%" stop-color="%23aa4600" stop-opacity=".10"/>%0A      <stop offset="96%" stop-color="%239c4200" stop-opacity=".24"/>%0A      <stop offset="100%" stop-color="%232b1003" stop-opacity=".75"/>%0A    </linearGradient>%0A    <linearGradient id="fdJoint" x2=".06" y2="1">%0A      <stop offset="0%" stop-color="%239c470b" stop-opacity="0"/>%0A      <stop offset="34%" stop-color="%23743005" stop-opacity=".2"/>%0A      <stop offset="55%" stop-color="%23491e05" stop-opacity=".75"/>%0A      <stop offset="63%" stop-color="%23ffca6d" stop-opacity=".36"/>%0A      <stop offset="78%" stop-color="%23914005" stop-opacity=".26"/>%0A      <stop offset="100%" stop-color="%23bc5203" stop-opacity="0"/>%0A    </linearGradient>%0A    <linearGradient id="fdUrushi">%0A      <stop offset="0%" stop-color="%230c0909"/>%0A      <stop offset="8%" stop-color="%23242021"/>%0A      <stop offset="19%" stop-color="%23413734"/>%0A      <stop offset="26%" stop-color="%23625650"/>%0A      <stop offset="33%" stop-color="%23373030"/>%0A      <stop offset="48%" stop-color="%23201917"/>%0A      <stop offset="80%" stop-color="%23090709"/>%0A      <stop offset="94%" stop-color="%23171316"/>%0A      <stop offset="100%" stop-color="%23393434"/>%0A    </linearGradient>%0A    <linearGradient id="fdBrass">%0A      <stop offset="0%" stop-color="%238c5017"/>%0A      <stop offset="11%" stop-color="%23dbaa53"/>%0A      <stop offset="25%" stop-color="%23fff6bd"/>%0A      <stop offset="45%" stop-color="%23ecc373"/>%0A      <stop offset="80%" stop-color="%23a36a28"/>%0A      <stop offset="92%" stop-color="%23714010"/>%0A      <stop offset="100%" stop-color="%23c69747"/>%0A    </linearGradient>%0A    <linearGradient id="fdSumi" gradientUnits="userSpaceOnUse" x1="-14" x2="14">%0A      <stop offset="0%" stop-color="%230c0d0f"/>%0A      <stop offset="12%" stop-color="%23222325"/>%0A      <stop offset="24%" stop-color="%233d3b39"/>%0A      <stop offset="32%" stop-color="%232f2f30"/>%0A      <stop offset="52%" stop-color="%23121316"/>%0A      <stop offset="79%" stop-color="%2306080b"/>%0A      <stop offset="98%" stop-color="%23181a1c"/>%0A    </linearGradient>%0A    <linearGradient id="fdHair" x2=".03" y2="1">%0A      <stop offset="0%" stop-color="%235f513d"/>%0A      <stop offset="6%" stop-color="%23dfceac"/>%0A      <stop offset="19%" stop-color="%23b3946d"/>%0A      <stop offset="26%" stop-color="%23a3907a" stop-opacity=".46"/>%0A      <stop offset="40%" stop-color="%230e1013" stop-opacity=".2"/>%0A      <stop offset="56%" stop-color="%2306080c" stop-opacity=".12"/>%0A      <stop offset="100%" stop-color="%2300030a" stop-opacity=".97"/>%0A    </linearGradient>%0A    <linearGradient id="fdShell" x1=".48" y1="0" x2=".55" y2="1">%0A      <stop offset="0%" stop-color="%23fffef4"/>%0A      <stop offset="28%" stop-color="%23f9f4e6"/>%0A      <stop offset="56%" stop-color="%23e7e2d3"/>%0A      <stop offset="87%" stop-color="%23c1b9a5"/>%0A      <stop offset="100%" stop-color="%23867e6b"/>%0A    </linearGradient>%0A    <linearGradient id="fdHeel" x1=".51" y1="0" x2=".51" y2="1">%0A      <stop offset="0%" stop-color="%23d4ceba"/>%0A      <stop offset="47%" stop-color="%23aca997"/>%0A      <stop offset="78%" stop-color="%23817967"/>%0A      <stop offset="100%" stop-color="%23544c41"/>%0A    </linearGradient>%0A    <linearGradient id="fdShade">%0A      <stop offset="0%" stop-color="%2351534e" stop-opacity="0"/>%0A      <stop offset="18%" stop-color="%23706d5f" stop-opacity=".1"/>%0A      <stop offset="40%" stop-color="%23423e36" stop-opacity=".66"/>%0A      <stop offset="65%" stop-color="%23857964" stop-opacity="0"/>%0A      <stop offset="90%" stop-color="%23493e29" stop-opacity=".25"/>%0A      <stop offset="100%" stop-color="%232d2414" stop-opacity=".48"/>%0A    </linearGradient>%0A    <path id="fdStand" d="M8 382Q8 375 16 368Q18 365 20 357C22 348 26 343 30 344C36 344 37 353 40 356Q46 363 52 363Q59 364 65 355C71 347 73 336 80 336C87 335 89 352 93 355C97 358 99 352 102 355C105 358 104 363 108 368Q116 377 112 385C110 390 90 391 66 390L20 390Q8 390 8 382Z"/>%0A    <path id="fdBamboo" d="M-10.6 73C-10 132-10.8 156-10.4 201Q-9.8 285-11.5 390L11.4 390Q10.5 279 10.7 202Q10.6 151 10.5 73Z"/>%0A    <path id="fdBristle" d="M-11.7 429C-12.1 446-15.3 455-14 470C-12.9 483-7.6 495-9.2 507Q-10.5 520-19 531.4C-5.4 523 7.2 505.4 11.7 486C15.6 468 13.1 454 11.8 429Z"/>%0A    <path id="fdCord" d="M-1 51C-.2 39-13.9 31-9.5 17C-5.8 4 9 5.7 9.6 18C10.5 31 1.5 39 1 51"/>%0A    <g id="fdJointLine">%0A      <path fill="url(%23fdJoint)" d="M-10.5-8H10.4Q10.4-2 11 0Q10.3 5 10.5 11H-10.6Q-10 3-11-.4Z"/>%0A      <path d="M-10.6.1Q-8 1-7.3.4T-3 .6Q2 2 5.2.9T10.7.6" stroke="%234c2009" stroke-width=".65" opacity=".62"/>%0A      <path d="M-10.4 1Q-8 2-7 1.4T-3 1.6Q1 3 5 2" stroke="%23ffdf96" stroke-width=".8" opacity=".65"/>%0A      <path d="M-7.5 1Q-7-7-8-12Q-6.2-7-6.7-.4L-5 0ZM3 3Q5 6 4 18Q4 6 2 3Z" fill="%23572502" opacity=".4"/>%0A    </g>%0A    <g id="fdPine" fill="%232a4771">%0A      <path d="M-.8 0Q2-5-.3-9L0-15Q1-10 1.7-8L2-5L1 0ZM1-6L-5-10L-4-8ZM1-9L5-12L5-11Z"/>%0A      <path d="M-4-14Q-2-17 0-18Q1-18 4-14Q2-15 0-14ZM1-11Q4-14 6-14L9-11L6-12L5-11ZM-10-9L-6-12L-3-12L0-9L-5-10L-6-9ZM1-4L3-7L7-8L10-6L6-6L6-5Z"/>%0A    </g>%0A    <g id="fdSilhouette" transform="translate(90 0) rotate(6.3)" fill="%23000">%0A      <use href="%23fdCord" stroke="%23000" fill="none" stroke-width="3"/>%0A      <path d="M-10 50H10L12 431H-12Z"/>%0A      <use href="%23fdBristle"/>%0A    </g>%0A  </defs>%0A  <use href="%23fdStand" fill="%23000" transform="translate(4 8)" filter="url(%23fdSoft)" opacity=".6"/>%0A  <use href="%23fdSilhouette" transform="translate(8 8)" filter="url(%23fdSoft)" opacity=".63"/>%0A  <use href="%23fdStand" fill="url(%23fdHeel)" transform="translate(0 4)"/>%0A  <use href="%23fdStand" fill="url(%23fdShell)"/>%0A  <path d="M12 376Q19 370 23 357Q24 348 30 346C24 355 27 364 20 371ZM65 359C71 351 76 337 81 339Q79 339 77 346Q74 355 65 359Z" fill="white" opacity=".9"/>%0A  <path d="M83 338Q88 348 92 354L96 356Q92 361 88 357Q84 354 83 338" fill="%23b1a994" opacity=".7"/>%0A  <g fill="%23295382">%0A    <path d="M12 378L20 366L22 361L31 357L34 362L43 369L55 376L47 382H18Z" opacity=".43"/>%0A    <path d="M66 374L76 358L78 357L81 351L86 358L89 359L91 363L98 366L101 371L72 375Z" opacity=".37"/>%0A    <path d="M68 374L78 359L76 366L80 362L75 372L82 370L84 362L89 367L92 373Z" opacity=".4"/>%0A    <path d="M10 377L19 372L22 372L26 368L29 366L32 370L32 374L41 377L45 384Q21 383 9 381Z" opacity=".63"/>%0A    <path d="M15 380L22 375L28 374L32 379L41 382L16 381ZM71 381Q78 378 84 378L91 375L101 373L106 367L112 377L112 382L102 383Z"/>%0A    <path d="M67 376Q79 374 88 376ZM77 378Q70 377 66 378ZM71 383Q95 381 101 383Z"/>%0A    <path d="M76 349Q78 348 79 349Q80 347 83 347L79 350ZM71 355Q72 354 74 354L76 352L74 355Z"/>%0A  </g>%0A  <use href="%23fdPine" transform="translate(96 376) scale(.85)"/>%0A  <use href="%23fdPine" transform="translate(100 377) scale(.55)"/>%0A  <use href="%23fdPine" transform="translate(27 378) scale(.6)"/>%0A  <path d="M9 382Q12 386 32 385T68 386Q104 387 113 382" stroke="%23254671" stroke-width="1.25"/>%0A  <path d="M9 384Q12 388 32 387T68 388Q104 389 113 384" stroke="%2333527b" stroke-width=".6"/>%0A  <use href="%23fdStand" fill="url(%23fdShade)"/>%0A  <path d="M12 378Q18 377 26 361M76 345Q75 349 71 352M26 347Q29 344 31 346M95 357Q97 357 100 355" stroke="%23fff" opacity=".68" stroke-linecap="round"/>%0A  <use href="%23fdSilhouette" transform="translate(3 3)" filter="url(%23fdNear)" opacity=".57"/>%0A  <g transform="translate(90 0) rotate(6.3)" stroke-linecap="round">%0A    <!-- Twisted silk -->%0A    <use href="%23fdCord" stroke="%23481815" stroke-width="4.7"/>%0A    <use href="%23fdCord" stroke="%23ab3b21" stroke-width="3.3" x="-.4" y="-.25"/>%0A    <use href="%23fdCord" stroke="%23fbb478" stroke-dasharray=".3 1.65" stroke-width="1.92" opacity=".64" x="-.65" y="-.45"/>%0A    <use href="%23fdCord" stroke="%23fdb58d" stroke-width=".6" x="-1.25" y="-.85" opacity=".63"/>%0A    <path d="M-4.2 42H4.2V50H-4.2Z" fill="%23752414"/>%0A    <path d="M-4 43L4 42M-4 45L4 44M-4 47L4 46" stroke="%23d15a31" stroke-width="1.5"/>%0A    <path d="M-3 43L0 42.5M-3 45L1 44.5M-3 47L0 46.5" stroke="%23f8ad7d"/>%0A    <!-- Bamboo -->%0A    <use href="%23fdBamboo" fill="url(%23fdWood)"/>%0A    <use href="%23fdBamboo" fill="url(%23fdAge)"/>%0A    <path d="M-7 74Q-6 133-7 182T-8 387L-7 387Q-5 320-5.5 250T-5 74Z" fill="%23ffe9a2" opacity=".32"/>%0A    <path d="M-3 77Q-4 168-3 222T-4 384M5.5 78Q4 149 6 183T6 385M-8 90L-7.6 188M-9 179Q-8 236-9.5 334M1 157L.5 243L1 315M7 90L8 193L7 266L8.6 363" stroke="%23623005" opacity=".3" stroke-width=".58"/>%0A    <path d="M-6.5 80L-6 153M-6.3 171Q-6 213-6.8 286M-6.7 301L-7.6 378M-1 88Q-.5 111-1.2 160M2.8 242L2 325" stroke="%23fff9c5" opacity=".55" stroke-width=".6"/>%0A    <path d="M-8.4 77L-8.2 162M-7.3 195L-8 372M1.4 78Q2.5 168 1.4 204V378M4.5 86L3.9 227M-3 170L-3.6 355M8.6 228L9 368" stroke="%234a1c00" opacity=".4" stroke-width=".66" stroke-dasharray=".4 3 1 6 7 3 4 4 .2 2 1.5 5"/>%0A    <path d="M-5 85L-5 164M5 139L4.3 251M-4 206L-5 378M0 220L-1 348" stroke="%23fce2a5" opacity=".68" stroke-width=".55" stroke-dasharray=".6 12 9 4 2 5 13 2 .4 5 2.5 5"/>%0A    <use href="%23fdJointLine" transform="translate(0 143)"/>%0A    <use href="%23fdJointLine" transform="translate(0 305) scale(-1.02 1.12)"/>%0A    <path d="M-3 144Q-2 146-1.6 156Q.2 150-2 144M-8 300Q-8 305-8.6 304L-9 295Z" fill="%23712d02" opacity=".42"/>%0A    <!-- Lacquer cap -->%0A    <path d="M-10.9 74V55Q-10.8 47 0 47Q10.8 47 10.9 55V74Q.1 76-10.9 74Z" fill="url(%23fdUrushi)"/>%0A    <path d="M-10.9 70Q0 71 10.9 70L10.9 73Q0 74-10.9 73ZM-10.9 66Q0 67 10.9 66V67Q0 68-10.9 67Z" fill="url(%23fdBrass)"/>%0A    <path d="M-9.6 53Q-7 47-.4 48Q-5.5 49-6.4 52Z" fill="%23f4dbbb" opacity=".6"/>%0A    <path d="M-6 54V62M-4.5 54V64M-8 50L-6 49M9 57V65" stroke="%23ffefd9" stroke-width=".72" opacity=".48"/>%0A    <!-- Wet hairs -->%0A    <use href="%23fdBristle" fill="url(%23fdSumi)"/>%0A    <use href="%23fdBristle" fill="url(%23fdHair)"/>%0A    <path d="M-12 429Q-10 431-8 431Q-13 460-12 472L-15 462ZM12 429Q8 431 4 431Q9 447 10 466Q12 481 3 504Q17 484 13 460Z" fill="%230c0b0b" opacity=".33"/>%0A    <path d="M-12 434Q-14 455-13 470T-9 499M-7 434Q-10 464-6 488T-16 529M9 430Q18 469 8 495M11 432Q18 473 8 497M-9 431Q-15 467-11 480T-10 515M4 434C16 495-4 513-18 532M-3 435Q-9 471-6 488T-12 521" stroke="%23090a0b" stroke-width=".62" opacity=".79"/>%0A    <path d="M-10 434Q-16 464-12 479M-8 432Q-13 452-11 474M-5 433L-7 456M-4 431L-5 449M-2 430L-2 450M2 431L3 455M5 433L7 452M8 431L12 458M11 433L13 466" stroke="%23453223" stroke-width=".9" opacity=".68"/>%0A    <path d="M-9 431L-12 458M-6 431Q-9 453-8 463M-3 430L-4 453M1 431L2 446M6 431L9 451M9 431L12 454" stroke="%23f1deb3" stroke-width=".88" opacity=".69"/>%0A    <path d="M-6 447Q-8 470-5 485C-12 466-9 456-6 447ZM-9 463L-9 474L-8 478ZM-2 456Q-4 466-1 476M-12 457L-13 475" fill="%23e4e5dd" opacity=".32"/>%0A    <path d="M-10 454C-13 473-4 488-7 505M-8 473Q-6 482-5 498M-5 453Q-7 464-4 479M-6 462Q-6 468-5 473M-3 460L-3 466M-1 476Q3 500-8 516M12 479Q11 493 3 505" stroke="%23c8cdd4" opacity=".43" stroke-width=".66"/>%0A    <path d="M-8 465L-8 469M-10 462L-10 467M-7 471L-6.5 474M-4.5 458L-4.5 464" stroke="%23f7fafc" stroke-width=".78" opacity=".65"/>%0A    <path d="M-12 444Q-18 464-13 477M-12 481Q-4 512-19 533M-10 506Q-13 520-22 529M-6 519Q-15 531-20 532M-1 516Q-13 529-16 530M10 438Q18 460 13 476" stroke="%230a0b0c" stroke-width=".55"/>%0A    <!-- Horn collar and gold bands -->%0A    <path d="M-11.4 387Q0 385 11.4 387L12.3 430Q0 433-12.3 430Z" fill="url(%23fdUrushi)"/>%0A    <path d="M-11.7 388Q0 386.5 11.7 388L11.7 391Q0 390  -11.7 391ZM-11.7 393Q0 392 11.7 393V394Q0 393-11.7 394ZM-12 419Q0 421 12 419V420Q0 422-12 420ZM-12 422Q0 424 12 422V425Q0 427-12 425Z" fill="url(%23fdBrass)"/>%0A    <path d="M-11.7 397Q0 396 11.7 397M-12 417Q0 419 12 417M-12 427.5Q0 430 12 427.5" stroke="%23050709" opacity=".9"/>%0A    <path d="M-7 397V415M-5.4 398V413M-7 427V429M10 396V416" stroke="%23ffeccc" stroke-width=".72" opacity=".43"/>%0A    <path d="M-4 407Q0 401 4 407Q0 413-4 407ZM-2.7 407Q0 410 2.7 407Q0 404-2.7 407ZM-1.2 407Q0 405 1.2 407Q0 409-1.2 407ZM0 403L-1 402L0 401L1 402ZM0 411L-1 412L0 413L1 412Z" fill="url(%23fdBrass)" fill-rule="evenodd"/>%0A  </g>%0A</svg>%0A') center center / contain no-repeat;
  pointer-events: none;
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
  --base: #f7f3e6;
  position: relative;
  container-type: inline-size;
  aspect-ratio: 1 / 1.085;
  width: 100%;
  background:
    var(--paper),
    radial-gradient(
      ellipse at 22% 12%,
      #fffdf5b3,
      transparent 71%),
    linear-gradient(
      128deg,
      #efe7d2,
      var(--base) 13%,
      var(--base) 83%,
      #f3eedc);
  color: #746856;
  box-shadow:
    inset 0 0 12px #b4925815,
    0 1px 1px #12222a,
    1px 3px #ede7d4,
    1px 5px 6px #070f1673,
    3px 10px 22px #0b141b45;
}
.paper::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      ellipse at 50% -30%,
      #b7976333,
      transparent 47%);
}
.square {
  position: absolute;
  width: 100%;
  aspect-ratio: 1;
  bottom: .7%;
  left: 0;
}
.square::before,
.square::after {
  position: absolute;
  content: "";
  pointer-events: none;
  opacity: .68;
  color: #b8a889;
}
.square::before {
  left: 5%;
  top: 50%;
  width: 90%;
  border-top: 1px dashed;
}
.square::after {
  left: 50%;
  top: 5%;
  height: 90%;
  border-left: 1px dashed;
  z-index: 0;
}
.sample .square::before,
.sample .square::after {
  opacity: .42;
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
.done .square::after,
.done .square::before {
  opacity: 0;
}
.label {
  position: absolute;
  top: -1px;
  left: 5.5%;
  width: 7.8%;
  padding: 3.3% 0 3.8%;
  display: flex;
  align-items: center;
  writing-mode: vertical-rl;
  font-size: 3.8cqw;
  letter-spacing: .17em;
  background:
    linear-gradient(
      90deg,
      #223843,
      #334952 70%,
      #2b404a);
  color: #fff6e4;
  line-height: 1;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 1.2cqw), 0 100%);
  pointer-events: none;
  z-index: 2;
}
.writing .label {
  background:
    linear-gradient(
      90deg,
      #a93521,
      #c5492e 65%,
      #b84024);
}
.weight {
  position: absolute;
  top: 4%;
  left: 23.5%;
  width: 53%;
  height: 4.3%;
  border-radius: 3px;
  pointer-events: none;
  background:
    linear-gradient(
      #171b1e,
      #55595a 9%,
      #393e40 18%,
      #2a2f30 39%,
      #202224 65%,
      #101214 74%,
      #1e2022 94%,
      #000);
  box-shadow:
    0 1px 1px #0009,
    0 .6cqw .8cqw #3f301c72,
    .3cqw 1.15cqw 1.9cqw #3f301c40;
}
.weight::before,
.weight::after {
  position: absolute;
  content: "";
  top: 0;
  width: 5.5%;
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
  border-radius: 2px;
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
  color: #8a7d66;
  letter-spacing: .13em;
}
.prompt {
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--paper), #f9f6eb;
  font-size: 4.3cqw;
  line-height: 1.9;
  padding: 0 .85em;
  border-radius: 50%;
}
.count {
  bottom: 3.4%;
  right: 4.75%;
  font-size: max(12px, 3.25cqw);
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
    --width: min(94cqw, max(540px, calc((100cqh - 185px) * 1.82 + var(--gap)))) ;
  }
  .desk::after {
    display: none;
  }
  .main {
    padding-inline: 1em;
  }
  .result {
    gap: .7em;
  }
}
@container board (max-width: 765px) {
  .space {
    --ui: 13px ;
  }
  .main {
    padding: .5em .88em;
  }
  .main svg {
    display: none;
  }
  .result {
    flex-direction: column;
    gap: 4px;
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
@container board (max-height: 555px) and (min-width: 560px) {
  .space {
    --width: min(94cqw, max(406px, calc((100cqh - 134px) * 1.84 + var(--gap))));
    --ui: 13px ;
  }
  .stage {
    margin: 6px 0;
  }
  .desk {
    row-gap: 9px;
  }
  header {
    margin-bottom: 8px;
  }
  nav button {
    --d: 40px;
    min-height: 40px;
  }
  .main {
    padding: .5em .95em;
    min-height: 43px;
  }
  .main svg {
    display: none;
  }
  .name {
    width: 115px;
  }
  .practice {
    gap: 1em;
  }
  .result {
    gap: .55em;
  }
  .grade b {
    font-size: 1.75em;
  }
}
@container board (max-width: 559px) or ((max-width: 900px) and (max-aspect-ratio: 4/5)) {
  .space {
    --width: min(91cqw, max(268px, calc((100cqh - 199px) * .655)));
    --ui: clamp(13px, 3.95cqw, 17px) ;
  }
  .stage {
    margin: 13px 0;
  }
  .desk::after {
    display: none;
  }
  .desk {
    grid-template-areas: "sample tools" "writing writing" "actions actions";
    grid-template-columns: 39% 1fr;
    row-gap: clamp(14px, 2.5cqh, 24px);
  }
  .name {
    width: min(100%, 30cqw);
  }
  .help span {
    display: none;
  }
  .help {
    min-width: 36px;
    margin-right: -3px;
  }
  .help svg {
    width: 24px;
    height: 24px;
  }
  nav {
    gap: clamp(7px, 2.5cqw, 13px);
  }
  nav button {
    --d: clamp(40px, 11cqw, 54px);
    min-height: 40px;
  }
  header {
    grid-template-columns: 1fr auto .4fr;
    margin-bottom: clamp(14px, 2.3cqh, 24px);
  }
  .practice,
  .result {
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    width: fit-content;
    margin: auto;
    gap: .65em;
  }
  .sample .label {
    width: 12%;
    font-size: 6.7cqw;
  }
  .sample .weight {
    display: none;
  }
  .sample .square {
    width: 97%;
    left: 3%;
    bottom: 2%;
  }
  .grade b {
    font-size: 2.4em;
  }
  .hint {
    text-align: center;
    font-size: .95em;
  }
  .main {
    padding-inline: 1.15em;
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
}
@container board (max-width: 355px) {
  .space {
    --width: min(93cqw, max(265px, calc((100cqh - 170px) * .655)));
    --ui: 13px ;
  }
  .practice {
    gap: 2px;
  }
  .main {
    padding-inline: .95em;
  }
  .desk {
    row-gap: 12px;
  }
}
@container board (max-height: 645px) and (max-width: 559px) {
  .stage {
    margin: 7px 0;
  }
  .space {
    --ui: 13px;
    --width: min(92cqw, max(265px, calc((100cqh - 159px) * .655))) ;
  }
  .desk {
    row-gap: 11px;
  }
  header {
    margin-bottom: 10px;
  }
  .practice {
    gap: 1px;
  }
  nav button {
    --d: 40px ;
  }
}
@container board (max-height: 380px) and (min-width: 560px) {
  .space {
    --ui: 12px;
    --width: min(91cqw, max(401px, calc((100cqh - 109px) * 1.84 + var(--gap)))) ;
  }
  .stage {
    margin: 3px 0;
  }
  .actions svg,
  .practice svg,
  nav::before,
  nav::after {
    display: none;
  }
  .save svg {
    display: block;
  }
  .result {
    flex-direction: column;
    gap: 1px;
  }
  .desk {
    row-gap: 5px;
  }
  .help,
  .main,
  button {
    min-height: 38px;
  }
  nav button {
    --d: 36px;
    min-height: 36px;
  }
  .name {
    width: 94px;
  }
  .main {
    padding-inline: .76em;
  }
}
@container controls (max-width: 328px) {
  .writing-tools,
  .finished-tools {
    font-size: min(4.65cqw, 14px);
  }
  .writing-tools .main svg,
  .finished-tools .main svg {
    display: none;
  }
  .writing-tools .main,
  .finished-tools .main {
    padding-inline: .96em;
  }
  .writing-tools,
  .finished-tools {
    gap: 4px;
  }
}
@container controls (max-width: 256px) {
  .writing-tools,
  .finished-tools {
    font-size: 12px;
  }
  .writing-tools button svg,
  .finished-tools .retry svg {
    display: none;
  }
  .practice {
    font-size: max(13px, var(--ui));
  }
  .result {
    flex-direction: column;
    gap: 1px;
  }
}
@container controls (max-width: 225px) {
  .writing-tools .main,
  .finished-tools .main {
    padding-inline: .72em;
  }
}
@media (prefers-reduced-motion: reduce) {
  button {
    transition: none;
  }
}
`;

// src/shodo.js
function surface(canvas) {
  canvas.width = canvas.height = 1200;
  const ctx = canvas.getContext("2d");
  ctx.scale(1.2, 1.2);
  return ctx;
}
var wipe = (ctx) => ctx.clearRect(0, 0, 1e3, 1e3);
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
    sample2.drawImage(ghost.canvas, 0, 0, 1e3, 1e3);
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
      y: limit((e.clientY - box.top) / box.height),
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
    sheet.width = sheet.height = pad.width;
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

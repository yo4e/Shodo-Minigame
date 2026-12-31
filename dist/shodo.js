/*! MIT License

Copyright (c) 2026 yo4e

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE. */

// src/language.js
var labels = {
  ja: {
    title: "書の間",
    language: "English",
    short: "EN",
    help: "遊び方",
    close: "閉じる",
    choose: "漢字を選ぶ",
    previous: "前の文字",
    next: "次の文字",
    sample: "お手本",
    levels: ["入門", "初級", "中級", "上級", "作品集"],
    strokeCount: (n) => n + "画",
    playback: (n) => n + "画目・停止",
    play: "筆順を見る",
    stop: "再生を止める",
    trace: "なぞり書き",
    grade: "類似度",
    paper: "半紙",
    prompt: "ここに書く",
    undo: "一画戻す",
    clear: "書き直す",
    finish: "採点する",
    seal: "落款を入れる",
    save: "ダウンロード",
    share: "シェア",
    retry: "もう一度",
    copy: "画像をコピー",
    exportFailed: "画像を作れませんでした",
    copied: "コピーしました",
    copyError: "画像を長押し、または右クリックで保存できます。",
    shareTitle: "作品をシェア",
    shareTip: "このブラウザでは画像を直接シェアできません。作品を保存して、お好きなアプリに添付してください。",
    instructions: [
      "画面上部の漢字を押して、お題を選びます。最初は入門の「一」がおすすめです。二字のお題は上から順に書きます。",
      "お手本を見ながら指やマウスで書きましょう。ゆっくり運ぶと太く、速く払うと細くなります。「筆順を見る」や「なぞり書き」も試してみてください。",
      "「採点する」で形・位置・長さ・向き・筆順・画数を比べます。類似度が60%以上で朱丸がつきます。左下の印で落款の有無を選び、朱丸のない作品をPNGで保存・シェアできます。"
    ]
  },
  en: {
    title: "Shodo · Japanese Calligraphy",
    language: "日本語",
    short: "日本語",
    help: "How to play",
    close: "Close",
    choose: "Choose kanji",
    previous: "Previous kanji",
    next: "Next",
    sample: "Example",
    levels: ["First strokes", "Beginner", "Intermediate", "Advanced", "Collection"],
    strokeCount: (n) => n === 1 ? "1 stroke" : n + " strokes",
    playback: (n) => "Stop · " + n,
    play: "Stroke order",
    stop: "Stop demo",
    trace: "Trace",
    grade: "Match",
    paper: "Practice sheet",
    prompt: "Write here",
    undo: "Undo",
    clear: "Clear",
    finish: "Score",
    seal: "Include seal",
    save: "Download",
    share: "Share",
    retry: "Try again",
    copy: "Copy image",
    exportFailed: "Couldn’t create the image",
    copied: "Image copied",
    copyError: "Press and hold or right-click the image to save it.",
    shareTitle: "Share your artwork",
    shareTip: "This browser can’t share images directly. Download your artwork and attach it in your favorite app.",
    instructions: [
      "Tap the kanji at the top to choose a character. Try 一 (one) for your first stroke. Each example shows one meaning and reading. Write two-kanji words from top to bottom.",
      "Use your finger, pen or mouse to copy the example. Move slowly for thick lines and flick to taper the tip. Select Stroke order for a demo or Trace for a guide.",
      "Select Score to compare shape, placement, length, direction, stroke order and count. A match of 60% or more earns a red circle. Tap the seal at bottom left to toggle it. Download or share your work as a PNG without the score."
    ]
  }
};
var caption = (model, lang) => lang === "en" ? model.meaning + " · " + model.romaji : model.reading;

// src/artwork.js
async function artwork(drawInk, paperTile, seal) {
  const paper = document.createElement("canvas");
  paper.width = 243 * 12;
  paper.height = 334 * 12;
  const ctx = paper.getContext("2d", { alpha: false });
  ctx.fillStyle = "#fdfaf2";
  ctx.fillRect(0, 0, paper.width, paper.height);
  ctx.save();
  ctx.scale(3, 3);
  ctx.fillStyle = ctx.createPattern(paperTile, "repeat");
  ctx.fillRect(0, 0, paper.width / 3, paper.height / 3);
  ctx.restore();
  ctx.save();
  ctx.translate(0, (paper.height - paper.width) / 2);
  ctx.scale(paper.width / 1e3, paper.width / 1e3);
  drawInk(ctx);
  ctx.restore();
  if (seal) {
    if (!seal.naturalWidth) await seal.decode();
    const size = paper.width * 0.078;
    ctx.translate(paper.width * 0.116, paper.height * 0.885);
    ctx.rotate(-0.054);
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(seal, -size / 2, -size / 2, size, size);
  }
  const blob = await new Promise((resolve) => paper.toBlob(resolve, "image/png"));
  paper.width = paper.height = 0;
  if (!blob) throw new Error("PNG export failed");
  const data = URL.createObjectURL(blob);
  return {
    data,
    dispose() {
      URL.revokeObjectURL(data);
    },
    download(name) {
      const link = document.createElement("a");
      link.download = name;
      link.href = data;
      link.click();
    },
    async share(name) {
      try {
        const files = [new File([blob], name, { type: blob.type })];
        if (!navigator.share || !navigator.canShare?.({ files })) return false;
        await navigator.share({ files });
        return true;
      } catch (error) {
        return error.name === "AbortError";
      }
    },
    copy() {
      return navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
    }
  };
}

// src/seal.svg
var seal_default = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 64 64">%0A  <defs>%0A    <filter id="f">%0A      <feTurbulence type="fractalNoise" baseFrequency=".23" numOctaves="3" result="n" seed="3"/>%0A      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" xChannelSelector="R" yChannelSelector="G"/>%0A    </filter>%0A  </defs>%0A  <g filter="url(%23f)" fill="none" stroke="%23c7432b" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">%0A    <path d="M4 5 60 4 59 59 5 60Z"/>%0A    <path d="M15 13H49V25H15M11 19H53M32 10V36M15 31H49M11 37H53M15 42H49V54H15ZM16 48H48" stroke-width="3.45"/>%0A  </g>%0A</svg>%0A';

// src/title.svg
var title_default = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 376 108" fill="%23fff7df">%0A<title>書の間</title>%0A<g transform="skewX(-3) translate(5 0)">%0A  <!-- 書 -->%0A  <path d="M18 21Q38 19 72 12L82 17 73 40Q72 44 68 42L65 39 29 45 24 41 65 34 69 19Q55 21 26 26Z"/>%0A  <path d="M0 33Q23 32 83 22L91 22Q98 24 99 29Q96 30 87 29Q57 28 17 39Q10 41 6 38Z"/>%0A  <path d="M39 3Q44 0 55 6L53 13 51 53 45 56Q43 55 44 49L43 13Z"/>%0A  <path d="M17 51Q35 50 71 43L79 46 79 48 27 57ZM5 62Q33 59 73 53Q86 50 92 56L90 59Q62 57 18 67Q12 69 5 62Z"/>%0A  <path d="M25 69Q30 67 37 71L37 99Q33 106 29 99Z M31 71Q55 66 66 63L77 69 74 77 71 96Q68 105 63 101L60 94 63 71 35 76Z M34 83L58 77 65 80 63 82 34 88Z M33 94Q42 94 64 89L67 95 35 100Z"/>%0A  <!-- の -->%0A  <path d="M149 87C194 72 182 28 151 32C154 42 139 72 124 80C116 85 109 73 109 63C108 43 135 24 154 26C199 28 202 83 149 87ZM144 33C129 37 116 51 117 63C117 69 120 72 124 67Q141 50 144 33Z" fill-rule="evenodd"/>%0A  <!-- 間 -->%0A  <path d="M202 13Q206 13 214 17L211 89Q210 102 205 103Q201 101 200 92Q206 33 202 13Z M209 17L235 10 243 14Q240 19 239 41Q238 50 231 44L209 48 210 42 230 38 232 17 209 22Z M209 31L226 25 233 29 211 36Z"/>%0A  <path d="M252 13L260 13 280 7 291 13 289 20 291 86C290 99 287 106 281 104L266 89Q283 96 281 86L279 14 261 18 261 37 280 33 282 39 260 43Q256 46 254 39Z M259 25L273 21 278 24 258 30Z"/>%0A  <path d="M226 55Q230 54 235 56L236 84 232 90 229 86Z M233 56L256 49 264 54 261 81Q258 88 254 81L235 86 233 81 253 76 254 56 233 61Z M234 68L249 63 255 67 235 73Z"/>%0A</g>%0A<g transform="translate(315 37) rotate(-3)">%0A  <path fill="%23cc4328" d="M2 2Q26 -1 50 1Q54 3 52 30L52 51Q37 53 2 52Q-1 27 2 2Z"/>%0A  <g fill="none" stroke="%23ffe8cc" stroke-width="2.6" stroke-linejoin="round">%0A    <path d="M6 6H47V47H6Z M10 11H23V24H17 M28 11H41V24H35 M11 16L16 18M11 24L18 20 M29 16L34 18M29 24L36 20 M26 25L24 29H39V43H14V29H24 M14 36H39"/>%0A  </g>%0A</g>%0A</svg>%0A';

// src/brush.js
var clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
var mix = (a, b, t) => a + (b - a) * t;
var smooth = (t) => t * t * (3 - 2 * t);
var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function envelope(stops, t) {
  for (let i = 2; i < stops.length; i += 2) {
    if (t > stops[i]) continue;
    const span = stops[i] - stops[i - 2];
    const x = (t - stops[i - 2]) / span;
    const a = stops[i - 1], b = stops[i + 1];
    if (stops === widths.mark) return mix(a, b, smooth(x));
    const slope = (b - a) / span;
    const join = (v) => v * slope > 0 ? 2 * v * slope / (v + slope) : 0;
    const left = i === 2 ? slope : join((a - stops[i - 3]) / (stops[i - 2] - stops[i - 4]));
    const right = i + 2 === stops.length ? slope : join((stops[i + 3] - b) / (stops[i + 2] - stops[i]));
    return mix(a, b, smooth(x)) + span * x * (1 - x) * mix(left, -right, x);
  }
  return stops.at(-1);
}
var widths = {
  across: [0, 6, 0.071, 70, 0.19, 63, 0.46, 53, 0.8, 62, 0.94, 81, 0.978, 71, 1, 30],
  down: [0, 8, 0.047, 97, 0.14, 77, 0.38, 73, 0.74, 79, 0.89, 75, 0.96, 52, 1, 2],
  stop: [0, 9, 0.055, 96, 0.15, 74, 0.4, 72, 0.76, 76, 0.94, 84, 0.984, 67, 1, 37],
  left: [0, 26, 0.073, 85, 0.26, 84, 0.46, 73, 0.69, 46, 0.91, 12, 1, 0.6],
  right: [0, 6, 0.12, 39, 0.43, 68, 0.64, 92, 0.723, 99, 0.765, 88, 0.89, 39, 1, 0.5],
  dot: [0, 6, 0.18, 40, 0.52, 76, 0.77, 84, 0.92, 66, 1, 19],
  mark: [0, 3, 0.05, 16, 0.25, 21, 0.45, 13, 0.76, 19, 0.9, 14, 1, 0.6]
};
function nibType(input, entry = false) {
  const end = entry ? input[Math.ceil((input.length - 1) * 0.16)] : input.at(-1);
  const previous = entry ? input[0] : input[Math.floor((input.length - 1) * 0.77)];
  const dx = end.x - previous.x, dy = end.y - previous.y;
  if (Math.abs(dy) < Math.abs(dx) * (entry && dy < 0 ? 0.72 : 0.32)) return "across";
  if (Math.abs(dx) < Math.abs(dy) * 0.29) return "down";
  return dx < 0 ? "left" : "right";
}
function sample(points, scale2, mark) {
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
  const radius = mark ? clamp(Math.round(steps * 0.049 / len), 1, 13) : clamp(Math.round(steps * 0.095 * scale2 / len), 4, 24);
  const limits = new Array(path.length).fill(radius);
  for (let pass = 0; pass < 2; pass++) {
    const copy = path.slice();
    if (!mark && pass === 1) {
      const half = Math.min(radius, 11);
      for (let i = half; i + half <= steps; i++) {
        const p = copy[i], a = copy[i - half], b = copy[i + half];
        if (distance(a, b) < 0.84 * (distance(a, p) + distance(p, b))) limits[i] = 4;
      }
      for (let i = 1; i < steps; i++) limits[i] = Math.min(limits[i], limits[i - 1] + 1);
      for (let i = steps - 1; i > 0; i--) limits[i] = Math.min(limits[i], limits[i + 1] + 1);
    }
    for (let i = 1; i < steps; i++) {
      const p = copy[i];
      const r = Math.min(i, steps - i, !mark && pass === 0 ? 4 : limits[i]);
      let x = p.x, y = p.y;
      for (let j = 1; j <= r; j++) {
        x += copy[i - j].x + copy[i + j].x;
        y += copy[i - j].y + copy[i + j].y;
      }
      path[i] = { ...p, x: x / (2 * r + 1), y: y / (2 * r + 1) };
    }
  }
  return path;
}
function prepare(points, { live = false, mark = false, seed = 1, scale: scale2 = 1 } = {}) {
  scale2 = mark || !Number.isFinite(scale2) ? 1 : clamp(scale2, 0.35, 1.6);
  const path = sample(points, scale2, mark);
  if (!path.length) return [];
  const length = path.reduce((l, p, i) => i ? l + distance(p, path[i - 1]) : 0, 0);
  const type = mark ? "mark" : nibType(path);
  const run = path.at(-1).x - path[0].x, drop = path.at(-1).y - path[0].y;
  const dot = !mark && length < 285 * scale2 && run > 0.23 * length && drop > 0.27 * length;
  const profile = dot ? widths.dot : type === "down" && length < 650 ? widths.stop : widths[type];
  let hook = -1;
  if (!mark && length > 70 * scale2) {
    const end = path.at(-1);
    for (let j = path.length - 2; j > path.length * 0.65; j--) {
      if (path[j].y > end.y + Math.max(12 * scale2, 0.3 * distance(path[j], end)) && path[j].y >= path[j - 1].y) {
        hook = path[j].t;
        break;
      }
    }
  }
  const entryWidth = widths[nibType(path, true)];
  const reach = dot ? Math.ceil(path.length * 0.24) : 3;
  let velocity = 1, force = 1;
  return path.map((p, i) => {
    const back = path[Math.max(0, i - reach)], ahead = path[Math.min(path.length - 1, i + reach)];
    const span = distance(back, ahead) || 1;
    const dx = (ahead.x - back.x) / span, dy = (ahead.y - back.y) / span;
    const elapsed = ahead.time - back.time;
    if (elapsed > 0) velocity = mix(velocity, clamp(span / elapsed, 0.25, 3.4), 0.13);
    if (p.pressure > 0) force = mix(force, 0.65 + p.pressure * 0.72, 0.2);
    const speed = clamp(1.14 - velocity * 0.14, 0.76, 1.12);
    const t = p.t;
    const lean = 0.59 * (dx * dx - dy * dy) - 0.13 * Math.sin(8 * t + seed);
    const body = 50 + 19 * dy * dy;
    const flow = mark || dot ? 1 : smooth(clamp((t - 0.23) / 0.23));
    let finalWidth = mix(envelope(entryWidth, t), envelope(profile, t), flow);
    if (hook > 0) {
      const phase = (t - hook) / (1 - hook);
      const shaft = mix(envelope(entryWidth, t), body, flow);
      const pivot = mix(shaft, 80, smooth(clamp((t - hook + 0.085) / 0.085)));
      finalWidth = phase <= 0 ? pivot : 80 * (1 - phase) ** 1.27 + 0.4;
    }
    const contact = clamp(length / ((dot ? 80 : 175) * scale2));
    const width = mark ? finalWidth : mix(body * 0.78, Math.max(live ? 6 : 0, finalWidth), contact);
    const wave = mark ? 1 + 0.027 * Math.sin(19 * t + seed) + 0.011 * Math.sin(53 * t - seed) : 1 + 0.024 * Math.sin(12 * t + seed) + 9e-3 * Math.sin(34 * t - seed);
    const r = width * 0.5 * speed * force * wave * scale2 * clamp(Math.sqrt(length / (115 * scale2)), 0.44, 1);
    const entry = mark ? 0 : (1 - smooth(clamp(t * length / (40 * scale2)))) * scale2 * contact;
    const sweep = !dot && hook < 0 && type === "right";
    const plant = sweep ? smooth(clamp((t - 0.43) / 0.3)) : 0;
    const lift = sweep ? clamp((t - 0.73) / 0.27) : 0;
    const turn = !mark && !dot && i >= reach && i < path.length - reach && span < 0.985 * (distance(back, p) + distance(p, ahead));
    return {
      x: p.x - 17 * entry + 17 * lift * scale2,
      y: p.y - 14 * entry + (13 * plant - 15 * lift - 12 * lift * lift) * scale2,
      nx: (-dy + dx * lean - 0.26 * plant) * r,
      ny: (dx + dy * lean - 0.11 * plant) * r,
      dry: clamp(t * 0.65 + 0.13 * velocity + 0.08 * Math.sin(t * 15 + seed)),
      pool: turn ? r * 1.04 : 0,
      t,
      seed
    };
  });
}
function ribbon(ctx, path, from, to, offset, width, rough, phase, color, taperTo = 0) {
  if (to <= from) return;
  ctx.beginPath();
  for (let side = -1; side <= 1; side += 2) {
    for (let i = side < 0 ? from : to; i >= from && i <= to; i -= side) {
      const p = path[i];
      const noise = Math.sin(i * 0.092 + phase) * 0.48 + Math.sin(i * 0.38 + 2 * phase) * 0.23 + Math.sin(i * 2.7 + phase + side * 4) * 0.29;
      const f = taperTo ? (i - from) / (taperTo - from) : 0;
      const spread = taperTo ? width * 4 * f * (1 - f) : width;
      const u = offset + side * spread * (1 + rough * 0.4 * noise) + rough * noise * (0.64 + p.dry);
      ctx.lineTo(p.x + p.nx * u, p.y + p.ny * u);
    }
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
function wash(ctx, path) {
  const first = path[0], end = path.at(-1);
  if (distance(first, end) < 60) return "#191916";
  const gradient = ctx.createLinearGradient(first.x, first.y, end.x, end.y);
  gradient.addColorStop(0, "#121312");
  gradient.addColorStop(0.25, "#191918");
  gradient.addColorStop(0.55 + 0.11 * Math.sin(first.seed), "#242423");
  gradient.addColorStop(0.84, end.dry > 0.89 ? "#383632" : "#252622");
  gradient.addColorStop(1, "#191a18");
  return gradient;
}
function paint(ctx, path, { progress = 1, live = false, mark = false } = {}) {
  if (!path.length) return;
  const last = path.length - 1;
  const stop = Math.floor(last * clamp(progress));
  const seed = path[0].seed;
  const edge = mark ? "#c8341630" : "#37312526";
  const dark = mark ? "#d43e1ee8" : wash(ctx, path);
  ribbon(ctx, path, 0, stop, 0, mark ? 1.055 : 1.032, mark ? 0.048 : 0.054, seed, edge);
  ribbon(ctx, path, 0, stop, 0, 0.978, mark ? 0.035 : 0.055, seed, dark);
  if (!mark) {
    ctx.beginPath();
    for (let i = 0; i <= stop; i++) {
      const p = path[i];
      if (p.pool) {
        ctx.moveTo(p.x + p.pool, p.y);
        ctx.arc(p.x, p.y, p.pool, 0, Math.PI * 2);
      }
    }
    ctx.fill();
    ribbon(ctx, path, 0, stop, -0.1, 0.84, 0.084, seed + 1, "#0405055e");
    ribbon(ctx, path, 0, stop, 0.09, 0.84, 0.098, seed + 2, "#05070964", last);
    ribbon(ctx, path, 0, stop, -0.97, 0.028, 0.043, seed + 3, "#141418ae");
    ribbon(ctx, path, 0, stop, 0.98, 0.023, 0.045, seed + 4, "#141418a4");
  }
  if (live) return;
  const random = (i) => {
    const n = Math.sin(699 * i + seed * 101) * 31415;
    return n - Math.floor(n);
  };
  for (let i = 0; i < (mark ? 68 : 24); i++) {
    const u = random(i) * 2 - 1;
    const white = i % 3 !== 0;
    const x = random(i * 3.3);
    const from = Math.floor(last * x * 0.83);
    const end = Math.min(last, Math.ceil(last * (x * 0.83 + random(i * 6) * 0.45 + 0.09)));
    const color = white ? "rgba(255,246,221," + (0.013 + 0.045 * x) + ")" : "#0503053a";
    ribbon(
      ctx,
      path,
      from,
      Math.min(stop, end),
      u,
      4e-3 + random(i * 5) * 0.045,
      0.033,
      i,
      color,
      mark ? 0 : end
    );
  }
  for (let i = 1; i <= 28; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const u = side * (mark ? 0.94 + random(i) * 0.22 : 0.95 + random(i) ** 2 * 0.14);
    const start = Math.floor(last * random(i * 3.7) * 0.82);
    const end = Math.min(last, start + Math.ceil(last * (0.15 + random(i * 2.1) * 0.45)));
    ribbon(
      ctx,
      path,
      start,
      Math.min(stop, end),
      u,
      7e-3 + 0.014 * random(i * 8),
      0.044,
      i,
      mark ? "#d3422088" : "#161615a8",
      mark ? 0 : end
    );
  }
  if (!mark) {
    for (let group = 1; group <= 2; group++) {
      const u = (random(group * 19) > 0.5 ? 1 : -1) * (0.44 + 0.46 * random(group * 5));
      const start = 0.23 + random(group * 13) * 0.47;
      for (let hair = 0; hair < 5; hair++) {
        const id = group * 11 + hair;
        const a = Math.floor(last * (start + random(id) * 0.11));
        const b = Math.min(last, a + Math.ceil(last * (0.14 + random(id * 6) * 0.21)));
        const opacity = (0.025 + 0.42 * path[a].dry ** 2) * (0.33 + 0.78 * random(id * 7));
        ribbon(
          ctx,
          path,
          a,
          Math.min(stop, b),
          u + (hair - 2) * 0.048,
          6e-3 + 0.02 * random(id * 3),
          0.017,
          group,
          "rgba(255,250,233," + opacity + ")",
          b
        );
      }
    }
    for (let i = 0; i < 20; i++) {
      const a = Math.floor(last * random(i + 4) * 0.93);
      const b = Math.min(last, a + 3 + Math.floor(random(i + 7) * 6));
      ribbon(ctx, path, a, Math.min(stop, b), i % 2 ? 1 : -1, 0.05, 0.105, i, "#22180921", b);
    }
  }
  for (let i = 1; i <= 21; i++) {
    const u = (i % 2 === 0 ? -1 : 1) * (0.46 + random(i) * 0.54);
    const start = Math.floor(last * (0.37 + 0.59 * random(i * 4)));
    const end = Math.min(last, start + Math.ceil(last * (0.06 + random(i * 2.1) * 0.25)));
    const alpha = (0.08 + 0.6 * path[start].dry * Math.abs(u)) * (mark ? 1 : 0.64);
    ribbon(
      ctx,
      path,
      start,
      Math.min(stop, end),
      u,
      7e-3 + random(i * 6) * 0.012,
      0.012,
      i,
      "rgba(255,249,227," + alpha + ")",
      mark ? 0 : end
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
  let length = 0, extent = 0;
  for (let i = 1; i < path.length; i++) {
    const d = pointDistance(points[points.length - 1], path[i]);
    if (!d || d < 0.012 && i < path.length - 1) continue;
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
function matchStroke(ref, stroke2) {
  if (!ref || !stroke2) return 0;
  const a = ref.samples, b = stroke2.samples;
  const squared = a.reduce((sum, p, i) => sum + pointDistance(p, b[i]) ** 2, 0);
  const rms = Math.sqrt(squared / SAMPLES);
  const ends = (pointDistance(a[0], b[0]) + pointDistance(a[SAMPLES - 1], b[SAMPLES - 1])) / 2;
  const allowance = Math.max(0, 0.18 - ref.length) * 0.3;
  const deviation = Math.abs(Math.log((stroke2.length + allowance) / (ref.length + allowance)));
  const shape = Math.exp(-((rms / 0.185) ** 1.8));
  const route = Math.exp(-((ends / 0.225) ** 1.65));
  const lengthFit = Math.exp(-((deviation / 0.72) ** 1.6));
  const ax = a.at(-1).x - a[0].x, ay = a.at(-1).y - a[0].y;
  const bx = b.at(-1).x - b[0].x, by = b.at(-1).y - b[0].y;
  const magnitude = Math.hypot(ax, ay) * Math.hypot(bx, by);
  const cosine = magnitude > 1e-6 ? (ax * bx + ay * by) / magnitude : 1;
  const direction = 1 + 0.9 * Math.min(0, cosine);
  return 100 * shape * (0.75 + 0.25 * route) * lengthFit * direction;
}
function tooShort(ref, stroke2) {
  return !stroke2 || !ref || stroke2.length < 0.2 * ref.length || stroke2.extent < Math.min(0.055, 0.5 * ref.extent);
}
function feedback(refs, strokes, values, percent, lang) {
  const en = lang === "en";
  if (!strokes.length || !refs.length) return en ? "Try a stroke" : "半紙に書いてみよう";
  if (refs.length !== strokes.length) {
    const count = refs.length;
    return en ? `Use ${count} stroke${count === 1 ? "" : "s"}` : `全部で${count}画です`;
  }
  const i = values.indexOf(Math.min(...values));
  const ref = refs[i], stroke2 = strokes[i];
  const draw = en ? `Draw stroke ${i + 1}` : `${i + 1}画目は線を引こう`;
  if (!stroke2 || !ref) return draw;
  if (percent >= 90 && values[i] >= 65) return en ? "Beautiful work!" : "お見事です";
  if (values[i] >= 75) return en ? "A close match" : "形がよく似ています";
  const reversed = { ...stroke2, samples: [...stroke2.samples].reverse() };
  if (matchStroke(ref, reversed) >= 70) return en ? `Reverse stroke ${i + 1}` : `${i + 1}画目の向きに注目`;
  if (refs.some((r, j) => i !== j && matchStroke(r, stroke2) >= 75)) {
    return en ? "Check stroke order" : "書き順を見直そう";
  }
  if (tooShort(ref, stroke2)) return draw;
  const ratio = stroke2.length / ref.length;
  if (ratio < 0.75 || ratio > 1.3) {
    if (en) return `${ratio < 1 ? "Lengthen" : "Shorten"} stroke ${i + 1}`;
    return `${i + 1}画目の長さに注目`;
  }
  return en ? `Check stroke ${i + 1}’s shape` : `${i + 1}画目の形に注目`;
}
function score(target, actual, lang = "ja") {
  const refs = target.map(sampleStroke);
  const strokes = actual.map(sampleStroke);
  const missing = refs.filter((r, i) => tooShort(r, strokes[i])).length;
  const values = refs.map((r, i) => tooShort(r, strokes[i]) ? 0 : matchStroke(r, strokes[i]));
  const mean = values.reduce((sum, n) => sum + n, 0) / (refs.length || 1);
  const extra = Math.max(0, strokes.length - refs.length);
  const adjusted = mean * 0.75 ** missing * 0.55 ** extra;
  const percent = Math.min(missing ? 56 : 100, Math.round(adjusted));
  return {
    percent,
    perStroke: values.map(Math.round),
    hint: feedback(refs, strokes, values, percent, lang)
  };
}
function scoreModel(model, actual, lang = "ja") {
  if (!model.counts) return score(model.paths, actual, lang);
  const groups = [[], []];
  let outOfOrder = false;
  for (const stroke2 of actual) {
    const bottom = stroke2.reduce((sum, p) => sum + p.y - 0.5, 0) >= 0;
    if (!bottom && groups[1].length) outOfOrder = true;
    groups[Number(bottom)].push(stroke2);
  }
  const perCharacter = groups.map((strokes, i) => {
    const start = i ? model.counts[0] : 0;
    const local = (paths) => paths.map((path) => path.map((p) => ({ x: p.x / 0.61, y: p.y / 0.61 })));
    const refs = model.paths.slice(start, start + model.counts[i]);
    return { character: model.name[i], ...score(local(refs), local(strokes), lang) };
  });
  const [a, b] = perCharacter;
  const weaker = a.percent <= b.percent ? a : b;
  const perStroke = perCharacter.flatMap((part) => part.perStroke);
  const incomplete = groups.some((g, i) => g.length !== model.counts[i]);
  const cap = outOfOrder || incomplete || weaker.percent < 60 ? 59 : 100;
  const percent = Math.min(cap, Math.round((a.percent + b.percent) / 2));
  const hint = outOfOrder ? lang === "en" ? "Write top to bottom" : "上の字から書こう" : weaker.percent >= 90 ? weaker.hint : weaker.character + " · " + weaker.hint;
  return { percent, hint, perCharacter, perStroke };
}

// src/models.js
function stroke(...numbers) {
  const points = [];
  for (let i = 0; i < numbers.length; i += 2) {
    points.push({ x: numbers[i], y: numbers[i + 1] });
  }
  return points;
}
function verticalPair(top, bottom) {
  const place = (paths, center) => paths.map((path) => path.map(({ x, y }) => ({
    x: 0.5 + (x - 0.5) * 0.61,
    y: center + (y - 0.5) * 0.61
  })));
  return {
    counts: [top.length, bottom.length],
    paths: [...place(top, 0.18), ...place(bottom, 0.82)]
  };
}
var models = [
  // First lines, crossings and sweeping finishes.
  {
    name: "一",
    reading: "いち",
    meaning: "One",
    romaji: "ichi",
    level: 1,
    paths: [
      stroke(0.13, 0.53, 0.25, 0.52, 0.49, 0.5, 0.72, 0.48, 0.83, 0.48, 0.88, 0.49)
    ]
  },
  {
    name: "二",
    reading: "に",
    meaning: "Two",
    romaji: "ni",
    level: 1,
    paths: [
      stroke(0.27, 0.33, 0.43, 0.32, 0.62, 0.3, 0.73, 0.29),
      stroke(0.13, 0.72, 0.28, 0.705, 0.54, 0.69, 0.74, 0.685, 0.88, 0.7)
    ]
  },
  {
    name: "三",
    reading: "さん",
    meaning: "Three",
    romaji: "san",
    level: 1,
    paths: [
      stroke(0.23, 0.245, 0.41, 0.23, 0.62, 0.21, 0.76, 0.2),
      stroke(0.3, 0.5, 0.45, 0.49, 0.59, 0.475, 0.69, 0.465),
      stroke(0.13, 0.79, 0.33, 0.77, 0.56, 0.755, 0.74, 0.755, 0.88, 0.77)
    ]
  },
  {
    name: "十",
    reading: "じゅう",
    meaning: "Ten",
    romaji: "jū",
    level: 1,
    paths: [
      stroke(0.13, 0.455, 0.36, 0.44, 0.63, 0.42, 0.79, 0.41, 0.88, 0.415),
      stroke(0.49, 0.12, 0.505, 0.26, 0.505, 0.48, 0.5, 0.71, 0.49, 0.9)
    ]
  },
  {
    name: "人",
    reading: "ひと",
    meaning: "Person",
    romaji: "hito",
    level: 1,
    paths: [
      stroke(0.515, 0.16, 0.5, 0.33, 0.46, 0.47, 0.4, 0.59, 0.32, 0.69, 0.22, 0.77, 0.105, 0.83),
      stroke(0.49, 0.34, 0.55, 0.47, 0.63, 0.6, 0.72, 0.71, 0.82, 0.78, 0.9, 0.81)
    ]
  },
  {
    name: "大",
    reading: "だい",
    meaning: "Big",
    romaji: "dai",
    level: 1,
    paths: [
      stroke(0.18, 0.435, 0.355, 0.42, 0.59, 0.4, 0.81, 0.38),
      stroke(0.51, 0.12, 0.51, 0.27, 0.49, 0.43, 0.44, 0.56, 0.37, 0.67, 0.26, 0.77, 0.11, 0.85),
      stroke(0.49, 0.4, 0.57, 0.53, 0.65, 0.64, 0.73, 0.72, 0.82, 0.78, 0.9, 0.81)
    ]
  },
  // Parallel strokes, intersections and corners.
  {
    name: "川",
    reading: "かわ",
    meaning: "River",
    romaji: "kawa",
    level: 2,
    paths: [
      stroke(0.26, 0.17, 0.27, 0.35, 0.26, 0.53, 0.22, 0.7, 0.12, 0.84),
      stroke(0.5, 0.2, 0.5, 0.4, 0.49, 0.6, 0.49, 0.76),
      stroke(0.76, 0.15, 0.76, 0.37, 0.75, 0.62, 0.75, 0.86)
    ]
  },
  {
    name: "山",
    reading: "やま",
    meaning: "Mountain",
    romaji: "yama",
    level: 2,
    paths: [
      stroke(0.5, 0.16, 0.51, 0.4, 0.5, 0.78),
      stroke(0.2, 0.38, 0.19, 0.57, 0.2, 0.78, 0.44, 0.78, 0.69, 0.76, 0.8, 0.75),
      stroke(0.8, 0.35, 0.81, 0.56, 0.8, 0.82)
    ]
  },
  {
    name: "木",
    reading: "き",
    meaning: "Tree",
    romaji: "ki",
    level: 2,
    paths: [
      stroke(0.2, 0.35, 0.37, 0.34, 0.58, 0.32, 0.8, 0.3),
      stroke(0.5, 0.12, 0.51, 0.36, 0.5, 0.62, 0.49, 0.87),
      stroke(0.49, 0.35, 0.42, 0.49, 0.33, 0.62, 0.22, 0.73, 0.13, 0.78),
      stroke(0.52, 0.37, 0.6, 0.51, 0.71, 0.65, 0.87, 0.75)
    ]
  },
  {
    name: "天",
    reading: "てん",
    meaning: "Heaven",
    romaji: "ten",
    level: 2,
    paths: [
      stroke(0.26, 0.22, 0.43, 0.21, 0.58, 0.195, 0.74, 0.18),
      stroke(0.15, 0.47, 0.37, 0.455, 0.61, 0.43, 0.77, 0.42, 0.85, 0.42),
      stroke(0.505, 0.21, 0.5, 0.36, 0.48, 0.49, 0.43, 0.61, 0.35, 0.71, 0.25, 0.79, 0.11, 0.86),
      stroke(0.49, 0.435, 0.58, 0.56, 0.66, 0.66, 0.76, 0.75, 0.89, 0.815)
    ]
  },
  {
    name: "日",
    reading: "ひ",
    meaning: "Sun",
    romaji: "hi",
    level: 2,
    paths: [
      stroke(0.275, 0.18, 0.285, 0.37, 0.29, 0.61, 0.295, 0.86),
      stroke(0.29, 0.2, 0.5, 0.18, 0.73, 0.155, 0.72, 0.48, 0.71, 0.84),
      stroke(0.3, 0.5, 0.46, 0.49, 0.63, 0.47),
      stroke(0.3, 0.8, 0.5, 0.79, 0.7, 0.78)
    ]
  },
  {
    name: "月",
    reading: "つき",
    meaning: "Moon",
    romaji: "tsuki",
    level: 2,
    paths: [
      stroke(0.325, 0.15, 0.33, 0.32, 0.315, 0.52, 0.29, 0.65, 0.23, 0.78, 0.14, 0.88),
      stroke(0.34, 0.17, 0.52, 0.155, 0.735, 0.13, 0.73, 0.51, 0.73, 0.77, 0.72, 0.86, 0.61, 0.78),
      stroke(0.34, 0.385, 0.46, 0.375, 0.63, 0.36),
      stroke(0.32, 0.59, 0.46, 0.58, 0.625, 0.565)
    ]
  },
  // Dots, hooks, and combinations of independent parts.
  {
    name: "火",
    reading: "ひ",
    meaning: "Fire",
    romaji: "hi",
    level: 3,
    paths: [
      stroke(0.25, 0.31, 0.255, 0.395, 0.235, 0.49),
      stroke(0.785, 0.26, 0.71, 0.35, 0.605, 0.445),
      stroke(0.51, 0.115, 0.505, 0.3, 0.485, 0.46, 0.44, 0.58, 0.37, 0.685, 0.26, 0.78, 0.115, 0.855),
      stroke(0.5, 0.415, 0.56, 0.54, 0.64, 0.65, 0.72, 0.73, 0.81, 0.79, 0.9, 0.83)
    ]
  },
  {
    name: "水",
    reading: "みず",
    meaning: "Water",
    romaji: "mizu",
    level: 3,
    paths: [
      stroke(0.49, 0.11, 0.5, 0.32, 0.5, 0.59, 0.5, 0.8, 0.49, 0.87, 0.37, 0.785),
      stroke(0.14, 0.42, 0.26, 0.4, 0.385, 0.375, 0.34, 0.495, 0.27, 0.605, 0.18, 0.71, 0.08, 0.785),
      stroke(0.8, 0.265, 0.71, 0.35, 0.59, 0.445),
      stroke(0.505, 0.345, 0.57, 0.465, 0.65, 0.58, 0.74, 0.675, 0.83, 0.735, 0.91, 0.765)
    ]
  },
  {
    name: "田",
    reading: "た",
    meaning: "Rice Field",
    romaji: "ta",
    level: 3,
    paths: [
      stroke(0.17, 0.215, 0.19, 0.4, 0.21, 0.62, 0.22, 0.825),
      stroke(0.19, 0.235, 0.5, 0.215, 0.835, 0.19, 0.81, 0.46, 0.785, 0.79),
      stroke(0.5, 0.225, 0.505, 0.47, 0.5, 0.75),
      stroke(0.22, 0.505, 0.43, 0.49, 0.635, 0.475, 0.795, 0.47),
      stroke(0.23, 0.77, 0.49, 0.755, 0.78, 0.74)
    ]
  },
  {
    name: "立",
    reading: "たつ",
    meaning: "Stand",
    romaji: "tatsu",
    level: 3,
    paths: [
      stroke(0.475, 0.115, 0.5, 0.19, 0.51, 0.29),
      stroke(0.2, 0.33, 0.38, 0.315, 0.6, 0.295, 0.8, 0.285),
      stroke(0.3, 0.44, 0.345, 0.55, 0.365, 0.665),
      stroke(0.705, 0.405, 0.665, 0.535, 0.61, 0.67, 0.55, 0.79),
      stroke(0.105, 0.815, 0.29, 0.8, 0.55, 0.785, 0.75, 0.78, 0.895, 0.795)
    ]
  },
  {
    name: "光",
    reading: "ひかり",
    meaning: "Light",
    romaji: "hikari",
    level: 3,
    paths: [
      stroke(0.49, 0.105, 0.5, 0.27, 0.495, 0.44),
      stroke(0.225, 0.21, 0.285, 0.275, 0.34, 0.365),
      stroke(0.775, 0.185, 0.715, 0.26, 0.62, 0.355),
      stroke(0.15, 0.47, 0.35, 0.455, 0.605, 0.435, 0.83, 0.42),
      stroke(0.405, 0.47, 0.38, 0.59, 0.32, 0.7, 0.235, 0.79, 0.1, 0.875),
      stroke(0.585, 0.45, 0.575, 0.63, 0.575, 0.765, 0.6, 0.815, 0.67, 0.83, 0.8, 0.825, 0.875, 0.8, 0.865, 0.665)
    ]
  },
  {
    name: "花",
    reading: "はな",
    meaning: "Flower",
    romaji: "hana",
    level: 3,
    paths: [
      stroke(0.14, 0.245, 0.35, 0.23, 0.62, 0.21, 0.86, 0.205),
      stroke(0.34, 0.105, 0.36, 0.21, 0.375, 0.315),
      stroke(0.67, 0.09, 0.64, 0.195, 0.59, 0.32),
      stroke(0.385, 0.38, 0.315, 0.48, 0.215, 0.59, 0.1, 0.685),
      stroke(0.29, 0.525, 0.295, 0.69, 0.29, 0.895),
      stroke(0.81, 0.425, 0.715, 0.51, 0.56, 0.595),
      stroke(0.555, 0.37, 0.545, 0.575, 0.54, 0.76, 0.56, 0.815, 0.63, 0.84, 0.79, 0.835, 0.87, 0.81, 0.865, 0.685)
    ]
  },
  // Curves, varied endings, and balancing small strokes in a dense character.
  {
    name: "心",
    reading: "こころ",
    meaning: "Heart",
    romaji: "kokoro",
    level: 4,
    paths: [
      stroke(0.22, 0.43, 0.195, 0.555, 0.135, 0.68),
      stroke(0.355, 0.365, 0.365, 0.5, 0.39, 0.64, 0.435, 0.735, 0.51, 0.785, 0.62, 0.81, 0.74, 0.8, 0.725, 0.64),
      stroke(0.42, 0.18, 0.5, 0.245, 0.565, 0.34),
      stroke(0.725, 0.355, 0.81, 0.435, 0.875, 0.55)
    ]
  },
  {
    name: "永",
    reading: "えい",
    meaning: "Eternity",
    romaji: "ei",
    level: 4,
    paths: [
      stroke(0.405, 0.105, 0.485, 0.14, 0.56, 0.195),
      stroke(0.3, 0.325, 0.39, 0.31, 0.505, 0.29, 0.505, 0.57, 0.505, 0.795, 0.49, 0.875, 0.375, 0.795),
      stroke(0.14, 0.535, 0.25, 0.515, 0.37, 0.49, 0.32, 0.605, 0.255, 0.695, 0.18, 0.765, 0.085, 0.83),
      stroke(0.79, 0.315, 0.695, 0.41, 0.59, 0.49),
      stroke(0.505, 0.4, 0.575, 0.515, 0.655, 0.625, 0.745, 0.705, 0.83, 0.765, 0.915, 0.795)
    ]
  },
  {
    name: "雨",
    reading: "あめ",
    meaning: "Rain",
    romaji: "ame",
    level: 4,
    paths: [
      stroke(0.145, 0.17, 0.36, 0.155, 0.605, 0.14, 0.855, 0.135),
      stroke(0.185, 0.33, 0.19, 0.55, 0.185, 0.855),
      stroke(0.195, 0.34, 0.45, 0.325, 0.825, 0.305, 0.82, 0.58, 0.82, 0.8, 0.81, 0.865, 0.705, 0.8),
      stroke(0.495, 0.165, 0.505, 0.395, 0.5, 0.62, 0.495, 0.825),
      stroke(0.29, 0.44, 0.345, 0.475, 0.385, 0.525),
      stroke(0.285, 0.62, 0.34, 0.655, 0.385, 0.705),
      stroke(0.595, 0.425, 0.65, 0.465, 0.7, 0.515),
      stroke(0.595, 0.605, 0.65, 0.645, 0.7, 0.695)
    ]
  },
  {
    name: "空",
    reading: "そら",
    meaning: "Sky",
    romaji: "sora",
    level: 4,
    paths: [
      stroke(0.47, 0.09, 0.495, 0.155, 0.505, 0.23),
      stroke(0.19, 0.205, 0.18, 0.295, 0.145, 0.385),
      stroke(0.2, 0.26, 0.465, 0.24, 0.705, 0.22, 0.855, 0.215, 0.8, 0.305, 0.74, 0.37),
      stroke(0.405, 0.315, 0.34, 0.405, 0.245, 0.485, 0.14, 0.54),
      stroke(0.555, 0.315, 0.63, 0.375, 0.7, 0.43, 0.77, 0.48),
      stroke(0.29, 0.61, 0.46, 0.59, 0.7, 0.575),
      stroke(0.495, 0.595, 0.5, 0.7, 0.495, 0.825),
      stroke(0.125, 0.855, 0.335, 0.835, 0.56, 0.82, 0.74, 0.82, 0.885, 0.835)
    ]
  },
  {
    name: "金",
    reading: "きん",
    meaning: "Gold",
    romaji: "kin",
    level: 4,
    paths: [
      stroke(0.515, 0.095, 0.425, 0.205, 0.325, 0.305, 0.205, 0.395, 0.08, 0.465),
      stroke(0.5, 0.14, 0.59, 0.23, 0.7, 0.315, 0.805, 0.37, 0.92, 0.405),
      stroke(0.325, 0.42, 0.48, 0.405, 0.655, 0.395),
      stroke(0.215, 0.575, 0.4, 0.565, 0.6, 0.545, 0.775, 0.54),
      stroke(0.495, 0.41, 0.5, 0.62, 0.495, 0.84),
      stroke(0.285, 0.65, 0.33, 0.7, 0.365, 0.765),
      stroke(0.72, 0.625, 0.665, 0.705, 0.59, 0.785),
      stroke(0.125, 0.86, 0.31, 0.845, 0.55, 0.835, 0.73, 0.83, 0.875, 0.845)
    ]
  },
  {
    name: "春",
    reading: "はる",
    meaning: "Spring",
    romaji: "haru",
    level: 4,
    paths: [
      stroke(0.215, 0.2, 0.43, 0.18, 0.61, 0.165, 0.77, 0.155),
      stroke(0.27, 0.32, 0.42, 0.31, 0.6, 0.295, 0.73, 0.285),
      stroke(0.125, 0.45, 0.35, 0.435, 0.58, 0.415, 0.72, 0.405, 0.875, 0.41),
      stroke(0.52, 0.075, 0.48, 0.21, 0.425, 0.34, 0.35, 0.455, 0.27, 0.54, 0.185, 0.61, 0.08, 0.675),
      stroke(0.575, 0.415, 0.655, 0.49, 0.74, 0.555, 0.825, 0.605, 0.92, 0.64),
      stroke(0.35, 0.59, 0.36, 0.74, 0.365, 0.915),
      stroke(0.365, 0.61, 0.5, 0.595, 0.66, 0.585, 0.655, 0.735, 0.65, 0.9),
      stroke(0.37, 0.745, 0.465, 0.735, 0.575, 0.725),
      stroke(0.37, 0.875, 0.5, 0.865, 0.645, 0.855)
    ]
  },
  // Dense characters and two-character compositions.
  {
    name: "侍",
    reading: "さむらい",
    meaning: "Samurai",
    romaji: "samurai",
    level: 5,
    paths: [
      stroke(0.335, 0.09, 0.285, 0.205, 0.225, 0.31, 0.15, 0.41, 0.065, 0.495),
      stroke(0.235, 0.315, 0.245, 0.48, 0.245, 0.705, 0.235, 0.91),
      stroke(0.405, 0.25, 0.535, 0.235, 0.695, 0.22, 0.805, 0.215),
      stroke(0.59, 0.085, 0.605, 0.205, 0.605, 0.39),
      stroke(0.325, 0.42, 0.47, 0.405, 0.685, 0.385, 0.825, 0.375, 0.92, 0.385),
      stroke(0.335, 0.58, 0.515, 0.565, 0.73, 0.545, 0.875, 0.545),
      stroke(0.695, 0.415, 0.705, 0.555, 0.705, 0.745, 0.695, 0.885, 0.66, 0.87, 0.565, 0.805),
      stroke(0.405, 0.65, 0.455, 0.69, 0.495, 0.75)
    ]
  },
  {
    name: "愛",
    reading: "あい",
    meaning: "Love",
    romaji: "ai",
    level: 5,
    paths: [
      stroke(0.685, 0.085, 0.565, 0.105, 0.425, 0.135, 0.245, 0.2),
      stroke(0.275, 0.225, 0.32, 0.255, 0.34, 0.295),
      stroke(0.445, 0.18, 0.485, 0.22, 0.515, 0.265),
      stroke(0.75, 0.155, 0.715, 0.215, 0.65, 0.285),
      stroke(0.17, 0.285, 0.16, 0.365, 0.13, 0.43),
      stroke(0.175, 0.33, 0.405, 0.315, 0.64, 0.295, 0.87, 0.295, 0.82, 0.355, 0.765, 0.405),
      stroke(0.29, 0.395, 0.275, 0.455, 0.24, 0.51),
      stroke(0.37, 0.385, 0.405, 0.445, 0.47, 0.485, 0.56, 0.495, 0.69, 0.485, 0.67, 0.415),
      stroke(0.495, 0.355, 0.525, 0.39, 0.56, 0.41),
      stroke(0.725, 0.385, 0.78, 0.42, 0.835, 0.475),
      stroke(0.435, 0.52, 0.375, 0.6, 0.295, 0.675, 0.205, 0.735),
      stroke(0.395, 0.6, 0.505, 0.59, 0.675, 0.575, 0.59, 0.68, 0.495, 0.765, 0.385, 0.825, 0.26, 0.87, 0.12, 0.92),
      stroke(0.345, 0.65, 0.435, 0.695, 0.56, 0.755, 0.695, 0.815, 0.805, 0.865, 0.905, 0.9)
    ]
  },
  {
    name: "夢",
    reading: "ゆめ",
    meaning: "Dream",
    romaji: "yume",
    level: 5,
    paths: [
      stroke(0.135, 0.165, 0.34, 0.155, 0.58, 0.145, 0.76, 0.14, 0.875, 0.145),
      stroke(0.33, 0.075, 0.35, 0.145, 0.365, 0.225),
      stroke(0.675, 0.065, 0.655, 0.145, 0.62, 0.215),
      stroke(0.235, 0.255, 0.245, 0.345, 0.255, 0.435),
      stroke(0.25, 0.27, 0.48, 0.255, 0.77, 0.235, 0.745, 0.335, 0.73, 0.415),
      stroke(0.41, 0.27, 0.42, 0.34, 0.425, 0.405),
      stroke(0.595, 0.26, 0.585, 0.345, 0.58, 0.395),
      stroke(0.255, 0.415, 0.485, 0.4, 0.73, 0.385),
      stroke(0.165, 0.465, 0.155, 0.545, 0.115, 0.615),
      stroke(0.175, 0.5, 0.425, 0.48, 0.675, 0.465, 0.875, 0.465, 0.825, 0.535, 0.775, 0.58),
      stroke(0.455, 0.515, 0.405, 0.58, 0.33, 0.65, 0.22, 0.715),
      stroke(0.405, 0.59, 0.53, 0.585, 0.695, 0.57, 0.62, 0.675, 0.53, 0.76, 0.42, 0.835, 0.3, 0.89, 0.185, 0.925),
      stroke(0.365, 0.665, 0.425, 0.69, 0.475, 0.735)
    ]
  },
  {
    name: "希望",
    reading: "きぼう",
    meaning: "Hope",
    romaji: "kibō",
    level: 5,
    ...verticalPair([
      // 希
      stroke(0.665, 0.08, 0.57, 0.15, 0.45, 0.215, 0.32, 0.265, 0.18, 0.32),
      stroke(0.245, 0.145, 0.385, 0.155, 0.515, 0.18, 0.64, 0.215, 0.745, 0.26),
      stroke(0.115, 0.415, 0.345, 0.395, 0.605, 0.37, 0.78, 0.36, 0.895, 0.365),
      stroke(0.485, 0.265, 0.42, 0.38, 0.335, 0.495, 0.215, 0.6, 0.075, 0.69),
      stroke(0.295, 0.545, 0.305, 0.675, 0.305, 0.82),
      stroke(0.305, 0.565, 0.53, 0.545, 0.775, 0.525, 0.77, 0.685, 0.76, 0.805, 0.665, 0.745),
      stroke(0.525, 0.42, 0.54, 0.56, 0.54, 0.745, 0.53, 0.915)
    ], [
      // 望
      stroke(0.295, 0.085, 0.31, 0.145, 0.31, 0.215),
      stroke(0.095, 0.245, 0.285, 0.225, 0.495, 0.2),
      stroke(0.185, 0.24, 0.185, 0.385, 0.2, 0.455, 0.255, 0.47, 0.405, 0.445),
      stroke(0.57, 0.125, 0.56, 0.25, 0.535, 0.37, 0.49, 0.455, 0.425, 0.52),
      stroke(0.58, 0.145, 0.695, 0.13, 0.85, 0.11, 0.825, 0.31, 0.805, 0.45, 0.785, 0.495, 0.705, 0.44),
      stroke(0.56, 0.255, 0.655, 0.245, 0.775, 0.23),
      stroke(0.54, 0.37, 0.655, 0.355, 0.755, 0.35),
      stroke(0.235, 0.605, 0.425, 0.585, 0.61, 0.57, 0.785, 0.565),
      stroke(0.495, 0.59, 0.505, 0.71, 0.5, 0.855),
      stroke(0.285, 0.745, 0.455, 0.725, 0.725, 0.71),
      stroke(0.115, 0.885, 0.335, 0.865, 0.545, 0.85, 0.735, 0.845, 0.89, 0.855)
    ])
  },
  {
    name: "平和",
    reading: "へいわ",
    meaning: "Peace",
    romaji: "heiwa",
    level: 5,
    ...verticalPair([
      // 平
      stroke(0.235, 0.195, 0.41, 0.18, 0.61, 0.165, 0.775, 0.16),
      stroke(0.225, 0.295, 0.285, 0.365, 0.33, 0.455),
      stroke(0.775, 0.265, 0.715, 0.36, 0.64, 0.445),
      stroke(0.105, 0.57, 0.315, 0.55, 0.565, 0.53, 0.765, 0.525, 0.9, 0.535),
      stroke(0.49, 0.18, 0.505, 0.355, 0.505, 0.55, 0.5, 0.76, 0.49, 0.905)
    ], [
      // 和
      stroke(0.46, 0.12, 0.38, 0.155, 0.26, 0.2, 0.13, 0.25),
      stroke(0.095, 0.41, 0.275, 0.39, 0.495, 0.37),
      stroke(0.315, 0.205, 0.325, 0.415, 0.32, 0.67, 0.31, 0.885),
      stroke(0.315, 0.405, 0.265, 0.515, 0.2, 0.615, 0.125, 0.7, 0.065, 0.755),
      stroke(0.34, 0.47, 0.415, 0.515, 0.495, 0.6),
      stroke(0.56, 0.305, 0.57, 0.49, 0.58, 0.765),
      stroke(0.575, 0.33, 0.715, 0.31, 0.885, 0.29, 0.865, 0.525, 0.845, 0.735),
      stroke(0.585, 0.705, 0.71, 0.695, 0.845, 0.685)
    ])
  },
  {
    name: "日本",
    reading: "にほん",
    meaning: "Japan",
    romaji: "Nihon",
    level: 5,
    ...verticalPair([
      // 日
      stroke(0.275, 0.18, 0.285, 0.37, 0.29, 0.61, 0.295, 0.86),
      stroke(0.29, 0.2, 0.5, 0.18, 0.73, 0.155, 0.72, 0.48, 0.71, 0.84),
      stroke(0.3, 0.5, 0.46, 0.49, 0.63, 0.47),
      stroke(0.3, 0.8, 0.5, 0.79, 0.7, 0.78)
    ], [
      // 本
      stroke(0.16, 0.345, 0.36, 0.325, 0.58, 0.31, 0.83, 0.295),
      stroke(0.49, 0.09, 0.505, 0.295, 0.505, 0.565, 0.5, 0.79, 0.49, 0.91),
      stroke(0.48, 0.335, 0.4, 0.47, 0.31, 0.585, 0.195, 0.69, 0.075, 0.77),
      stroke(0.52, 0.325, 0.605, 0.45, 0.705, 0.565, 0.81, 0.65, 0.925, 0.705),
      stroke(0.32, 0.715, 0.49, 0.695, 0.685, 0.685)
    ])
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
var share = icon('<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m-6 6 6 4"/>');
var chevron = icon('<path d="m8 4 8 8-8 8"/>');
var close = icon('<path d="m5 5 14 14M19 5 5 19"/>');
var text = (key) => `<span data-word="${key}"></span>`;
var closeButton = `<form method="dialog"><button class="dismiss" data-label="close">${close}</button></form>`;
var catalog = [...new Set(models.map((model) => model.level))].map((level) => `
  <section>
    <h3><small>0${level}</small><span data-level="${level}"></span></h3>
    <div class="tiles">${models.map((m, i) => m.level === level ? `<button data-index="${i}"><b lang="ja">${m.name}</b><span></span><small></small></button>` : "").join("")}</div>
  </section>`).join("");
var markup = `
<div class="space" lang="ja">
  <div class="stage">
    <header>
      <img class="name" draggable="false">
      <nav data-label="choose">
        <button class="previous" data-label="previous">${chevron}</button>
        <button class="choose" aria-haspopup="dialog">
          <b class="current" lang="ja"></b>
          <span class="topic"><small></small>${text("choose")}</span>${chevron}
        </button>
        <button class="forward" data-label="next">${chevron}</button>
      </nav>
      <div class="options">
        <button class="language" data-label="language">${text("language")}${text("short")}</button>
        <button class="help" data-label="help" aria-haspopup="dialog">${help}${text("help")}</button>
      </div>
    </header>
    <div class="desk">
      <div class="paper sample">
        <div class="sheet"><canvas class="model"></canvas></div>
        <span class="label" data-word="sample"></span>
        <span class="mobile-meaning" aria-hidden="true"></span>
        <i class="seal" aria-hidden="true"></i>
        <span class="caption"><span></span><span></span></span>
      </div>
      <div class="tools">
        <div class="practice">
          <button class="play">${play}<span></span></button>
          <button class="trace" role="switch" aria-checked="false"><i></i>${text("trace")}</button>
        </div>
        <div class="result" role="status" hidden>
          <div class="grade">${text("grade")}<b></b><small>%</small></div>
          <div class="feedback"><div class="parts"></div><span class="hint"></span></div>
        </div>
      </div>
      <div class="paper writing">
        <div class="sheet">
          <canvas class="ghost" aria-hidden="true" hidden></canvas>
          <canvas class="ink" data-label="paper"></canvas>
          <canvas class="active" aria-hidden="true"></canvas>
          <span class="prompt" data-word="prompt"></span>
          <span class="count"></span>
          <button class="imprint" data-label="seal" aria-pressed="false" hidden><img alt="" draggable="false"></button>
        </div>
        ${weight}${weight}
      </div>
      <div class="utensils" aria-hidden="true"><i class="brushes"></i><i class="suzuri"></i></div>
      <div class="actions">
        <div class="writing-tools">
          <button class="undo">${undo}${text("undo")}</button>
          <button class="clear">${clear}${text("clear")}</button>
          <button class="finish main">${text("finish")}${check}</button>
        </div>
        <div class="finished-tools" hidden>
          <button class="save">${save}${text("save")}</button>
          <button class="share">${share}${text("share")}</button>
          <button class="retry">${clear}${text("retry")}</button>
          <button class="next main">${text("next")}${next}</button>
        </div>
      </div>
    </div>
  </div>
  <dialog class="how" data-label="help">
    <h2 data-word="help"></h2>
    <p></p><p></p><p></p>
    <form method="dialog"><button class="main" data-word="close"></button></form>
  </dialog>
  <dialog class="catalog" data-label="choose">
    ${closeButton}
    <h2 data-word="choose"></h2>
    ${catalog}
  </dialog>
  <dialog class="sharing" data-label="shareTitle">
    ${closeButton}
    <h2 data-word="shareTitle"></h2>
    <img class="preview" alt="">
    <p data-word="shareTip"></p>
    <div class="fallback-actions">
      <button class="export main">${save}${text("save")}</button>
      <button class="copy" data-word="copy"></button>
    </div>
    <div class="copy-status" role="status"></div>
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
  let printTile;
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
      printTile = document.createElement("canvas");
      printTile.width = printTile.height = side;
      const fibres = printTile.getContext("2d");
      for (let i = 0; i < 3300; i++) {
        const x = noise() * side, y = noise() * side;
        const dx = (noise() - 0.5) * 18, dy = (noise() - 0.5) * 11;
        const bend = noise() * 3, width = 0.2 + noise() * 0.95;
        const light = noise() > 0.5;
        for (const dest of [ctx, fibres]) {
          dest.beginPath();
          dest.moveTo(x, y);
          dest.quadraticCurveTo(x + dx * 0.45, y + dy * 0.55 + bend, x + dx, y + dy);
          dest.lineWidth = width;
          dest.strokeStyle = light ? "#fffefa9e" : "#6c502812";
          dest.stroke();
        }
      }
    }
    return "url(" + tile.toDataURL() + ")";
  }
  surfaces = { felt: grain(true), paper: grain(false), paperTile: printTile };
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
.options {
  display: flex;
  align-items: center;
  justify-self: end;
  gap: clamp(14px, 2.2cqw, 32px);
}
.language {
  font: 500 1em/1.15 Georgia, var(--mincho);
  letter-spacing: .02em;
}
.language span:last-child {
  display: none;
}
nav {
  display: flex;
  align-items: center;
  gap: clamp(4px, 1cqw, 18px);
}
nav button {
  --d:clamp(47px,4.4cqw,62px);
  min-height: 44px;
  gap: .76em;
}
nav button > svg {
  width: 1.08em;
  height: 1.08em;
}
.previous,
.forward {
  width: 40px;
}
.previous svg {
  transform: rotate(180deg);
}
.current {
  width: var(--d);
  height: var(--d);
  display: grid;
  place-items: center;
  border-radius: 50%;
  font: 500 calc(var(--d) * .48)/1 var(--mincho);
  color: var(--milk);
  letter-spacing: 0;
  background:
    linear-gradient(
      145deg,
      #d54b2e,
      #ad311d);
  border: 1px solid #ef9971c9;
  box-shadow:
    0 2px 4px #0a151873,
    inset 0 0 0 3px var(--red),
    inset 0 0 0 4px #ffe7b34f;
}
.choose svg {
  transform: rotate(90deg);
  width: .86em;
  height: .86em;
}
.topic {
  display: grid;
  text-align: left;
  gap: .18em;
  line-height: 1.35;
}
.topic small {
  color: var(--gold);
  letter-spacing: .075em;
  font-size: .76em;
  font-variant-numeric: tabular-nums;
}
.mobile-meaning {
  display: none;
}
.caption {
  position: absolute;
  bottom: 6.2%;
  left: 21%;
  right: 21%;
  color: #665948;
  text-align: center;
  font-size: 4.2cqw;
  letter-spacing: .135em;
}
.space:lang(en) {
  font-family:
    Georgia,
    "Times New Roman",
    var(--mincho);
}
.space:lang(en) button,
.space:lang(en) .hint {
  letter-spacing: .005em;
}
.space:lang(en) .label {
  letter-spacing: .09em;
}
.space:lang(en) .caption {
  font-size: 4.8cqw;
  letter-spacing: .018em;
}
.space:lang(en) .count {
  letter-spacing: .035em;
}
.space:lang(en) h2 {
  letter-spacing: .03em;
}
.scored .desk {
  grid-template-areas: "sample writing implements" "tools actions actions";
}
.finished-tools button {
  min-height: 44px;
  padding-inline: .78em;
}
.finished-tools .save,
.finished-tools .share {
  border-radius: 4px;
  border: 1px solid #c7b18a88;
  background: #14232c57;
}
.finished-tools .save {
  color: #273336;
  background: var(--milk);
  border-color: var(--milk);
}
.finished-tools .save svg {
  color: #755d38;
}
.finished-tools .main {
  padding-inline: 1em;
}
.finished-tools .save:hover {
  background: #fff;
  color: #121c1d;
}
.finished-tools .share:hover {
  border-color: var(--gold);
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
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 64 64">%0A  <defs>%0A    <filter id="f">%0A      <feTurbulence type="fractalNoise" baseFrequency=".23" numOctaves="3" result="n" seed="3"/>%0A      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" xChannelSelector="R" yChannelSelector="G"/>%0A    </filter>%0A  </defs>%0A  <g filter="url(%23f)" fill="none" stroke="%23c7432b" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">%0A    <path d="M4 5 60 4 59 59 5 60Z"/>%0A    <path d="M15 13H49V25H15M11 19H53M32 10V36M15 31H49M11 37H53M15 42H49V54H15ZM16 48H48" stroke-width="3.45"/>%0A  </g>%0A</svg>%0A') center / contain no-repeat;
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
.how button {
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
  .tiles button[aria-pressed=false]:hover {
    background: #c59c5522;
    color: #922815;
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
  .desk,
  .scored .desk {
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
  .desk,
  .scored .desk {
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
dialog {
  max-height: min(94dvh, 980px);
  overscroll-behavior: contain;
}
dialog .dismiss {
  position: absolute;
  right: 10px;
  top: 9px;
  width: 44px;
  margin: 0;
}
.dismiss svg,
.copy {
  color: #433326;
}
.dismiss:hover svg,
.copy:hover {
  color: #923920;
}
.catalog {
  width: min(690px, 95vw);
  padding: 23px clamp(16px, 4vw, 34px) 30px;
}
.catalog h2,
.sharing h2 {
  font-size: 1.29em;
  margin-bottom: 12px;
}
.catalog h3 {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
  font-weight: 600;
  margin: 13px 0 6px;
  line-height: 1.5;
  color: #5d5141;
}
.catalog h3::after {
  content: "";
  height: 1px;
  background: #a794704d;
  flex: 1;
}
.catalog h3 small {
  font: normal 14px Georgia, serif;
  color: #af3924;
}
.tiles {
  display: grid;
  gap: 7px;
  grid-template-columns: repeat(6, minmax(0, 1fr));
}
.tiles button {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 14px;
  line-height: 1.2;
  letter-spacing: 0;
  min-height: 80px;
  padding: 7px 0;
  border-radius: 3px;
  border: 1px solid #b8a8887a;
  background: #fffdf474;
}
.tiles b {
  font: 500 28px/1.25 var(--mincho);
}
.tiles small {
  font-size: .84em;
  opacity: .82;
}
.tiles button[aria-pressed=true] {
  background: var(--red);
  color: var(--milk);
  border-color: #aa311a;
  box-shadow: inset 0 0 0 3px var(--red), inset 0 0 0 4px #ffd79e75;
}
dialog button:focus-visible {
  outline-color: #a14426;
  outline-offset: 1px;
}
.sharing {
  width: min(440px, 94vw);
  padding: 22px;
}
.sharing .preview {
  display: block;
  width: min(60%, 31dvh);
  margin: 10px auto 18px;
  box-shadow: 0 2px 7px #241a1133;
  user-select: auto;
  -webkit-user-select: auto;
  -webkit-touch-callout: default;
}
.sharing p {
  font-size: 15px;
  line-height: 1.6;
  margin: 10px auto;
}
.fallback-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}
.fallback-actions button {
  margin: 0;
  padding: .6em .95em;
  font-size: 15px;
}
.copy-status {
  font-size: 14px;
  text-align: center;
}
@media (max-width: 550px) {
  .catalog {
    padding: 15px;
  }
  .tiles {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }
  .tiles button {
    padding: 7px 2px;
    font-size: 13px;
    min-height: 65px;
    display: grid;
    grid-template-columns: 40% 60%;
    gap: 1px 0;
  }
  .tiles b {
    grid-row: 1/3;
    font-size: 23px;
  }
  .tiles span {
    align-self: end;
  }
  .tiles small {
    align-self: start;
  }
  .space:lang(en) .tiles button {
    display: flex;
    flex-direction: column;
    font-size: 13px;
  }
  .space:lang(en) .tiles button span,
  .space:lang(en) .tiles button small {
    align-self: center;
  }
  .sharing {
    padding: 18px 12px;
  }
  .fallback-actions {
    gap: 6px;
  }
  .fallback-actions button {
    padding: .5em .6em;
    font-size: 14px;
  }
}
@container controls (max-width:565px) {
  .finished-tools {
    gap: 5px;
    font-size: clamp(12px, 3.5cqw, 15px);
  }
  .finished-tools button,
  .finished-tools .main {
    padding: .32em .56em;
    flex: 1 1 auto;
    gap: .24em;
    letter-spacing: 0;
  }
}
@container controls (max-width:454px) {
  .finished-tools {
    font-size: clamp(11px, 3.55cqw, 14px);
    gap: 3px;
  }
  .finished-tools button,
  .finished-tools .main {
    flex-direction: column;
    padding: .18em .36em;
    line-height: 1.3;
    gap: .19em;
    min-height: 44px;
  }
  .finished-tools .next {
    flex-direction: column-reverse;
  }
  .finished-tools .main svg,
  .finished-tools .retry svg,
  .finished-tools .next svg {
    display: block;
    width: 1.35em;
    height: 1.35em;
  }
  .finished-tools .main {
    font-size: inherit;
  }
}
@container board (max-width:960px) or (max-height:640px) {
  .help span {
    display: none;
  }
  .options {
    gap: 14px;
  }
  nav {
    gap: 2px;
  }
  nav button {
    gap: .52em;
  }
  .previous,
  .forward {
    width: 32px;
  }
  .language {
    font-size: 15px;
  }
  .name {
    max-width: min(100%, 136px);
  }
}
@container board (max-width:559px) or ((max-width:970px) and (max-aspect-ratio:4/5)) {
  header {
    grid-template-columns: 1fr auto 1fr;
    gap: 5%;
  }
  nav {
    gap: 0;
  }
  .choose {
    gap: .34em;
  }
  .choose svg {
    width: .8em;
  }
  nav .previous,
  nav .forward,
  .topic,
  .language span:first-child {
    display: none;
  }
  .language span:last-child {
    display: inline;
  }
  .options {
    gap: clamp(6px, 2.8cqw, 18px);
  }
  .language {
    font-size: 15px;
    min-width: 32px;
  }
  .language:lang(ja) {
    font-size: 13px;
  }
  .help {
    min-width: 30px;
  }
  .space:lang(en) .sample .seal {
    left: 5%;
    width: 10%;
  }
  .sample .caption,
  .space:lang(en) .sample .caption {
    bottom: 3%;
    left: 16%;
    right: 2%;
    font-size: clamp(9px, 9.65cqw, 15px);
    letter-spacing: 0;
    line-height: 1.17;
  }
  .sample .caption {
    left: 25%;
    right: 8%;
  }
  .space:lang(en) .label,
  .space:lang(en) .caption span:first-child {
    display: none;
  }
  .space:lang(en) .mobile-meaning {
    display: block;
    position: absolute;
    top: 3%;
    width: 100%;
    text-align: center;
    color: #584837;
    font-size: clamp(11px, 13cqw, 16px);
    line-height: 1.15;
  }
  .space:lang(en) .sample .caption {
    font-size: clamp(11px, 12cqw, 16px);
    left: 14%;
    right: 12%;
  }
  .space:lang(en) .practice {
    font-size: clamp(14px, 10.5cqw, 17px);
  }
  .space:lang(en) .result {
    font-size: clamp(12px, 10cqw, 16px);
  }
  .space:lang(en) .hint {
    text-align: left;
    font-size: .95em;
    line-height: 1.25;
  }
  .space:lang(en) .writing-tools {
    font-size: clamp(14px, 4.8cqw, 17px);
  }
  .space:lang(en) .count {
    font-size: max(12px, 4cqw);
  }
}
@container board (min-width:355px) and (min-height:665px) and ((max-width:559px) or ((max-width:970px) and (max-aspect-ratio:4/5))) {
  header {
    gap: 2%;
    grid-template-columns: minmax(0, 1fr) auto auto;
  }
  .topic {
    display: block;
    font-size: clamp(12px, 3.2cqw, 16px);
    letter-spacing: 0;
  }
  .topic small {
    display: none;
  }
  .name {
    width: min(96%, 26cqw);
  }
}
@container board (max-height:513px) and (min-width:560px) {
  .topic,
  .help span {
    display: none;
  }
  .choose {
    flex-direction: column;
    gap: 1.3cqh;
  }
  .choose svg {
    position: absolute;
    margin-left: calc(var(--d) + 24px);
    width: 12px;
  }
  .language span:first-child {
    display: none;
  }
  .language span:last-child {
    display: inline;
  }
  .language {
    min-width: 36px;
    font-size: 14px;
  }
  .language:lang(ja) {
    font-size: 12px;
  }
  .previous,
  .forward {
    min-height: 33px;
  }
  .previous svg {
    transform: rotate(-90deg);
  }
  .forward svg {
    transform: rotate(90deg);
  }
  .options {
    gap: 1.4cqw;
  }
  .help {
    min-width: 30px;
  }
  .finished-tools button,
  .finished-tools .main {
    min-height: min(10.5cqh, 42px);
    font-size: clamp(11px, 1.6cqw, 14px);
    padding: .18em .25em;
    letter-spacing: 0;
  }
  .finished-tools .save svg {
    display: none;
  }
  .caption,
  .space:lang(en) .caption {
    font-size: clamp(11px, 5.7cqw, 15px);
  }
}
.pair .current {
  font-size: calc(var(--d) * .36);
  writing-mode: vertical-rl;
}
.pair .label {
  top: 1.5%;
}
.pair .caption {
  bottom: 1.5%;
}
.pair .model {
  width: 90%;
  height: 90%;
  left: 5%;
  top: 5%;
}
.pair .result {
  gap: .85em;
}
.pair .hint {
  font-size: .8em;
}
.parts {
  color: var(--gold);
  font-size: .87em;
  white-space: nowrap;
}
.parts:empty {
  display: none;
}
.imprint {
  position: absolute;
  left: 7.7%;
  bottom: 8.66%;
  z-index: 3;
  width: 7.8%;
  min-height: 0;
  aspect-ratio: 1;
  transform: rotate(-3.1deg);
  mix-blend-mode: multiply;
}
.imprint img {
  display: block;
  width: 100%;
  height: 100%;
}
.imprint::before {
  content: "";
  position: absolute;
  width: max(44px, 115%);
  height: max(44px, 115%);
}
.imprint[aria-pressed=false] {
  outline: 1px dashed #ab897b;
}
.imprint[aria-pressed=false] img {
  opacity: .18;
}
.imprint:focus-visible {
  outline-color: var(--red);
}
@container board (max-width:559px) or ((max-width:970px) and (max-aspect-ratio:4/5)) {
  .pair .model {
    width: 82%;
    height: 82%;
    left: 9%;
    top: 9%;
  }
  .pair .result {
    gap: .3em;
  }
  .space.pair .hint {
    font-size: .83em;
  }
  .tiles button b {
    white-space: nowrap;
  }
}
@media (max-width: 550px) {
  .tiles button b {
    font-size: 20px;
  }
  .space:lang(ja) .tiles button:nth-child(n+4) b {
    font-size: 17px;
  }
  .space:lang(ja) .tiles button span {
    font-size: 11px;
  }
}
@container board (max-height:513px) and (min-width:560px) {
  .pair .result {
    gap: 2px;
  }
  .feedback {
    text-align: center;
  }
  .parts {
    font-size: .78em;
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
function paintStroke(ctx, stroke2, seed, brushScale, live = false) {
  const path = prepare(stroke2, { seed, live, scale: brushScale });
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
function mount(container, { character = "木", language = "ja", seal = true, onResult, onLanguageChange } = {}) {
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
  $(".imprint img").src = seal_default;
  const space = $(".space");
  const { felt, paper, paperTile } = texture();
  space.style.setProperty("--felt", felt);
  space.style.setProperty("--paper", paper);
  container.append(host);
  const tabs = [...root.querySelectorAll("[data-index]")];
  const pad = $(".ink");
  const ink = surface(pad);
  const sample2 = surface($(".model"));
  const ghost = surface($(".ghost"));
  const overlay = surface($(".active"));
  const dialog = $(".how");
  const catalog2 = $(".catalog");
  const sharing = $(".sharing");
  let words, picture, pending, brushScale, demoIndex;
  let exportError = false, disposed = false;
  const demoInk = surface(document.createElement("canvas"));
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
    $(".save").disabled = $(".share").disabled = !picture;
    $(".imprint").hidden = !done;
    $(".imprint").setAttribute("aria-pressed", String(seal));
    $(".imprint").title = words.seal;
    $(".count").textContent = strokes.length + " / " + words.strokeCount(model.paths.length);
    space.classList.toggle("scored", done);
    $(".writing").classList.toggle("done", done);
    $(".undo").disabled = $(".clear").disabled = $(".finish").disabled = blank || Boolean(active);
    $(".trace").setAttribute("aria-checked", String(tracing));
    $(".play").setAttribute("aria-pressed", String(Boolean(demoFrame)));
    $(".play span").textContent = demoFrame ? words.playback(demoIndex) : words.play;
    if (result) {
      $(".grade b").textContent = result.percent;
      $(".parts").textContent = result.perCharacter?.map((p) => p.character + " " + p.percent + "%").join("　") || "";
      $(".hint").textContent = exportError ? words.exportFailed : result.hint;
    }
  }
  function describe() {
    $(".current").textContent = model.name;
    space.classList.toggle("pair", Boolean(model.counts));
    const subtitle = caption(model, language);
    $(".mobile-meaning").textContent = model.meaning;
    $(".caption span:first-child").textContent = language === "en" ? model.meaning + " · " : "";
    $(".caption span:last-child").textContent = language === "en" ? model.romaji : model.reading;
    $(".model").setAttribute("aria-label", [words.sample, model.name, subtitle].join(" · "));
    $(".topic small").textContent = words.levels[model.level - 1] + " · " + (models.indexOf(model) + 1) + "/" + models.length;
    $(".choose").setAttribute("aria-label", [words.choose, model.name, subtitle, $(".topic small").textContent].join(" · "));
    for (const [i, tab] of tabs.entries()) tab.setAttribute("aria-pressed", String(models[i] === model));
  }
  function setLanguage(next2) {
    if (next2 !== "ja" && next2 !== "en") throw new RangeError("Unsupported language");
    language = next2;
    words = labels[language];
    space.lang = language;
    $(".name").alt = words.title;
    $(".language").lang = language === "ja" ? "en" : "ja";
    for (const el of root.querySelectorAll("[data-word]")) el.textContent = words[el.dataset.word];
    for (const el of root.querySelectorAll("[data-label]")) el.setAttribute("aria-label", words[el.dataset.label]);
    for (const el of root.querySelectorAll("[data-level]")) el.textContent = words.levels[el.dataset.level - 1];
    root.querySelectorAll(".how p").forEach((el, i) => {
      el.textContent = words.instructions[i];
    });
    for (const [i, tab] of tabs.entries()) {
      const item = models[i];
      tab.querySelector("span").textContent = language === "en" ? item.meaning : item.reading;
      tab.querySelector("small").textContent = language === "en" ? item.romaji : words.strokeCount(item.paths.length);
      tab.title = caption(item, language) + " · " + words.strokeCount(item.paths.length);
    }
    if (result) result = { ...result, ...scoreModel(model, strokes, language) };
    describe();
    update();
    onLanguageChange?.(language);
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
    demoIndex = 1;
    wipe(demoInk);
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
      while (completed < i) paint(demoInk, reference[completed++]);
      sample2.save();
      sample2.resetTransform();
      sample2.drawImage(demoInk.canvas, 0, 0);
      sample2.restore();
      paint(sample2, current, { progress });
      const p = current[Math.floor(progress * (current.length - 1))];
      sample2.beginPath();
      sample2.arc(p.x, p.y, 18, 0, 2 * Math.PI);
      sample2.fillStyle = "#d04929";
      sample2.fill();
      sample2.strokeStyle = "#fff4de";
      sample2.lineWidth = 4;
      sample2.stroke();
      if (i + 1 !== demoIndex) {
        demoIndex = i + 1;
        $(".play span").textContent = words.playback(demoIndex);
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
      overlay.save();
      if (model.counts) {
        overlay.translate(500, 500);
        overlay.scale(0.98, 1.37);
        overlay.translate(-500, -500);
      }
      paint(overlay, ring, { progress: 1 - (1 - t) ** 1.54, mark: true });
      overlay.restore();
      if (t < 1) ringFrame = requestAnimationFrame(draw);
    }
    draw(start);
  }
  function renderArtwork() {
    picture?.dispose();
    picture = null;
    exportError = false;
    const stamped = seal;
    const task = pending = Promise.resolve(pending).then(async () => {
      if (task !== pending || disposed || !result) return;
      try {
        const image = await artwork((ctx) => {
          strokes.forEach((s, i) => paintStroke(ctx, s, i + 1, brushScale));
        }, paperTile, stamped ? $(".imprint img") : null);
        if (task !== pending || !result || disposed) return image.dispose();
        picture = image;
      } catch {
        if (task !== pending || !result || disposed) return;
        exportError = true;
      }
      update();
    });
    update();
  }
  function finish() {
    if (active || result || !strokes.length) return;
    stopDemo();
    const assessment = scoreModel(model, strokes, language);
    result = {
      ...assessment,
      character: model.name,
      strokeCount: strokes.length,
      passed: assessment.percent >= 60,
      traced: strokes.some((stroke2) => stroke2[0].guided)
    };
    renderArtwork();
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
    if (active) paintStroke(overlay, active.points, strokes.length + 1, brushScale, true);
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
      paintStroke(ink, active.points, strokes.length, brushScale);
    }
    release();
    update();
  }
  function reset() {
    release();
    cancelAnimationFrame(ringFrame);
    stopDemo();
    strokes.length = 0;
    picture?.dispose();
    result = picture = null;
    exportError = false;
    sharing.close();
    $(".preview").removeAttribute("src");
    wipe(ink);
    wipe(overlay);
    update();
  }
  function select(name) {
    model = lookup(name);
    describe();
    brushScale = model.counts ? 0.49 : Math.max(0.48, 1 - Math.max(0, model.paths.length - 4) * 0.078);
    wipe(ghost);
    reference = model.paths.map((s, i) => prepare(s, { seed: i + 1, scale: brushScale }));
    for (const path of reference) paint(ghost, path);
    reset();
  }
  function filename() {
    return (language === "ja" ? "書の間-" : "Shodo-") + model.name + ".png";
  }
  async function shareArt() {
    const image = picture;
    if (!image || await image.share(filename()) || image !== picture || !host.isConnected) return;
    $(".preview").src = image.data;
    $(".preview").alt = model.name + " · " + caption(model, language);
    $(".copy").hidden = !(globalThis.ClipboardItem && navigator.clipboard?.write);
    $(".copy-status").textContent = "";
    if (!sharing.open) sharing.showModal();
  }
  $(".copy").onclick = async () => {
    try {
      await picture.copy();
      $(".copy-status").textContent = words.copied;
    } catch {
      $(".copy-status").textContent = words.copyError;
    }
  };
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
    strokes.forEach((s, i) => paintStroke(ink, s, i + 1, brushScale));
    update();
  };
  $(".clear").onclick = $(".retry").onclick = reset;
  $(".finish").onclick = finish;
  $(".save").onclick = $(".export").onclick = () => picture?.download(filename());
  $(".share").onclick = shareArt;
  $(".imprint").onclick = () => {
    if (!result) return;
    seal = !seal;
    renderArtwork();
  };
  $(".language").onclick = () => setLanguage(language === "ja" ? "en" : "ja");
  $(".choose").onclick = () => {
    stopDemo();
    update();
    catalog2.showModal();
    const current = tabs[models.indexOf(model)];
    current.focus({ preventScroll: true });
    current.scrollIntoView({ block: "nearest" });
  };
  $(".previous").onclick = () => select(models[(models.indexOf(model) + models.length - 1) % models.length].name);
  $(".forward").onclick = $(".next").onclick = () => select(models[(models.indexOf(model) + 1) % models.length].name);
  tabs.forEach((btn, i) => {
    btn.onclick = () => {
      catalog2.close();
      if (models[i] !== model) select(models[i].name);
    };
  });
  setLanguage(language);
  select(character);
  return {
    reset,
    select,
    setLanguage,
    destroy() {
      release();
      cancelAnimationFrame(demoFrame);
      cancelAnimationFrame(ringFrame);
      dialog.close();
      catalog2.close();
      sharing.close();
      picture?.dispose();
      disposed = true;
      picture = pending = null;
      host.remove();
    }
  };
}
export {
  models,
  mount,
  score,
  scoreModel
};

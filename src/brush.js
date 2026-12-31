// All geometry is in thousandths of the square, independent of screen size.
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Interpolate with a continuous slope between pressure changes. At a
// crest the tuft stops spreading, but elsewhere it keeps its momentum.
function envelope(stops, t) {
  for (let i = 2; i < stops.length; i += 2) {
    if (t > stops[i]) continue;
    const span = stops[i] - stops[i - 2];
    const x = (t - stops[i - 2]) / span;
    const a = stops[i - 1], b = stops[i + 1];
    if (stops === widths.mark) return mix(a, b, smooth(x));
    const slope = (b - a) / span;
    const join = v => v * slope > 0 ? 2 * v * slope / (v + slope) : 0;
    const left = i === 2 ? slope : join((a - stops[i - 3]) / (stops[i - 2] - stops[i - 4]));
    const right = i + 2 === stops.length ? slope : join((stops[i + 3] - b) / (stops[i + 2] - stops[i]));
    return mix(a, b, smooth(x)) + span * x * (1 - x) * mix(left, -right, x);
  }
  return stops.at(-1);
}

// The direction determines the shape of the stop or the sweeping finish.
const widths = {
  across: [0, 6, .071, 70, .19, 63, .46, 53, .8, 62, .94, 81, .978, 71, 1, 30],
  down: [0, 8, .047, 97, .14, 77, .38, 73, .74, 79, .89, 75, .96, 52, 1, 2],
  stop: [0, 9, .055, 96, .15, 74, .4, 72, .76, 76, .94, 84, .984, 67, 1, 37],
  left: [0, 26, .073, 85, .26, 84, .46, 73, .69, 46, .91, 12, 1, .6],
  right: [0, 6, .12, 39, .43, 68, .64, 92, .723, 99, .765, 88, .89, 39, 1, .5],
  dot: [0, 6, .18, 40, .52, 76, .77, 84, .92, 66, 1, 19],
  mark: [0, 3, .05, 16, .25, 21, .45, 13, .76, 19, .9, 14, 1, .6]
};

function nibType(input, entry = false) {
  const end = entry ? input[Math.ceil((input.length - 1) * .16)] : input.at(-1);
  const previous = entry ? input[0] : input[Math.floor((input.length - 1) * .77)];
  const dx = end.x - previous.x, dy = end.y - previous.y;
  if (Math.abs(dy) < Math.abs(dx) * (entry && dy < 0 ? .72 : .32)) return "across";
  if (Math.abs(dx) < Math.abs(dy) * .29) return "down";
  return dx < 0 ? "left" : "right";
}

// Interpolate along arc length to keep the grain, taper and filtering
// consistent for sparse pointer events and high-frequency pen input alike.
function sample(points, scale, mark) {
  if (points.length === 0) return [];
  const input = [];
  for (const p of points) {
    const previous = input.at(-1);
    const d = previous ? distance(previous, p) : 0;
    if (previous && d < .0005) continue;
    input.push({ ...p, d: (previous?.d || 0) + d });
  }
  const len = input.at(-1).d;
  if (len < .006) return [];
  const steps = clamp(Math.ceil(len * 250), 12, 1100);
  const path = [];
  for (let i = 0, j = 1; i <= steps; i++) {
    const t = i / steps;
    while (j < input.length - 1 && input[j].d < len * t) j++;
    const a = input[j - 1], b = input[j];
    const f = (len * t - a.d) / (b.d - a.d);
    path.push({
      x: mix(a.x, b.x, f) * 1000, y: mix(a.y, b.y, f) * 1000, t,
      time: mix(a.time, b.time, f), pressure: mix(a.pressure, b.pressure, f)
    });
  }
  // A flexible tuft smooths hand tremors without snapping to the guide.
  const radius = mark ? clamp(Math.round(steps * .049 / len), 1, 13)
    : clamp(Math.round(steps * .095 * scale / len), 4, 24);
  const limits = new Array(path.length).fill(radius);
  for (let pass = 0; pass < 2; pass++) {
    const copy = path.slice();
    if (!mark && pass === 1) {
      // Limit the smoothing window near a deliberate fold. Ramp it back
      // up by one sample at a time so the outline has no abrupt offsets.
      const half = Math.min(radius, 11);
      for (let i = half; i + half <= steps; i++) {
        const p = copy[i], a = copy[i - half], b = copy[i + half];
        if (distance(a, b) < .84 * (distance(a, p) + distance(p, b))) limits[i] = 4;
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

export function prepare(points, { live = false, mark = false, seed = 1, scale = 1 } = {}) {
  // Width, the contact patch and the bristle lag all scale together. The
  // writing trajectory stays in the same coordinate system as scoring.
  scale = mark || !Number.isFinite(scale) ? 1 : clamp(scale, .35, 1.6);
  const path = sample(points, scale, mark);
  if (!path.length) return [];
  const length = path.reduce((l, p, i) => i ? l + distance(p, path[i - 1]) : 0, 0);
  const type = mark ? "mark" : nibType(path);
  // Judge a compact dot by its whole motion. A tiny tail wobble shouldn't
  // convert the mark into a long sweep or a square stop.
  const run = path.at(-1).x - path[0].x, drop = path.at(-1).y - path[0].y;
  const dot = !mark && length < 285 * scale && run > .23 * length && drop > .27 * length;
  const profile = dot ? widths.dot : type === "down" && length < 650 ? widths.stop : widths[type];
  // Upward flicks can follow a long downstroke or the foot of a horizontal
  // stroke. Use the last change of direction to determine the length of a hook.
  let hook = -1;
  if (!mark && length > 70 * scale) {
    const end = path.at(-1);
    for (let j = path.length - 2; j > path.length * .65; j--) {
      if (path[j].y > end.y + Math.max(12 * scale, .3 * distance(path[j], end))
          && path[j].y >= path[j - 1].y) {
        hook = path[j].t;
        break;
      }
    }
  }
  const entryWidth = widths[nibType(path, true)];
  const reach = dot ? Math.ceil(path.length * .24) : 3;
  let velocity = 1, force = 1;
  return path.map((p, i) => {
    const back = path[Math.max(0, i - reach)], ahead = path[Math.min(path.length - 1, i + reach)];
    const span = distance(back, ahead) || 1;
    const dx = (ahead.x - back.x) / span, dy = (ahead.y - back.y) / span;
    const elapsed = ahead.time - back.time;
    if (elapsed > 0) velocity = mix(velocity, clamp(span / elapsed, .25, 3.4), .13);
    if (p.pressure > 0) force = mix(force, .65 + p.pressure * .72, .2);
    const speed = clamp(1.14 - velocity * .14, .76, 1.12);
    const t = p.t;
    const lean = .59 * (dx * dx - dy * dy) - .13 * Math.sin(8 * t + seed);
    const body = 50 + 19 * dy * dy;
    const flow = mark || dot ? 1 : smooth(clamp((t - .23) / .23));
    let finalWidth = mix(envelope(entryWidth, t), envelope(profile, t), flow);
    if (hook > 0) {
      const phase = (t - hook) / (1 - hook);
      const shaft = mix(envelope(entryWidth, t), body, flow);
      const pivot = mix(shaft, 80, smooth(clamp((t - hook + .085) / .085)));
      finalWidth = phase <= 0 ? pivot : 80 * (1 - phase) ** 1.27 + .4;
    }
    const contact = clamp(length / ((dot ? 80 : 175) * scale));
    const width = mark ? finalWidth : mix(body * .78, Math.max(live ? 6 : 0, finalWidth), contact);
    const wave = mark ? 1 + .027 * Math.sin(19 * t + seed) + .011 * Math.sin(53 * t - seed)
      : 1 + .024 * Math.sin(12 * t + seed) + .009 * Math.sin(34 * t - seed);
    const r = width * .5 * speed * force * wave * scale * clamp(Math.sqrt(length / (115 * scale)), .44, 1);
    const entry = mark ? 0 : (1 - smooth(clamp(t * length / (40 * scale)))) * scale * contact;
    // In a rightward sweep a loaded tuft flattens and then slides out
    // sideways. This leans the bottom edge into a heel before the fine tip.
    const sweep = !dot && hook < 0 && type === "right";
    const plant = sweep ? smooth(clamp((t - .43) / .30)) : 0;
    const lift = sweep ? clamp((t - .73) / .27) : 0;
    // Deposit a little ink where a folded stroke pivots. A ribbon alone
    // can cross itself there and leave a tiny white hole in the join.
    const turn = !mark && !dot && i >= reach && i < path.length - reach
      && span < .985 * (distance(back, p) + distance(p, ahead));
    return {
      x: p.x - 17 * entry + 17 * lift * scale,
      y: p.y - 14 * entry + (13 * plant - 15 * lift - 12 * lift * lift) * scale,
      nx: (-dy + dx * lean - .26 * plant) * r,
      ny: (dx + dy * lean - .11 * plant) * r,
      dry: clamp(t * .65 + .13 * velocity + .08 * Math.sin(t * 15 + seed)),
      pool: turn ? r * 1.04 : 0,
      t, seed
    };
  });
}

// Variable-width ribbons share the brush's changing cross section. Outer hairs
// wander further than the saturated core and lift independently at the tip.
function ribbon(ctx, path, from, to, offset, width, rough, phase, color, taperTo = 0) {
  if (to <= from) return;
  ctx.beginPath();
  for (let side = -1; side <= 1; side += 2) {
    for (let i = side < 0 ? from : to; i >= from && i <= to; i -= side) {
      const p = path[i];
      const noise = Math.sin(i * .092 + phase) * .48 + Math.sin(i * .38 + 2 * phase) * .23
        + Math.sin(i * 2.7 + phase + side * 4) * .29;
      // A separated tuft peels out of the solid stroke and fades back
      // in. Its width must stay fixed while the stroke-order demo advances.
      const f = taperTo ? (i - from) / (taperTo - from) : 0;
      const spread = taperTo ? width * 4 * f * (1 - f) : width;
      const u = offset + side * spread * (1 + rough * .4 * noise)
        + rough * noise * (.64 + p.dry);
      ctx.lineTo(p.x + p.nx * u, p.y + p.ny * u);
    }
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// A loaded brush lays down saturated ink, then the diluted wash at the
// very edge of a bundle shows through. Use a single gradient for the base.
function wash(ctx, path) {
  const first = path[0], end = path.at(-1);
  if (distance(first, end) < 60) return "#191916";
  const gradient = ctx.createLinearGradient(first.x, first.y, end.x, end.y);
  gradient.addColorStop(0, "#121312");
  gradient.addColorStop(.25, "#191918");
  gradient.addColorStop(.55 + .11 * Math.sin(first.seed), "#242423");
  gradient.addColorStop(.84, end.dry > .89 ? "#383632" : "#252622");
  gradient.addColorStop(1, "#191a18");
  return gradient;
}

export function paint(ctx, path, { progress = 1, live = false, mark = false } = {}) {
  if (!path.length) return;
  const last = path.length - 1;
  const stop = Math.floor(last * clamp(progress));
  const seed = path[0].seed;
  const edge = mark ? "#c8341630" : "#37312526";
  const dark = mark ? "#d43e1ee8" : wash(ctx, path);
  ribbon(ctx, path, 0, stop, 0, mark ? 1.055 : 1.032, mark ? .048 : .054, seed, edge);
  ribbon(ctx, path, 0, stop, 0, .978, mark ? .035 : .055, seed, dark);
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
    // A loaded brush is darker at the root. A broad uneven wash and a few
    // loose bristles are cheap enough to show even before pointer release.
    ribbon(ctx, path, 0, stop, -.1, .84, .084, seed + 1, "#0405055e");
    ribbon(ctx, path, 0, stop, .09, .84, .098, seed + 2, "#05070964", last);
    ribbon(ctx, path, 0, stop, -.97, .028, .043, seed + 3, "#141418ae");
    ribbon(ctx, path, 0, stop, .98, .023, .045, seed + 4, "#141418a4");
  }
  if (live) return;
  const random = i => {
    const n = Math.sin(699 * i + seed * 101) * 31415;
    return n - Math.floor(n);
  };
  for (let i = 0; i < (mark ? 68 : 24); i++) {
    const u = random(i) * 2 - 1;
    const white = i % 3 !== 0;
    const x = random(i * 3.3);
    const from = Math.floor(last * x * .83);
    const end = Math.min(last, Math.ceil(last * (x * .83 + random(i * 6) * .45 + .09)));
    const color = white ? "rgba(255,246,221," + (.013 + .045 * x) + ")" : "#0503053a";
    ribbon(ctx, path, from, Math.min(stop, end), u, .004 + random(i * 5) * .045,
      .033, i, color, mark ? 0 : end);
  }
  for (let i = 1; i <= 28; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const u = side * (mark ? .94 + random(i) * .22 : .95 + random(i) ** 2 * .14);
    const start = Math.floor(last * random(i * 3.7) * .82);
    const end = Math.min(last, start + Math.ceil(last * (.15 + random(i * 2.1) * .45)));
    ribbon(ctx, path, start, Math.min(stop, end), u, .007 + .014 * random(i * 8),
      .044, i, mark ? "#d3422088" : "#161615a8", mark ? 0 : end);
  }
  if (!mark) {
    // A small bundle splits as ink runs out. Each pale hair follows the same
    // changing cross-section, but runs out at a different point on the paper.
    for (let group = 1; group <= 2; group++) {
      const u = (random(group * 19) > .5 ? 1 : -1) * (.44 + .46 * random(group * 5));
      const start = .23 + random(group * 13) * .47;
      for (let hair = 0; hair < 5; hair++) {
        const id = group * 11 + hair;
        const a = Math.floor(last * (start + random(id) * .11));
        const b = Math.min(last, a + Math.ceil(last * (.14 + random(id * 6) * .21)));
        const opacity = (.025 + .42 * path[a].dry ** 2) * (.33 + .78 * random(id * 7));
        ribbon(ctx, path, a, Math.min(stop, b), u + (hair - 2) * .048, .006 + .02 * random(id * 3),
          .017, group, "rgba(255,250,233," + opacity + ")", b);
      }
    }
    // Short bleeds along the grain of the paper, strongest at contact.
    for (let i = 0; i < 20; i++) {
      const a = Math.floor(last * random(i + 4) * .93);
      const b = Math.min(last, a + 3 + Math.floor(random(i + 7) * 6));
      ribbon(ctx, path, a, Math.min(stop, b), i % 2 ? 1 : -1, .05, .105, i, "#22180921", b);
    }
  }
  // Broken lines of untouched paper between the hairs, aligned with travel.
  for (let i = 1; i <= 21; i++) {
    const u = (i % 2 === 0 ? -1 : 1) * (.46 + random(i) * .54);
    const start = Math.floor(last * (.37 + .59 * random(i * 4)));
    const end = Math.min(last, start + Math.ceil(last * (.06 + random(i * 2.1) * .25)));
    const alpha = (.08 + .6 * path[start].dry * Math.abs(u)) * (mark ? 1 : .64);
    ribbon(ctx, path, start, Math.min(stop, end), u, .007 + random(i * 6) * .012, .012, i,
      "rgba(255,249,227," + alpha + ")", mark ? 0 : end);
  }
}

export function circle() {
  const path = [];
  for (let i = 0; i <= 240; i++) {
    const a = -.78 + 6.93 * i / 240;
    const radius = .456 + .012 * Math.sin(3 * a) + .01 * Math.cos(5 * a) - .035 * Math.max(0, (i - 206) / 34);
    path.push({ x: .498 + radius * Math.cos(a), y: .511 + (radius - .002) * Math.sin(a) });
  }
  return prepare(path, { mark: true });
}

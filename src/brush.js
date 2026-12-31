// All geometry is in thousandths of the square, independent of screen size.
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function envelope(stops, t) {
  for (let i = 2; i < stops.length; i += 2) {
    if (t <= stops[i]) {
      return mix(stops[i - 1], stops[i + 1], smooth((t - stops[i - 2]) / (stops[i] - stops[i - 2])));
    }
  }
  return stops.at(-1);
}

// The direction determines the shape of the stop or the sweeping finish.
const widths = {
  across: [0, 10, .047, 61, .14, 49, .46, 39, .72, 43, .85, 52, .938, 77, .99, 60, 1, 42],
  down: [0, 12, .038, 93, .115, 73, .35, 64, .74, 70, .88, 67, .94, 53, .981, 28, 1, 2],
  stop: [0, 12, .056, 90, .13, 67, .35, 63, .71, 67, .91, 74, .971, 64, 1, 37],
  left: [0, 32, .067, 81, .24, 78, .42, 69, .65, 49, .79, 31, .95, 9, 1, .6],
  right: [0, 6, .14, 36, .42, 55, .63, 74, .775, 94, .81, 91, .92, 30, 1, .5],
  dot: [0, 6, .18, 30, .48, 60, .77, 81, .93, 71, 1, 25],
  mark: [0, 3, .05, 16, .25, 21, .45, 13, .76, 19, .9, 14, 1, .6]
};

function nibType(input) {
  const end = input.at(-1), previous = input[Math.floor((input.length - 1) * .77)];
  const dx = end.x - previous.x, dy = end.y - previous.y;
  if (Math.abs(dy) < Math.abs(dx) * .32) return "across";
  if (Math.abs(dx) < Math.abs(dy) * .29) return "down";
  return dx < 0 ? "left" : "right";
}

// Interpolate along arc length to keep the grain, taper and filtering
// consistent for sparse pointer events and high-frequency pen input alike.
function sample(points, scale) {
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
  for (let pass = 0; pass < 2; pass++) {
    const copy = path.slice();
    const radius = clamp(Math.round(steps * .049 * scale / len), 1, 13);
    for (let i = 1; i < steps; i++) {
      const p = copy[i];
      let x = p.x, y = p.y;
      // Leave hard turns (such as the corner in 山) intact.
      let r = Math.min(i, steps - i, radius);
      if (distance(copy[i - r], copy[i + r]) < .87 * 2 * r * len * 1000 / steps) r = Math.min(r, 4);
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
  const path = sample(points, scale);
  if (!path.length) return [];
  const length = path.reduce((l, p, i) => i ? l + distance(p, path[i - 1]) : 0, 0);
  const type = mark ? "mark" : nibType(path);
  const dot = !mark && type === "right" && length < 230 * scale;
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
  const entryWidth = widths[nibType(path.slice(0, Math.max(3, Math.ceil(path.length * .16))))];
  let velocity = 1, force = 1;
  return path.map((p, i) => {
    const back = path[Math.max(0, i - 3)], ahead = path[Math.min(path.length - 1, i + 3)];
    const span = distance(back, ahead) || 1;
    const dx = (ahead.x - back.x) / span, dy = (ahead.y - back.y) / span;
    const elapsed = ahead.time - back.time;
    if (elapsed > 0) velocity = mix(velocity, clamp(span / elapsed, .25, 3.4), .13);
    if (p.pressure > 0) force = mix(force, .65 + p.pressure * .72, .2);
    const speed = clamp(1.14 - velocity * .14, .76, 1.12);
    const t = p.t;
    const lean = .59 * (dx * dx - dy * dy) - .13 * Math.sin(8 * t + seed);
    // Until lift-off use distance from contact to form the entry.
    const body = 50 + 19 * dy * dy;
    const flow = mark || dot ? 1 : smooth(clamp((t - .23) / .23));
    let finalWidth = mix(envelope(entryWidth, t), envelope(profile, t), flow);
    if (hook > 0) {
      const phase = (t - hook) / (1 - hook);
      const shaft = mix(envelope(entryWidth, t), body, flow);
      const pivot = mix(shaft, 80, smooth(clamp((t - hook + .085) / .085)));
      finalWidth = phase <= 0 ? pivot : 80 * (1 - phase) ** 1.6 + .4;
    }
    const contact = clamp(length / ((dot ? 80 : 175) * scale));
    const width = mark ? finalWidth : mix(body * .78, Math.max(live ? 6 : 0, finalWidth), contact);
    const wave = 1 + .027 * Math.sin(19 * t + seed) + .011 * Math.sin(53 * t - seed);
    const r = width * .5 * speed * force * wave * scale * clamp(Math.sqrt(length / (115 * scale)), .44, 1);
    const entry = mark ? 0 : (1 - smooth(clamp(t * length / (40 * scale)))) * scale * contact;
    const lift = !dot && hook < 0 && type === "right" ? smooth(clamp((t - .72) / .28)) * scale : 0;
    // Deposit a little ink where a folded stroke pivots. A ribbon alone
    // can cross itself there and leave a tiny white hole in the join.
    const turn = !mark && i >= 3 && i < path.length - 3
      && span < .958 * (distance(back, p) + distance(p, ahead));
    return {
      x: p.x - 17 * entry + 10 * lift, y: p.y - 14 * entry - 18 * lift,
      nx: (-dy + dx * lean - .39 * lift / scale) * r,
      ny: (dx + dy * lean - .14 * lift / scale) * r,
      dry: clamp(t * .65 + .13 * velocity + .08 * Math.sin(t * 15 + seed)),
      pool: turn ? r * 1.04 : 0,
      t, seed
    };
  });
}

// Variable-width ribbons share the brush's changing cross section. Outer hairs
// wander further than the saturated core and lift independently at the tip.
function ribbon(ctx, path, from, to, offset, width, rough, phase, color) {
  if (to <= from) return;
  ctx.beginPath();
  for (let side = -1; side <= 1; side += 2) {
    for (let i = side < 0 ? from : to; i >= from && i <= to; i -= side) {
      const p = path[i];
      const noise = Math.sin(i * .092 + phase) * .48 + Math.sin(i * .38 + 2 * phase) * .23
        + Math.sin(i * 2.7 + phase + side * 4) * .29;
      const u = offset + side * width * (1 + rough * .4 * noise)
        + rough * noise * (.64 + p.dry);
      ctx.lineTo(p.x + p.nx * u, p.y + p.ny * u);
    }
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function paint(ctx, path, { progress = 1, live = false, mark = false } = {}) {
  if (!path.length) return;
  const last = path.length - 1;
  const stop = Math.floor(last * clamp(progress));
  const seed = path[0].seed;
  const edge = mark ? "#c8341630" : "#37312526";
  const dark = mark ? "#d43e1ee8" : "#191918";
  ribbon(ctx, path, 0, stop, 0, 1.055, .048, seed, edge);
  ribbon(ctx, path, 0, stop, 0, .978, .035, seed, dark);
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
    ribbon(ctx, path, 0, stop, -.14, .81, .07, seed + 1, "#04050574");
    ribbon(ctx, path, 0, Math.min(stop, Math.ceil(last * .42)), .19, .76, .088, seed + 2, "#08070a58");
    ribbon(ctx, path, 0, stop, -.97, .028, .043, seed + 3, "#141418ae");
    ribbon(ctx, path, 0, stop, .98, .023, .045, seed + 4, "#141418a4");
  }
  if (live) return;
  const random = i => {
    const n = Math.sin(699 * i + seed * 101) * 31415;
    return n - Math.floor(n);
  };
  for (let i = 0; i < (mark ? 68 : 36); i++) {
    const u = random(i) * 2 - 1;
    const white = i % 3 !== 0;
    const x = random(i * 3.3);
    const from = Math.floor(last * x * .83);
    const end = Math.min(stop, Math.ceil(last * (x * .83 + random(i * 6) * .45 + .09)));
    const color = white ? "rgba(255,246,221," + (.013 + .045 * x) + ")" : "#0503053a";
    ribbon(ctx, path, from, end, u, .004 + random(i * 5) * .045, .033, i, color);
  }
  for (let i = 1; i <= 28; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const u = side * (.94 + random(i) * (mark ? .22 : .17));
    const start = Math.floor(last * random(i * 3.7) * .82);
    const end = Math.min(stop, start + Math.ceil(last * (.15 + random(i * 2.1) * .45)));
    ribbon(ctx, path, start, end, u, .007 + .014 * random(i * 8), .044, i, mark ? "#d3422088" : "#16161599");
  }
  if (!mark) {
    // A small bundle splits as ink runs out. Each pale hair follows the same
    // changing cross-section, but runs out at a different point on the paper.
    for (let group = 1; group <= 3; group++) {
      const u = (random(group * 19) > .5 ? 1 : -1) * (.26 + .62 * random(group * 5));
      const start = .36 + random(group * 13) * .38;
      for (let hair = 0; hair < 5; hair++) {
        const id = group * 11 + hair;
        const a = Math.floor(last * (start + random(id) * .11));
        const b = Math.min(stop, a + Math.ceil(last * (.11 + random(id * 6) * .29)));
        const opacity = (.035 + .65 * path[a].dry ** 2) * (.45 + .68 * random(id * 7));
        ribbon(ctx, path, a, b, u + (hair - 2) * .048, .006 + .014 * random(id * 3),
          .009, group, "rgba(255,250,233," + opacity + ")");
      }
    }
    // Short bleeds along the grain of the paper, strongest at contact.
    for (let i = 0; i < 20; i++) {
      const a = Math.floor(last * random(i + 4) * .93);
      const b = Math.min(stop, a + 2 + Math.floor(random(i + 7) * 7));
      ribbon(ctx, path, a, b, i % 2 ? 1 : -1, .042, .126, i, "#22180924");
    }
  }
  // Broken lines of untouched paper between the hairs, aligned with travel.
  for (let i = 1; i <= 21; i++) {
    const u = (i % 2 === 0 ? -1 : 1) * (.46 + random(i) * .54);
    const start = Math.floor(last * (.37 + .59 * random(i * 4)));
    const end = Math.min(stop, start + Math.ceil(last * (.06 + random(i * 2.1) * .25)));
    ribbon(ctx, path, start, end, u, .007 + random(i * 6) * .012, .012, i,
      "rgba(255,249,227," + (.08 + .6 * path[start].dry * Math.abs(u)) + ")");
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

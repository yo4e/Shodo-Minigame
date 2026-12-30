import title from "./title.svg";
import { prepare, paint, circle } from "./brush.js";
import { score } from "./score.js";
import { models } from "./models.js";
import { markup } from "./view.js";
import { texture } from "./paper.js";
import styles from "./style.css";

export { score, models };

// 243 × 334 mm at five pixels per millimetre. A square centred in the
// sheet keeps the brush, reference, scoring and red circle undistorted.
const sheetWidth = 1215;
const sheetHeight = 1670;
const scale = sheetWidth / 1000;
const margin = (sheetHeight - sheetWidth) / 2;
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
const limit = n => Math.max(0, Math.min(1, n));

function paintStroke(ctx, stroke, seed, live = false) {
  const path = prepare(stroke, { seed, live });
  if (path.length) {
    paint(ctx, path, { live });
  } else {
    const { x, y } = stroke[0];
    ctx.beginPath();
    ctx.ellipse(x * 1000, y * 1000, 18, 13, .65, 0, Math.PI * 2);
    ctx.fillStyle = "#181818";
    ctx.fill();
  }
}

/** Mount an isolated practice desk into a sized container. No global listeners. */
export function mount(container, { character = "木", onResult } = {}) {
  function lookup(name) {
    const m = models.find(item => item.name === name);
    if (!m) throw new RangeError("Unknown shodo character: " + name);
    return m;
  }
  let model = lookup(character);
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "open" });
  const $ = selector => root.querySelector(selector);
  root.innerHTML = "<style>" + styles + "</style>" + markup;
  $(".name").src = title;
  const space = $(".space");
  const { felt, paper } = texture();
  space.style.setProperty("--felt", felt);
  space.style.setProperty("--paper", paper);
  container.append(host);

  const tabs = [...root.querySelectorAll("[data-index]")];
  const pad = $(".ink");
  const ink = surface(pad);
  const sample = surface($(".model"));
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
    for (const [i, tab] of tabs.entries()) tab.setAttribute("aria-pressed", String(model === models[i]));
    $(".model").setAttribute("aria-label", "お手本 " + model.name + "（" + model.reading + "）");
    if (result) {
      $(".grade b").textContent = result.percent;
      $(".hint").textContent = result.hint;
    }
  }

  function stopDemo() {
    cancelAnimationFrame(demoFrame);
    demoFrame = null;
    wipe(sample);
    sample.save();
    sample.resetTransform();
    sample.drawImage(ghost.canvas, 0, 0);
    sample.restore();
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
    wipe(sample);
    function frame(time) {
      const position = Math.max(0, time - start) / period;
      const i = Math.floor(position);
      if (i >= reference.length) {
        stopDemo();
        update();
        return;
      }
      const progress = limit((position - i) / .82);
      const current = reference[i];
      wipe(sample);
      for (let k = 0; k < i; k++) paint(sample, reference[k]);
      paint(sample, current, { progress });
      const p = current[Math.floor(progress * (current.length - 1))];
      sample.beginPath();
      sample.arc(p.x, p.y, 18, 0, 2 * Math.PI);
      sample.fillStyle = "#d04929";
      sample.fill();
      sample.strokeStyle = "#fff4de";
      sample.lineWidth = 4;
      sample.stroke();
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
    result = { ...assessment, character: model.name, strokeCount: strokes.length,
      passed: assessment.percent >= 60, traced: strokes.some(stroke => stroke[0].guided) };
    update();
    if (result.passed) animateRing();
    const detail = result;
    container.dispatchEvent(new CustomEvent("shodo:result", { bubbles: true, composed: true, detail }));
    onResult?.(detail);
  }

  function point(e, box) {
    return {
      x: limit((e.clientX - box.left) / box.width),
      y: .5 + (limit((e.clientY - box.top) / box.height) - .5) * sheetHeight / sheetWidth,
      time: e.timeStamp,
      pressure: e.pointerType === "pen" && e.pressure > 0 ? e.pressure : undefined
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
      const next = point(event, box);
      const prev = path.at(-1);
      if (Math.hypot(next.x - prev.x, next.y - prev.y) < .002) continue;
      path.push(next);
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

  // Ignore accidental second-hand button presses during an active stroke.
  root.addEventListener("click", e => {
    if (active) e.stopPropagation();
  }, true);
  pad.addEventListener("pointerdown", startStroke);
  pad.addEventListener("pointermove", addPoints);
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    pad.addEventListener(type, endStroke);
  }
  pad.addEventListener("contextmenu", e => e.preventDefault());
  $(".help").onclick = () => { stopDemo(); update(); dialog.showModal(); };
  $(".play").onclick = showDemo;
  $(".trace").onclick = () => { tracing = !tracing; update(); };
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
  tabs.forEach((btn, i) => {
    btn.onclick = () => { if (models[i] !== model) select(models[i].name); };
  });

  select(character);
  return {
    reset, select,
    destroy() {
      release();
      cancelAnimationFrame(demoFrame);
      cancelAnimationFrame(ringFrame);
      dialog.close();
      host.remove();
    }
  };
}

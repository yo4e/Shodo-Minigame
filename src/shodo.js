import { labels, caption } from "./language.js";
import { artwork } from "./artwork.js";
import sealImage from "./seal.svg";
import title from "./title.svg";
import { prepare, paint, circle } from "./brush.js";
import { score, scoreModel } from "./score.js";
import { models } from "./models.js";
import { markup } from "./view.js";
import { texture } from "./paper.js";
import styles from "./style.css";

export { score, scoreModel, models };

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

function paintStroke(ctx, stroke, seed, brushScale, live = false) {
  const path = prepare(stroke, { seed, live, scale: brushScale });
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
export function mount(container, { character = "木", language = "ja", seal = true, onResult, onLanguageChange } = {}) {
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
  $(".imprint img").src = sealImage;
  const space = $(".space");
  const { felt, paper, paperTile } = texture();
  space.style.setProperty("--felt", felt);
  space.style.setProperty("--paper", paper);
  container.append(host);

  const tabs = [...root.querySelectorAll("[data-index]")];
  const pad = $(".ink");
  const ink = surface(pad);
  const sample = surface($(".model"));
  const ghost = surface($(".ghost"));
  const overlay = surface($(".active"));
  const dialog = $(".how");
  const catalog = $(".catalog");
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
      $(".parts").textContent = result.perCharacter?.map(p => p.character + " " + p.percent + "%").join("　") || "";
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

  function setLanguage(next) {
    if (next !== "ja" && next !== "en") throw new RangeError("Unsupported language");
    language = next;
    words = labels[language];
    space.lang = language;
    $(".name").alt = words.title;
    $(".language").lang = language === "ja" ? "en" : "ja";
    for (const el of root.querySelectorAll("[data-word]")) el.textContent = words[el.dataset.word];
    for (const el of root.querySelectorAll("[data-label]")) el.setAttribute("aria-label", words[el.dataset.label]);
    for (const el of root.querySelectorAll("[data-level]")) el.textContent = words.levels[el.dataset.level - 1];
    root.querySelectorAll(".how p").forEach((el,i) => { el.textContent = words.instructions[i]; });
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
    demoIndex = 1;
    wipe(demoInk);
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
      while (completed < i) paint(demoInk, reference[completed++]);
      sample.save();
      sample.resetTransform();
      sample.drawImage(demoInk.canvas, 0, 0);
      sample.restore();
      paint(sample, current, { progress });
      const p = current[Math.floor(progress * (current.length - 1))];
      sample.beginPath();
      sample.arc(p.x, p.y, 18, 0, 2 * Math.PI);
      sample.fillStyle = "#d04929";
      sample.fill();
      sample.strokeStyle = "#fff4de";
      sample.lineWidth = 4;
      sample.stroke();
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
        overlay.scale(.98, 1.37);
        overlay.translate(-500, -500);
      }
      paint(overlay, ring, { progress: 1 - (1 - t) ** 1.54, mark: true });
      overlay.restore();
      if (t < 1) ringFrame = requestAnimationFrame(draw);
    }
    draw(start);
  }

  // Serialise print jobs so rapid retries never hold multiple full-size
  // canvases. Coalesce seal toggles while the previous PNG is encoding.
  function renderArtwork() {
    picture?.dispose();
    picture = null;
    exportError = false;
    const stamped = seal;
    const task = pending = Promise.resolve(pending).then(async () => {
      if (task !== pending || disposed || !result) return;
      try {
        const image = await artwork(ctx => {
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
    result = { ...assessment, character: model.name, strokeCount: strokes.length,
      passed: assessment.percent >= 60, traced: strokes.some(stroke => stroke[0].guided) };
    renderArtwork();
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
    brushScale = model.counts ? .49 : Math.max(.48, 1 - Math.max(0, model.paths.length - 4) * .078);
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
    catalog.showModal();
    const current = tabs[models.indexOf(model)];
    current.focus({ preventScroll: true });
    current.scrollIntoView({ block: "nearest" });
  };
  $(".previous").onclick = () => select(models[(models.indexOf(model) + models.length - 1) % models.length].name);
  $(".forward").onclick = $(".next").onclick = () => select(models[(models.indexOf(model) + 1) % models.length].name);
  tabs.forEach((btn, i) => {
    btn.onclick = () => { catalog.close(); if (models[i] !== model) select(models[i].name); };
  });

  setLanguage(language);
  select(character);
  return {
    reset, select, setLanguage,
    destroy() {
      release();
      cancelAnimationFrame(demoFrame);
      cancelAnimationFrame(ringFrame);
      dialog.close();
      catalog.close();
      sharing.close();
      picture?.dispose();
      disposed = true;
      picture = pending = null;
      host.remove();
    }
  };
}

import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { mkdir, readFile } from "node:fs/promises";
import { models } from "../src/models.js";

const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH }
  : { channel: "chrome" });
const url = pathToFileURL(process.cwd() + "/index.html").href;
const errors = [];
const paths = name => models.find(m => m.name === name).paths;
const tile = name => '[data-index="' + models.findIndex(m => m.name === name) + '"]';
await mkdir("artifacts", { recursive: true });

async function desk(width, height, touch) {
  const page = await browser.newPage({
    offline: true, viewport: { width, height }, hasTouch: touch,
    isMobile: touch, deviceScaleFactor: touch ? 2 : 1
  });
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
  page.setDefaultTimeout(7000);
  await page.goto(url);
  await page.evaluate(() => {
    window.results = [];
    document.addEventListener("shodo:result", e => window.results.push(e.detail));
  });
  const $ = selector => page.locator(selector);
  const tap = selector => touch ? $(selector).tap() : $(selector).click();
  const cdp = await page.context().newCDPSession(page);
  const send = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
  async function stroke(points) {
    const box = await $(".ink").boundingBox();
    // Model space is a square centered vertically on the portrait sheet.
    const xy = points.map(p => ({
      x: box.x + box.width * p.x,
      y: box.y + box.height / 2 + box.width * (p.y - 0.5)
    }));
    const start = xy[0];
    if (touch) {
      await send("touchStart", [start]);
      for (const p of xy.slice(1)) await send("touchMove", [p]);
      await send("touchEnd", []);
    } else {
      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      for (const p of xy.slice(1)) await page.mouse.move(p.x, p.y, { steps: 4 });
      await page.mouse.up();
    }
  }
  const write = async paths => { for (const path of paths) await stroke(path); };
  const grade = async () => {
    await tap(".finish");
    await $(".grade").waitFor();
    const detail = await page.evaluate(() => window.results.at(-1));
    assert.equal(await $(".grade b").textContent(), String(detail.percent));
    console.log(touch ? "touch" : "mouse", detail.character, detail.strokeCount, detail.percent, detail.hint);
    return detail;
  };
  const screenshot = name => page.screenshot({ path: "artifacts/" + name + ".png" });
  const pixels = (selector, color) => $(selector).evaluate((el, c) => {
    const d = el.getContext("2d").getImageData(0,0,el.width,el.height).data;
    let hits = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i+3] > 160 && (c === "red" ? d[i] > 155 && d[i+1] < 120 : d[i] < 70)) hits++;
    }
    return hits;
  }, color);
  const choose = async name => {
    await tap(".choose");
    await tap(tile(name));
    assert.equal(await $(".current").textContent(), name);
  };
  return { page, $, tap, stroke, write, grade, screenshot, pixels, send, choose };
}

async function desktop() {
  const { page, $, tap, stroke, write, grade, screenshot, pixels, choose } = await desk(1440, 900, false);
  assert.equal(await $(".current").textContent(), "一");
  assert.equal(await $("[data-index]").count(), 30);
  await tap(".previous");
  assert.equal(await $(".current").textContent(), "日本");
  await tap(".forward");
  await choose("木");
  const tree = paths("木");
  assert(await $(".finish").isDisabled());
  assert(await $(".name").evaluate(el => el.naturalWidth > 0));
  // The lower paper margin is writable, beyond y = 1 in model space.
  await stroke([{ x: 0.44, y: 1.09 }, { x: 0.56, y: 1.09 }]);
  assert(await $(".ink").evaluate(el => {
    const x = Math.floor(el.width / 2);
    const y = Math.floor(el.height / 2 + 0.59 * el.width);
    return el.getContext("2d").getImageData(x, y, 1, 1).data[3] > 160;
  }), "Expected ink in the bottom margin");
  await tap(".undo");
  assert.equal(await pixels(".ink"), 0);
  assert(await $(".finish").isDisabled());
  await screenshot("Shodo-Desk");
  await tap(".help");
  await tap(".how button");
  await tap(".play");
  await page.waitForFunction(() => document.querySelector("main div").shadowRoot
    .querySelector(".play").getAttribute("aria-pressed") === "false");
  await tap(".trace");
  assert(await $(".ghost").isVisible());
  await stroke(tree[0]);
  const ink = await pixels(".ink");
  assert(ink > 5000);
  await tap(".language");
  assert.equal(await $(".space").getAttribute("lang"), "en");
  assert.equal(await $(".caption").textContent(), "Tree · ki");
  await tap(".choose");
  assert.deepEqual(await $("[data-index]").evaluateAll(buttons => buttons.map(b =>
    [b.querySelector("b").textContent, b.querySelector("span").textContent, b.querySelector("small").textContent])),
    models.map(m => [m.name, m.meaning, m.romaji]));
  await screenshot("Kanji-English");
  await tap(tile("木"));
  await tap(".language");
  assert.equal(await pixels(".ink"), ink);
  await tap(".undo");
  assert.equal(await pixels(".ink"), 0);
  await stroke(tree[0]);
  await tap(".clear");
  assert(await $(".finish").isDisabled());
  await tap(".trace");
  // Deliberately imperfect coordinates make the screenshot an actual practice run.
  const freehand = [
    [[.19,.36],[.27,.36],[.44,.35],[.55,.34],[.68,.325],[.78,.31]],
    [[.48,.15],[.49,.22],[.50,.4],[.50,.66],[.49,.81],[.48,.89]],
    [[.48,.38],[.44,.46],[.39,.55],[.32,.63],[.235,.70],[.105,.775]],
    [[.535,.375],[.58,.46],[.65,.56],[.72,.63],[.79,.685],[.9,.725]]
  ].map(s => s.map(([x,y]) => ({x,y})));
  await write(freehand);
  const result = await grade();
  assert(result.percent > 75 && result.percent < 100);
  assert.equal(result.traced, false);
  await page.waitForTimeout(820);
  assert(await pixels(".active", "red") > 20000);
  await screenshot("Shodo-Result");
  await page.screenshot({path: "artifacts/desk.jpg", quality: 87});
  assert.equal(await $(".imprint").getAttribute("aria-pressed"), "true");
  const print = page.waitForEvent("download");
  await tap(".save");
  const artwork = await print;
  await artwork.saveAs("artifacts/Shodo-Tree.png");
  const withSeal = await readFile(await artwork.path());
  assert.deepEqual([withSeal.readUInt32BE(16), withSeal.readUInt32BE(20)], [2916, 4008]);
  await tap(".imprint");
  assert.equal(await $(".imprint").getAttribute("aria-pressed"), "false");
  const saved = page.waitForEvent("download");
  await tap(".save");
  const file = await saved;
  assert.equal(file.suggestedFilename(), "書の間-木.png");
  const png = await readFile(await file.path());
  assert(png.length > 15000);
  assert(!withSeal.equals(png));
  assert.equal(png.toString("ascii", 12, 16), "IHDR");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [2916, 4008]);
  await tap(".language");
  assert.equal(await $(".grade b").textContent(), String(result.percent));
  assert.match(await $(".hint").textContent(), /[A-Za-z]/);
  assert.equal(await page.evaluate(() => window.results.length), 1);
  await screenshot("Shodo-English");
  // Intercept the platform boundary. No OS dialog, clipboard write or external recipient.
  await page.evaluate(() => {
    const stub = (key, value) => Object.defineProperty(navigator, key, { configurable: true, value });
    stub("canShare", ({files}) => files[0]?.type === "image/png");
    stub("share", async ({files}) => {
      const [file] = files;
      window.sharedFile = file;
      window.shared = [file.name, file.type, file.size];
    });
    stub("clipboard", { write: async ([item]) => { window.copied = (await item.getType("image/png")).size; } });
  });
  await tap(".share");
  assert.deepEqual(await page.evaluate(() => window.shared), ["Shodo-木.png", "image/png", png.length]);
  assert(await $(".sharing").isHidden());
  await page.evaluate(() => Object.defineProperty(navigator, "share", {
    value: async () => { throw new DOMException("Cancelled", "AbortError"); }
  }));
  await tap(".share");
  assert(await $(".sharing").isHidden());
  await page.evaluate(() => Object.defineProperty(navigator, "canShare", { value: () => false }));
  await tap(".share");
  await $(".sharing").waitFor();
  const info = await $(".preview").evaluate(async el => {
    await el.decode();
    const canvas = document.createElement("canvas");
    canvas.width = el.naturalWidth;
    canvas.height = el.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(el, 0, 0);
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let dark = 0, red = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] < 70) dark++;
      if (d[i] > 155 && d[i+1] < 120) red++;
    }
    const preview = new Uint8Array(await (await fetch(el.src)).arrayBuffer());
    const shared = new Uint8Array(await window.sharedFile.arrayBuffer());
    const sameFile = preview.length === shared.length && preview.every((v, i) => v === shared[i]);
    return [canvas.width, canvas.height, dark > 5000, red, sameFile];
  });
  assert.deepEqual(info, [2916, 4008, true, 0, true]);
  await tap(".copy");
  await page.waitForFunction(() => window.copied);
  assert.equal(await page.evaluate(() => window.copied), png.length);
  const fallback = page.waitForEvent("download");
  await tap(".export");
  const english = await fallback;
  assert.equal(english.suggestedFilename(), "Shodo-木.png");
  assert((await readFile(await english.path())).equals(png));
  await tap(".sharing .dismiss");
  await tap(".language");
  assert.equal(await $(".hint").textContent(), result.hint);
  await tap(".retry");
  await write(tree.slice(0, -1));
  assert.equal((await grade()).passed, false);
  assert.equal(await pixels(".active", "red"), 0);
  await tap(".retry");
  await write([...tree, tree[0]]);
  assert.equal((await grade()).passed, false);
  await tap(".retry");
  await write([tree[1], tree[0], ...tree.slice(2)]);
  assert.equal((await grade()).passed, false);
  await tap(".next");
  assert.equal(await $(".current").textContent(), "天");
  await choose("川");
  await write(paths("川"));
  assert.equal((await grade()).percent, 100);
  await tap(".next");
  await write(paths("山"));
  assert.equal((await grade()).percent, 100);
  await tap(".next");
  assert.equal(await $(".current").textContent(), "木");
  await page.close();
}

async function mobile() {
  const { page, $, tap, stroke, write, grade, screenshot, pixels, send, choose } = await desk(390, 844, true);
  await choose("木");
  await tap(".trace");
  await send("touchStart", [{x:150,y:460}]);
  await send("touchCancel", []);
  assert(await $(".finish").isDisabled());
  await write(paths("木"));
  const result = await grade();
  assert(result.traced && result.percent >= 99, JSON.stringify(result));
  await page.waitForTimeout(810);
  assert(await pixels(".active", "red") > 20000);
  await screenshot("Shodo-Touch");
  await tap(".language");
  assert(await $(".mobile-meaning").isVisible());
  assert.equal(await $(".mobile-meaning").textContent(), "Tree");
  await choose("山");
  await stroke(paths("山")[0]);
  await page.setViewportSize({ width: 844, height: 390 });
  assert(await pixels(".ink") > 5000);
  await write(paths("山").slice(1));
  assert((await grade()).percent >= 99);
  await choose("春");
  await write(paths("春"));
  assert((await grade()).percent >= 99);
  await page.waitForTimeout(810);
  await screenshot("Shodo-Landscape");
  await tap(".next");
  assert.equal(await $(".current").textContent(), "侍");
  await page.setViewportSize({ width: 390, height: 844 });
  await choose("希望");
  await write(paths("希望"));
  const both = await grade();
  assert.equal(both.perCharacter.length, 2);
  assert(both.perCharacter.every(part => part.percent >= 95));
  assert.match(await $(".parts").textContent(), /希.*望/);
  const saved = page.waitForEvent("download");
  await tap(".save");
  await (await saved).saveAs("artifacts/Shodo-Hope.png");
  await page.waitForTimeout(800);
  await screenshot("Shodo-Pair");
  await choose("日本");
  await write(paths("日本"));
  assert((await grade()).percent >= 95);
  await tap(".next");
  assert.equal(await $(".current").textContent(), "一");
  await page.close();
}

async function layouts() {
  const { page, $, tap, grade } = await desk(1440,900,false);
  await tap(".previous");
  for (const state of ["ja", "en", "enResult", "jaResult"]) {
    if (state === "en" || state === "jaResult") await tap(".language");
    if (state === "enResult") {
      await tap(".ink");
      await grade();
    }
    for (const [width,height] of [[320,568],[360,640],[375,667],[390,844],[430,932],[568,320],
      [667,375],[844,390],[915,412],[600,600],[700,720],[768,1024],[1024,768],[1280,720],[1440,900]]) {
      await page.setViewportSize({width,height});
      const status = await $(".space").evaluate(el => {
        const pad = el.querySelector(".ink").getBoundingClientRect();
        const controls = [...el.querySelectorAll(".stage button, .parts, .hint")].map(b => b.getBoundingClientRect())
          .filter(b => b.width && b.height);
        return {
          overflow: [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight],
          clipped: controls.some(r => r.x < 0 || r.y < 0 || r.right > el.clientWidth + .5 || r.bottom > el.clientHeight + .5),
          pad: Math.round(pad.width)
        };
      });
      for (const selector of [".paper.sample", ".paper.writing"]) {
        const box = await $(selector).boundingBox();
        assert(box && box.width > 0 && box.height > 0, selector + " must be visible");
        assert(Math.abs(box.width - box.height * 243 / 334) <= 1,
          `${width}x${height} ${selector} expected 243:334, saw ${box.width}x${box.height}`);
      }
      if (status.clipped || Math.max(...status.overflow) > 1) errors.push([state, width, height, status]);
    }
    console.log(state, "checked 15 layouts");
  }
  await page.close();
}

async function embed() {
  const page = await browser.newPage({ viewport: { width: 1250, height: 800 } });
  page.on("pageerror", e => errors.push(e.message));
  await page.route("https://shodo.test/**", async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/shodo.js") return route.fulfill({ path: "dist/shodo.js", contentType: "text/javascript" });
    if (path === "/practice") return route.fulfill({ path: "index.html", contentType: "text/html" });
    return route.fulfill({ contentType: "text/html", body: `
      <!doctype html><meta charset="utf-8">
      <section style="width:710px;height:650px;float:left"></section>
      <iframe title="書道" width="390" height="710" src="/practice?kanji=木&lang=en"></iframe>
      <script type="module">
        import { mount } from "./shodo.js";
        const host = document.querySelector("section");
        host.addEventListener("shodo:result", event => { window.heard = event.detail; });
        window.game = mount(host, {character:"山", onResult: data => {window.data = data;}});
      </script>
    ` });
  });
  await page.goto("https://shodo.test/");
  const game = page.locator("section");
  assert.equal(await game.locator(".current").textContent(), "山");
  await game.locator(".ink").click();
  await game.locator(".finish").click();
  const [heard, data] = await page.evaluate(() => [window.heard, window.data]);
  assert.deepEqual(heard, data);
  assert.equal(data.percent, 0);
  assert.equal(data.character, "山");
  await page.evaluate(() => { window.game.reset(); window.game.select("川"); window.game.setLanguage("en"); });
  assert.equal(await game.locator(".current").textContent(), "川");
  assert.equal(await game.locator(".caption").textContent(), "River · kawa");
  await game.locator(".play").click();
  await page.evaluate(() => window.game.destroy());
  assert.equal(await game.locator(".ink").count(), 0);
  const frame = page.frameLocator("iframe");
  assert.equal(await frame.locator(".current").textContent(), "木");
  assert.equal(await frame.locator(".caption").textContent(), "Tree · ki");
  await frame.locator(".ink").click();
  await frame.locator(".finish").click();
  assert.equal(await frame.locator(".grade b").textContent(), "0");
  console.log("ES module API and independent iframe OK");
  await page.close();
}

try {
  await Promise.all([desktop(), mobile(), layouts(), embed()]);
  assert.deepEqual(errors, []);
  console.log("Offline browser checks passed");
} finally {
  await browser.close();
}

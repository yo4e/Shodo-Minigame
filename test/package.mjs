import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const zip = resolve(`artifacts/Shodo-Minigame-v${version}.zip`);
const tgz = resolve(`artifacts/yo4e-shodo-minigame-${version}.tgz`);
const temp = mkdtempSync(join(tmpdir(), "shodo-package-"));
const unpacked = join(temp, "standalone");
const installed = join(temp, "node_modules/@yo4e/shodo-minigame");

function checkArchives() {
  // Inspect both manifests before extracting or installing anything.
  execFileSync("python3", ["-I", "-c", `
import sys, tarfile, zipfile, stat
required = {"docs/desk.jpg", "index.html", "dist/shodo.js", "README.md", "README.en.md", "LICENSE",
            "THIRD_PARTY.md", "examples/iframe.html", "examples/module.html"}

def check(files, prefix, expected):
    names = {prefix + path for path in expected}
    missing = names - set(files)
    extra = set(files) - names - {prefix + "CHANGELOG.md"}
    if missing or extra or len(files) != len(set(files)):
        raise ValueError(f"Missing {missing}, unexpected {extra}, or duplicate entries")

with zipfile.ZipFile(sys.argv[1]) as z, tarfile.open(sys.argv[2], "r:gz") as t:
    for f in z.infolist():
        if stat.S_ISLNK(f.external_attr >> 16) or (f.is_dir() and f.filename not in {"dist/", "examples/", "docs/"}):
            raise ValueError(f.filename)
    for f in t.getmembers():
        if not f.isfile() and not (f.isdir() and f.name in {"package", "package/dist", "package/examples", "package/docs"}):
            raise ValueError(f.name)
    check([f.filename for f in z.infolist() if not f.is_dir()], "", required)
    check([f.name for f in t.getmembers() if f.isfile()], "package/", required | {"package.json"})
    z.extractall(sys.argv[3])
`, zip, tgz, unpacked], { stdio: "inherit" });
}

function install() {
  writeFileSync(join(temp, "package.json"), '{"private":true,"type":"module"}');
  execFileSync("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund",
    "--no-update-notifier", tgz], { cwd: temp, stdio: "inherit" });
  const pkg = JSON.parse(readFileSync(join(installed, "package.json"), "utf8"));
  assert.equal(pkg.name, "@yo4e/shodo-minigame");
  assert.equal(pkg.version, version);
  execFileSync(process.execPath, ["--input-type=module", "-e", `
    import assert from "node:assert/strict";
    import { mount, models, score, scoreModel } from "@yo4e/shodo-minigame";
    assert.equal(import.meta.resolve("@yo4e/shodo-minigame"), process.argv[1]);
    assert.equal(typeof mount, "function");
    assert.equal(models.length, 30);
    assert.equal(score(models[0].paths, models[0].paths).percent, 100);
    assert.equal(scoreModel(models.at(-1), models.at(-1).paths).percent, 100);
  `, pathToFileURL(realpathSync(join(installed, "dist/shodo.js"))).href], { cwd: temp, stdio: "inherit" });
}

async function exercise(page, url, framed = false) {
  await page.goto(url);
  const game = framed ? page.frameLocator("iframe") : page;
  await game.locator(".ink").click();
  await game.locator(".finish").click();
  await game.locator(".grade b").waitFor();
  assert.equal(await game.locator(".grade b").textContent(), "0", url);
  console.log("Scored a tap", url);
}

let browser, server;
try {
  checkArchives();
  install();
  const routes = new Map();
  for (const [prefix, root] of [["/zip", unpacked], ["/npm", installed]]) {
    for (const file of ["index.html", "dist/shodo.js", "examples/iframe.html", "examples/module.html"]) {
      routes.set(prefix + "/" + file, readFileSync(join(root, file)));
    }
  }
  routes.set("/consumer.html", `<!doctype html><meta charset="utf-8"><main style="height:90vh"></main>
    <script type="module">import { mount } from "/npm/dist/shodo.js";
      mount(document.querySelector("main"), { language: "en", character: "木" });</script>`);
  server = createServer((req, res) => {
    const path = new URL(req.url, "http://127.0.0.1").pathname;
    const mime = path.endsWith(".js") ? "text/javascript" : "text/html";
    res.writeHead(routes.has(path) ? 200 : 404, { "Content-Type": mime + "; charset=utf-8" });
    res.end(routes.get(path));
  }).listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  const page = await browser.newPage({ serviceWorkers: "block" });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route(/^https?:/, route => {
    if (new URL(route.request().url()).origin === origin) return route.continue();
    errors.push(route.request().url());
    return route.abort();
  });
  await exercise(page, pathToFileURL(join(unpacked, "index.html")).href);
  for (const prefix of ["/zip", "/npm"]) {
    await exercise(page, origin + prefix + "/examples/iframe.html", true);
    await exercise(page, origin + prefix + "/examples/module.html");
  }
  await exercise(page, origin + "/consumer.html");
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server?.close();
  rmSync(temp, { recursive: true, force: true });
}

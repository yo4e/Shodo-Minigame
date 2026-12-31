# Shodo Minigame (書の間)

[Play in English](https://yo4e.github.io/Shodo-Minigame/?lang=en) · [Download v1.0.0 ZIP](https://github.com/yo4e/Shodo-Minigame/releases/download/v1.0.0/Shodo-Minigame-v1.0.0.zip) · [日本語](README.md#日本語)

*Shodō* (書道) is the traditional Japanese art of writing with brush and ink. Choose from 30 prompts and try each stroke on virtual *hanshi*, the thin paper used for calligraphy.

[![Practice and score the kanji for tree](docs/desk.jpg)](https://yo4e.github.io/Shodo-Minigame/?lang=en&kanji=木)

## First strokes

For offline play, extract the ZIP and open `index.html` in a browser. Only this file is needed. You’ll start with 一 (one) in Japanese. Select **English** or **EN** to switch languages. Tap the kanji at the top to choose a prompt.

1. Select **Stroke order** to watch the example. Turn on **Trace** for a faint guide on your sheet.
2. Write with a mouse, finger, or pen. Move slowly for a broad line, then flick and lift for a tapered tip. Lift between strokes. Try 木 (tree) to practice sweeping left and right. Pen pressure is optional.
3. Use **Undo** for the last stroke or **Clear** for the whole sheet. Select **Score** for a match percentage and a short hint.
4. After scoring, tap the small vermilion seal at the bottom left to toggle it. **Download** saves a 2916 × 4008 PNG without guides or grading marks. **Share** opens the device’s share sheet or an image preview. Save before changing prompts.

| Level | Prompts | Practice |
| --- | --- | --- |
| First strokes | 一 二 三 十 人 大 | Lines, crossings, sweeps |
| Beginner | 川 山 木 天 日 月 | Spacing and corners |
| Intermediate | 火 水 田 立 光 花 | Dots, hooks, and component placement |
| Advanced | 心 永 雨 空 金 春 | Curves and overall balance |
| Collection | 侍 愛 夢 希望 平和 日本 | Dense strokes and vertical composition |

For two-character words, write the top character first, then the bottom one. Each gets its own score. The total is the rounded average, capped at 59% if either score is below 60%, either count is off, or you write the characters out of order.

**A match of 60% or higher earns a vermilion circle.** The score compares shape, position, length, direction, stroke order, and count. Speed and pressure affect only the ink. Treat the score as practice feedback. A close match can include a reversed stroke, and the game cannot judge artistic quality.

## Embed the game

Host `index.html` on your site. Choose the opening language and character with `lang` and `kanji`. See the [iframe example](examples/iframe.html).

```html
<iframe title="Japanese calligraphy practice"
  src="./index.html?lang=en&amp;kanji=木"
  allow="web-share; clipboard-write"
  style="width:100%;height:80dvh;border:0"></iframe>
```

Sharing and copying images in a cross-origin frame depend on HTTPS, browser support, and permissions from the host page.

## Use the ES module

Serve [dist/shodo.js](dist/shodo.js) over HTTP(S) and give the container a width and height. The module bundles styles and artwork. Each instance has its own shadow root. See the [module example](examples/module.html).

```html
<meta charset="utf-8">
<div id="practice" style="width:100%;height:80dvh"></div>
<script type="module">
  import { mount } from "./dist/shodo.js";

  const host = document.querySelector("#practice");
  const game = mount(host, {
    character: "木",
    language: "en",
    seal: true,
    onLanguageChange(lang) {
      host.lang = lang;
    },
    onResult({ character, percent, passed, hint }) {
      console.log(character, percent, passed, hint);
    }
  });

  // game.select("山");      // Switch to 山 (mountain).
  // game.reset();           // Clear the current sheet.
  // game.setLanguage("ja"); // Keep the ink and score.
  // game.destroy();         // Stop animation and remove the game.
</script>
```

- `mount(host)` starts with 木, Japanese, and the PNG seal enabled. Set `seal: false` to start without the seal. The game calls `onLanguageChange` with `"ja"` or `"en"` at startup and on each switch.
- The host emits a bubbling `shodo:result` event. Its `detail` matches the `onResult` argument and includes `character`, `percent`, `passed`, `hint`, `perStroke`, `strokeCount`, and `traced`. `traced` is true if any submitted stroke began with **Trace** on. Two-character results also include `perCharacter`, an array of `{ character, percent, hint, perStroke }` objects.
- For scoring alone, import `models`, `scoreModel`, and `score`. Use `scoreModel(models[0], strokes, "en")` for 一 or pass another model for any prompt. The lower-level `score(targetPaths, strokes, "en")` compares paths directly. Both default to Japanese.

Supply one array of `{ x, y }` points per stroke. For a single kanji, the origin is the top left of the square centered on the sheet. One paper width equals one unit on either axis. In the margins, `y` can fall below 0 or exceed 1.

### Install with a bundler

Download the [v1.0.0 package](https://github.com/yo4e/Shodo-Minigame/releases/download/v1.0.0/yo4e-shodo-minigame-1.0.0.tgz) into your project directory. The package is available from GitHub Releases only. Point npm at the local file.

```sh
npm install ./yo4e-shodo-minigame-1.0.0.tgz
```

In the example above, change the import to `import { mount } from "@yo4e/shodo-minigame";`.

## Development

Use Node.js 22, Python 3 and Google Chrome in a checkout of the [source repository](https://github.com/yo4e/Shodo-Minigame).

```sh
npm ci
npm run build
npm test
npm run test:browser
npm run package
npm run test:package
```

Edit `src/` and rebuild to regenerate `index.html` and `dist/shodo.js`. Browser tests run in headless Chrome with mouse and emulated touch input. They save screenshots in `artifacts/`. Set `CHROME_PATH` to use a specific browser executable. The [Roblox archive](https://github.com/yo4e/Shodo-Minigame/tree/main/roblox) preserves the Luau prototype and its 木, 山, and 川 models.

## License and attribution

[Shodo Minigame (書の間) by yo4e](https://github.com/yo4e/Shodo-Minigame) is available under the [MIT License](LICENSE). Keep the copyright and permission notices with copies or substantial portions of the software. See [third-party notices and credits](THIRD_PARTY.md).

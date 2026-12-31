# Shodo Minigame (書の間)

[Play in English](https://yo4e.github.io/Shodo-Minigame/?lang=en) · [Download v1.0.0 ZIP](https://github.com/yo4e/Shodo-Minigame/releases/download/v1.0.0/Shodo-Minigame-v1.0.0.zip) · [日本語](#日本語) · [MIT](LICENSE)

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

---

## 日本語

**[日本語で遊ぶ](https://yo4e.github.io/Shodo-Minigame/)** · **[Play in English](https://yo4e.github.io/Shodo-Minigame/?lang=en)** · [English](#shodo-minigame-書の間) · [v1.0.0 をダウンロード](https://github.com/yo4e/Shodo-Minigame/releases/tag/v1.0.0) · [MIT](LICENSE)

ブラウザで筆を運び、半紙に一字ずつ書くミニゲームです。初めての横画から縦書きの二字作品まで、日英で30題を収録しました。マウス・指・ペンで遊べます。筆圧センサーやアカウントは不要です。

[![「木」を書いて採点した画面](docs/desk.jpg)](https://yo4e.github.io/Shodo-Minigame/?kanji=木)

### すぐに使う

| 目的 | 選ぶファイル | 使い方 |
| --- | --- | --- |
| オフラインで遊ぶ | [Shodo.html](https://github.com/yo4e/Shodo-Minigame/releases/download/v1.0.0/Shodo.html) | 保存してブラウザで開きます。サーバーも追加ファイルも不要です。 |
| 自分のサイトやゲームに置く | [ZIP](https://github.com/yo4e/Shodo-Minigame/releases/download/v1.0.0/Shodo-Minigame-v1.0.0.zip) | 展開し、単体の `index.html` または `dist/shodo.js` を使います。組み込み例も入っています。 |
| バンドラーで使う | [npm用パッケージ](https://github.com/yo4e/Shodo-Minigame/releases/download/v1.0.0/yo4e-shodo-minigame-1.0.0.tgz) | ダウンロード先で `npm install ./yo4e-shodo-minigame-1.0.0.tgz` を実行します。 |
| コードを改良する | [ソース](https://github.com/yo4e/Shodo-Minigame) | 下記の開発手順でビルドとテストができます。 |

### 筆をとる

1. 画面上の朱色の漢字を押してお題を選びます。初めは「一」、左右の払いには[木](https://yo4e.github.io/Shodo-Minigame/?kanji=木)、縦書きには[希望](https://yo4e.github.io/Shodo-Minigame/?kanji=希望)がおすすめです。右上の「English」または「EN」で英語に切り替えると、意味と代表的な読みが出ます。
2. 「筆順を見る」で一画ずつ再生し、「なぞり書き」で薄い見本を重ねます。半紙を押して書き始め、ゆっくり運んでから筆先を払ってみてください。指やペンを離すと一画です。二字は上から順に書きます。
3. 「一画戻す」「書き直す」でやり直せます。「採点する」で類似度と短いヒントが出ます。途中で言語を変えても筆跡や点数は残ります。
4. 採点後、半紙の左下の印を押して落款の有無を選びます。「ダウンロード」「シェア」で、**点数・朱丸・補助線のない作品**を持ち帰れます。お題を変える前に保存してください。

書道は、墨を含ませた筆で線と余白を作る日本の芸術です。筆を置く「入り」、運筆の緩急、終わりの「止め・はね・払い」で、同じ字にも異なる表情が生まれます。お手本に慣れたら、あえて速度を変え、墨の濃淡や紙の白が見えるかすれを比べてみてください。

| 段階 | お題 | 試してみること |
| --- | --- | --- |
| 入門 | 一　二　三　十　人　大 | 横画・縦画・左右の払い |
| 初級 | 川　山　木　天　日　月 | 間隔・交差・折れ |
| 中級 | 火　水　田　立　光　花 | 点・はね・部首の配置 |
| 上級 | 心　永　雨　空　金　春 | 曲がり・複数の筆づかい・字の重心 |
| 作品集 | 侍　愛　夢　希望　平和　日本 | 線が多い字の余白、縦に並ぶ二字の調和 |

#### 採点のしくみ

各画を長さに沿って24点にそろえ、形、位置、両端、長さ、向き、筆順、画数を見本と比べます。筆圧と線の濃さは点数に影響しません。一字の採点で一画でも欠けると最高56%、一画でも余ると最高55%です。

二字は書いた位置で上下に分け、各字を独立に採点します。総合点は両方の平均を丸めます。字の順が違う、画数が合わない、どちらかが60%未満のときは総合点の上限を59%とします。

**60%以上の朱丸は練習を励ます印です。** 一部の筆順や向きが違っても、ほかの画が近ければ朱丸がつくことがあります。お手本はこのゲーム用の簡略化した筆形です。点数は作品の美しさ、書道の技能、学校での正誤を判定するものではありません。

#### 作品の保存と印刷

PNGは半紙と同じ縦横比の2916 × 4008ピクセルです。印刷時に243 × 334 mmを指定すると約305 ppiになります。A4なら縦横比を保って用紙に収めてください。画像の直接共有に対応しない環境では、プレビューから画像を保存し、対応ブラウザではコピーもできます。作品や点数をゲームが自動で外部に送ることはありません。

### 組み込む

#### iframe

サイトに `index.html` を配置します。初期値は日本語の「一」です。`lang=en` と `kanji=希望` のようにURLで指定できます。[動く例](examples/iframe.html)も参照してください。

```html
<iframe title="書の間" src="./index.html?lang=ja&amp;kanji=希望"
  allow="web-share; clipboard-write"
  style="width:100%;height:80dvh;border:0"></iframe>
```

別ドメインのiframeで共有やコピーを使うには、HTTPSと埋め込み側の権限設定、対応ブラウザが必要です。

#### ESモジュール

[dist/shodo.js](dist/shodo.js) はCSSと画像を内蔵しています。UTF-8のページをHTTP(S)で配信し、幅と高さを持つ領域を用意します。ゲーム側で結果を受け取る例が [examples/module.html](examples/module.html) です。

```html
<meta charset="utf-8">
<div id="practice" style="width:100%;height:80dvh"></div>
<script type="module">
  import { mount } from "./dist/shodo.js";

  const game = mount(document.querySelector("#practice"), {
    character: "侍",
    language: "ja",
    seal: true,
    onResult({ character, percent, passed, hint }) {
      console.log(character, percent, passed, hint);
    }
  });
  // game.select("希望");
  // game.setLanguage("en");
  // game.reset();
  // game.destroy();
</script>
```

npm用パッケージをインストールしてバンドラーで使う場合は、読み込み行を `import { mount } from "@yo4e/shodo-minigame";` に変えます。配布先はGitHub Releasesです。設定の `private: true` はnpmレジストリへの誤公開を防ぎます。

| API | 挙動 |
| --- | --- |
| `mount(host, options)` | 既定は `character: "木"`、`language: "ja"`、`seal: true`。Shadow DOM内に独立した練習画面を作ります。 |
| `select(name)` / `reset()` | お題を変える、または現在の半紙を空にします。 |
| `setLanguage("ja" \| "en")` | 筆跡と点数を保持します。`onLanguageChange(lang)` は初期化時と切り替え時に呼ばれます。 |
| `destroy()` | アニメーションを停止し、作成した画面を取り外します。 |
| `onResult(detail)` | 採点時に一度呼ばれます。同じ内容をホストの `shodo:result` イベントからも取得できます。 |
| `models` | 各お題の `name`、`reading`、`meaning`、`romaji`、`level`、`paths` と、二字の画数 `counts` を保持します。 |
| `scoreModel(model, strokes, "ja")` | UIなしで一字・二字を採点します。`score(targetPaths, strokes, "en")` は画の配列を直接比較します。 |

`detail` は `character`、`percent`、`passed`、`hint`、画ごとの `perStroke`、入力画数 `strokeCount`、なぞり書き中に始めた画の有無 `traced` を返します。二字では `perCharacter` に各字の `character`、`percent`、`hint`、`perStroke` が入ります。

### 開発と移植

ソースリポジトリでNode.js 22、npm、Google Chromeを使用します。配布物の作成・検査にはPython 3も必要です。

```sh
npm ci
npm run build
npm test
npm run test:browser
npm run package
npm run test:package
```

- `src/` を編集し、`index.html` と `dist/shodo.js` を再生成します。ブラウザテストはChromeを画面に表示せず、マウス、模擬タッチ、日英の画面、採点、PNG、共有、組み込みを検証します。必要なら `CHROME_PATH` で実行ファイルを指定できます。
- `npm run package` は `artifacts/` に単体HTML、ZIP、npm用tgz、SHA256SUMSを作ります。`npm run test:package` は一時フォルダでZIPの展開とローカルインストールを行い、各入口をChromeで開きます。
- 見本データは `src/models.js`、採点は `src/score.js`、筆形の計算と描画は `src/brush.js`、UIは `src/shodo.js` です。`strokes` は一画ずつの点列の配列です。各点の `{x, y}` は紙の幅を1とし、紙中央の正方形の左上が原点です。上下の余白ではyが0未満または1超になります。別の環境で移植する場合も、この座標と画の順序を保つと照合できます。
- [Robloxの旧試作](https://github.com/yo4e/Shodo-Minigame/tree/main/roblox) は木・山・川のLuau版です。現行Web版とは機能が異なり、Web配布物には含まれません。
- 共有先とクリップボードはテスト用の代替APIを使っています。実機スマホ・ペン、Safari・Firefox、実際のSNS投稿や印刷結果は未検証です。

### ライセンス

[MIT License](LICENSE) © 2026 yo4e。商用利用、改変、再配布ができます。ソフトウェアのコピーまたは重要な部分を配布するときは、著作権表示と許諾文を保持してください。開発用ツール、参考資料、書道具の配置と制作経緯は[素材とライセンス](THIRD_PARTY.md)にまとめています。

# 素材とライセンス / Credits and third-party notices

## ゲームに含まれるもの / Included

[MIT](LICENSE) covers the project’s code, examples, documentation, original stroke coordinates, SVG artwork, and procedural textures. The release contains no third-party font files, calligraphy images, stroke datasets, runtime libraries or Roblox software. Game text uses fonts available on the player's device.

筆順と筆形を表す座標、題字、落款、竹、筆、硯、操作アイコンは本作用に作成しました。墨・半紙・下敷きはプログラムで描画します。画面や保存画像に第三者の写真や書作品を合成していません。木・山・川の座標は同じリポジトリの初期試作が出発点です。

## 開発環境 / Development only

| Tool | License and upstream | Role |
| --- | --- | --- |
| esbuild 0.25.12 and its platform binaries | [MIT · Evan Wallace](https://github.com/evanw/esbuild/blob/v0.25.12/LICENSE.md) | Builds the self-contained HTML and ES module |
| playwright-core 1.56.1 | [Apache-2.0 · Microsoft](https://github.com/microsoft/playwright/blob/v1.56.1/LICENSE) | Drives browser tests |

The lockfile identifies the exact development packages. These tools and their dependencies retain their own licenses. They are installed separately for development. Chrome, Node.js, npm, Python and Roblox Studio are external tools with their own terms.

## 参考資料 / References only

The following sources informed study of dimensions, placement, stroke order, or presentation. No files, path data, sample code, scans or font outlines were taken from them. Their authors retain their rights.

- 半紙寸法と道具配置　[あかしや「真白」](https://www.akashiya-fude.co.jp/catalog/4963095440907/) · [光村図書](https://www.mitsumura-tosho.co.jp/webmaga/jugyou/shoshayogu/detail09) · [Kids Web Japan](https://web-japan.org/kidsweb/virtual/shodo/)
- 筆順と筆致　[かくなび](https://kaku-navi.com/) · [書道入門](https://shodo-kanji.com/h1-1ki.html) · [海遊書道教室](https://ameblo.jp/ikuyokaiyu/entry-12854873114.html)
- 一字作品の余白と印　[根本みき「樹」](https://nemotomiki.jp/20230516/5120/) · [千言堂「永」](https://www.creema.jp/item/16762250/detail)

The prototype notes mention [perfect-freehand](https://github.com/steveruizok/perfect-freehand) and [KanjiVG](https://kanjivg.tagaini.net/) as candidates considered during research. Neither implementation nor dataset is included. The MIT license does not extend to those projects or the linked works.

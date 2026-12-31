# 書の間

**[日本語で遊ぶ](https://yo4e.github.io/Roblox-Shodo-Minigame/)** ｜ **[Play in English](https://yo4e.github.io/Roblox-Shodo-Minigame/?lang=en)**

全24字を一文字ずつ練習する、ブラウザ用の書道ミニゲームです。**[index.html](index.html) をダウンロードしてブラウザで開く**と、オフラインでも遊べます。単体で動くので、試遊にサーバーや npm は不要です。スマートフォンでは、HTMLを実行できるブラウザで開いてください。

## 遊び方

- 画面上の「漢字を選ぶ」または朱色の漢字を押すと一覧が開きます。入門の「一」から順に進むことも、好きな字から始めることもできます。
- 右上の「English」（小画面では「EN」）と「日本語」で言語を切り替えます。書いている途中でも採点後でも、筆跡と点数は残ります。英語では各字の代表的な意味と読みを一つずつ表示します。
- お手本を見ながら半紙にマウスや指で書きます。ゆっくり運ぶと太く、速く払うと細くなります。筆圧を送るペンにも対応します。
- 「筆順を見る」で一画ずつ再生します。「なぞり書き」で半紙に薄いお手本を重ねられます。
- 「一画戻す」「書き直す」でやり直せます。「採点する」で類似度と一言のヒントを表示します。
- 採点後に「ダウンロード」で半紙に書いた作品を縦長のPNG（1215×1670ピクセル）で保存できます。朱丸や補助線は入りません。「シェア」では端末の共有メニューに同じ画像を渡します。画像共有に対応しない環境では保存用のプレビューが開き、対応ブラウザでは画像もコピーできます。
- 「もう一度」で同じ文字、「次の文字」で次のお題に進みます。お題を変えると半紙が新しくなります。

## お題

| 難易度 | 漢字 | 主な練習 |
| --- | --- | --- |
| 入門 | 一　二　三　十　人　大 | 横画・縦画・左右の払い |
| 初級 | 川　山　木　天　日　月 | 間隔・交差・折れ |
| 中級 | 火　水　田　立　光　花 | 点・はね・部首の配置 |
| 上級 | 心　永　雨　空　金　春 | 曲がりや複数の筆づかい、全体のバランス |

画数と筆の動きの複雑さをもとに分けたゲーム内の難易度です。

## 机と書道具

半紙は[あかしや「真白」](https://www.akashiya-fude.co.jp/catalog/4963095440907/)の寸法に合わせ、横243・縦334の比率にしています。上下の余白まで書けます。

右手で書く配置の一例として、[光村図書の用具配置図と鳩居堂への取材](https://www.mitsumura-tosho.co.jp/webmaga/jugyou/shoshayogu/detail09)を参考に、穂先を奥に向けた大筆・小筆を半紙の右隣の筆架に並べ、その右に硯を置きました。上の両隅を斜めに押さえる二本の文鎮と黒い下敷きは、[Kids Web Japan の書道写真](https://web-japan.org/kidsweb/virtual/shodo/)も参考にしました。画像の転載はなく、道具はゲーム用に描いています。小さい画面では半紙の大きさを優先し、道具を移動または一部省略します。

## 採点と筆

[見本](src/models.js) は木・山・川の座標を引き継ぎ、ほかの21字もゲーム用に作りました。[採点](src/score.js) は各画を弧長に沿って24点にそろえ、筆順に沿って位置、形、長さ、両端を比較します。一画でも欠けると最高56%、一画でも余ると最高55%です。60%以上で朱丸がつきます。朱丸はお手本に近づいたことを示す励ましの目印です。ほかの画がよく似ていれば、一画の向きが違っても朱丸がつくことがあります。

[描画](src/brush.js) は、筆の入り、向き、速度、持ち上げ方を模した太さの変化をつけます。折れの墨だまり、はねや払いの穂先、線に沿うかすれを描きます。画数の多い字では細い筆になります。見本と手書きに同じ筆を使い、筆圧や線の濃さは点数に影響しません。半紙・下敷きの質感は端末内で生成します。ゲームが作品や成績を外部に自動送信することはありません。保存・共有の操作は端末内で始まり、共有先はプレイヤーが選択します。

## 組み込み

画面をそのまま載せる場合は、サイトに単体HTMLを配置します。初期設定は日本語で「一」です。[英語で「木」を開く](https://yo4e.github.io/Roblox-Shodo-Minigame/?lang=en&kanji=%E6%9C%A8)場合は、URLの末尾に `?lang=en&kanji=木` を付けます。別ドメインのiframeで画像の共有やコピーを使うには、HTTPSと埋め込み側の権限設定、対応ブラウザが必要です。

```html
<iframe title="書の間" src="./index.html" allow="web-share; clipboard-write"
  style="width:100%;height:80dvh;border:0"></iframe>
```

採点結果を利用する場合は、UTF-8 のページから [dist/shodo.js](dist/shodo.js) を ES モジュールとして読み込みます。ファイルは1つで、CSSと画像が入っています。コンテナに幅と高さを指定してください。ブラウザのモジュール読み込みには HTTP(S) を使用します。

```html
<meta charset="utf-8">
<div id="practice" style="height:80dvh"></div>
<script type="module">
  import { mount } from "./dist/shodo.js";

  const host = document.querySelector("#practice");
  const game = mount(host, {
    character: "木",
    language: "ja",
    onResult({ character, percent, passed, hint }) {
      console.log(character, percent, passed, hint);
    }
  });

  // game.setLanguage("en");  英語に切り替える
  // game.select("山");  お題を切り替える
  // game.reset();       今の半紙を空にする
  // game.destroy();     画面を外し、描画を停止する
</script>
```

- モジュールの初期文字は従来どおり木です。`models` から各字の `name`、`reading`、`meaning`、`romaji`、`level`、`paths` を取得できます。`language` は `ja` または `en` で、`onLanguageChange(lang)` は初期設定時と切り替え時に呼ばれます。複数のコンテナで個別に起動できます。内部のスタイルは Shadow DOM に閉じています。
- 採点時にコンテナから `shodo:result` イベントも発生します。`event.detail` と `onResult` は同じ内容です。`character`、`percent`、`passed`、`hint`、画ごとの `perStroke`、実際の画数 `strokeCount`、なぞり書きで始めた画を含むかどうかを示す `traced` を返します。
- UI を使わず `score(models[0].paths, strokes)` だけを呼べます。現在の `models[0]` は「一」です。第3引数に `"en"` を渡すと英語でヒントが返ります。`strokes` は一画ごとの点列の配列です。各点は、半紙の中央に内接する正方形の左上を原点とし、紙の横幅を1とする `{x, y}` で指定します。上余白では y が0未満、下余白では1を超えます。

## 開発と検証

GitHub Pages では `gh-pages` ブランチのルートから、試遊用の `index.html` を公開しています。更新時は動作確認を済ませた `index.html` だけをそのブランチに反映し、空の `.nojekyll` を残してください。

Node.js 22 と Google Chrome で検証しています。

```sh
npm ci
npm run build
npm test
npm run test:browser
```

- 編集は `src/` で行います。`npm run build` で `index.html` と `dist/shodo.js` の両方を更新します。
- `npm test` で筆の形、速さ、完全一致、位置ずれ、筆順（木・山・川は誤った全33通り）、逆方向、欠落、余分な画、点、乱書を検証します。
- `npm run test:browser` は Chrome を画面に表示せず、オフラインで単体HTMLを開きます。マウスとタッチの入力、取り消し、再生、採点、朱丸、日英の切り替えと意味の表示、PNG保存、共有ファイルと代替表示、画面回転、両言語で15サイズのレイアウト、仮想の組み込み先でのiframeとモジュールの動作を確認し、`artifacts/` に画面写真を保存します。実行ファイルを指定する場合は環境変数 `CHROME_PATH` を設定します。
- 採点結果は自動入力による動作確認です。共有・コピーにはテスト用の代替APIを使っています。OSの共有先への送信、スマートフォン実機やペン実機、Safari・Firefoxでの書き心地は未検証です。

## 由来

従来のRoblox試作は [roblox/](roblox/) に残しています。見本座標、筆順による採点、入り抜き、朱丸の考え方を引き継ぎました。筆・竹・題字は独自のSVGです。日本語の本文は端末のフォントを使用します。開発時のみ esbuild（MIT）と playwright-core（Apache-2.0）を使います。

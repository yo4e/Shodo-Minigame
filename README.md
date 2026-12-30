# 書の間

**[ブラウザで「書の間」を遊ぶ](https://yo4e.github.io/Roblox-Shodo-Minigame/)**

木・山・川を一文字ずつ練習する、ブラウザ用の書道ミニゲームです。**[index.html](index.html) をダウンロードしてブラウザで開く**と、オフラインでも遊べます。単体で動くので、試遊にサーバーや npm は不要です。スマートフォンでは、HTMLを実行できるブラウザで開いてください。

## 遊び方

- お手本を見ながら半紙にマウスや指で書きます。ゆっくり運ぶと太く、速く払うと細くなります。筆圧を送るペンにも対応します。
- 「筆順を見る」で一画ずつ再生します。「なぞり書き」で半紙に薄いお手本を重ねられます。
- 「一画戻す」「書き直す」でやり直せます。「採点する」で類似度と一言のヒントを表示します。
- 採点後は下向きの矢印で作品だけを縦長のPNG（1215×1670ピクセル）に保存できます。「もう一度」で同じ文字、「次の文字」で次のお題に進みます。上のお題を変えると半紙が新しくなります。

## 机と書道具

半紙は[あかしや「真白」](https://www.akashiya-fude.co.jp/catalog/4963095440907/)の寸法に合わせ、横243・縦334の比率にしています。上下の余白まで書けます。

右手で書く配置の一例として、[光村図書の用具配置図と鳩居堂への取材](https://www.mitsumura-tosho.co.jp/webmaga/jugyou/shoshayogu/detail09)を参考に、穂先を奥に向けた大筆・小筆を半紙の右隣の筆架に並べ、その右に硯を置きました。上の両隅を斜めに押さえる二本の文鎮と黒い下敷きは、[Kids Web Japan の書道写真](https://web-japan.org/kidsweb/virtual/shodo/)も参考にしました。画像の転載はなく、道具はゲーム用に描いています。小さい画面では半紙の大きさを優先し、道具を移動または一部省略します。

## 採点と筆

[見本](src/models.js) は従来の独自座標を使用します。[採点](src/score.js) は各画を弧長に沿って24点にそろえ、筆順に沿って位置、形、長さ、両端を比較します。欠けた画や余った画には減点があります。60%以上で朱丸がつきます。朱丸はお手本に近づいたことを示す励ましの目印です。ほかの画がよく似ていれば、一画の向きが違っても朱丸がつくことがあります。

[描画](src/brush.js) は、筆の入り、向き、速度、持ち上げ方を模した太さの変化をつけます。線の流れに沿って毛先の細い筋と紙の白が残るかすれを描きます。見本と手書きに同じ筆を使い、筆圧や線の濃さは点数に影響しません。半紙・下敷きの質感は端末内で生成します。外部サービスへの送信、認証、成績の永続保存はありません。

## 組み込み

画面をそのまま載せる場合は、サイトに単体HTMLを配置します。

```html
<iframe title="書の間" src="./index.html"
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
    onResult({ character, percent, passed, hint }) {
      console.log(character, percent, passed, hint);
    }
  });

  // game.select("山");  お題を切り替える
  // game.reset();       今の半紙を空にする
  // game.destroy();     画面を外し、描画を停止する
</script>
```

- 初期文字は木です。文字は木・山・川から選びます。複数のコンテナで個別に起動できます。内部のスタイルは Shadow DOM に閉じています。
- 採点時にコンテナから `shodo:result` イベントも発生します。`event.detail` と `onResult` は同じ内容です。`character`、`percent`、`passed`、`hint`、画ごとの `perStroke`、実際の画数 `strokeCount`、なぞり書きで始めた画を含むかどうかを示す `traced` を返します。
- UI を使わず `score(models[0].paths, strokes)` だけを呼べます。`strokes` は一画ごとの点列の配列です。各点は、半紙の中央に内接する正方形の左上を原点とし、紙の横幅を1とする `{x, y}` で指定します。上余白では y が0未満、下余白では1を超えます。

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
- `npm test` で筆の形、速さ、完全一致、位置ずれ、誤った筆順の全33通り、逆方向、欠落、余分な画、点、乱書を検証します。
- `npm run test:browser` は Chrome を画面に表示せず、オフラインで単体HTMLを開きます。マウスとタッチの入力、取り消し、再生、採点、朱丸、PNG保存、画面回転、15サイズのレイアウト、仮想の組み込み先でのiframeとモジュールの動作を確認し、`artifacts/` に画面写真を保存します。実行ファイルを指定する場合は環境変数 `CHROME_PATH` を設定します。
- 採点結果は自動入力による動作確認です。スマートフォン実機やペン実機、Safari・Firefoxでの書き心地は未検証です。

## 由来

従来のRoblox試作は [roblox/](roblox/) に残しています。見本座標、筆順による採点、入り抜き、朱丸の考え方を引き継ぎました。筆・竹・題字は独自のSVGです。日本語の本文は端末のフォントを使用します。開発時のみ esbuild（MIT）と playwright-core（Apache-2.0）を使います。

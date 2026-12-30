import { models } from "./models.js";

const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const help = icon('<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2.3c-1.4 1-2 1.3-2 2.7m0 3v.2"/>');
const play = icon('<circle cx="12" cy="12" r="9.5"/><path d="m10 8 6 4-6 4Z" stroke-width="1" fill="currentColor"/>');
const undo = icon('<path d="m8 5-5 5 5 5m-5-5h12a6 6 0 0 1 0 12h-3" transform="translate(0 -1.5)"/>');
const clear = icon('<path d="M3.5 4.5v6h6m-6 0a8.5 8.5 0 1 1 1.1 6"/>');
const check = icon('<path d="m5 12 5 5L20 6" stroke-width="2.1"/>');
const next = icon('<path d="M3 12h17m-7-7 7 7-7 7"/>');
const save = icon('<path d="M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5"/>');
const weight = '<i class="weight" aria-hidden="true"><i></i></i>';
const tabs = models.map((m,i) => `<button data-index="${i}" aria-label="${m.name}（${m.reading}）">${m.name}</button>`).join("");

export const markup = `
<div class="space" lang="ja">
  <div class="stage">
    <header>
      <img alt="書の間" class="name" draggable="false">
      <nav aria-label="お題を選ぶ">${tabs}</nav>
      <button class="help" aria-label="遊び方">${help}<span>遊び方</span></button>
    </header>
    <div class="desk">
      <div class="paper sample">
        <div class="sheet">
          <canvas class="model" aria-label="お手本"></canvas>
        </div>
        <span class="label">お手本</span>
        <i class="seal" aria-hidden="true"></i>
      </div>
      <div class="tools">
        <div class="practice">
          <button class="play">${play}<span>筆順を見る</span></button>
          <button class="trace" role="switch" aria-checked="false"><i></i>なぞり書き</button>
        </div>
        <div class="result" role="status" hidden>
          <div class="grade"><span>類似度</span><b></b><small>%</small></div>
          <span class="hint"></span>
        </div>
      </div>
      <div class="paper writing">
        <div class="sheet">
          <canvas class="ghost" aria-hidden="true" hidden></canvas>
          <canvas class="ink" aria-label="半紙"></canvas>
          <canvas class="active" aria-hidden="true"></canvas>
          <span class="prompt">ここに書く</span>
          <span class="count"></span>
        </div>
        ${weight}${weight}
      </div>
      <div class="utensils" aria-hidden="true"><i class="brushes"></i><i class="suzuri"></i></div>
      <div class="actions">
        <div class="writing-tools">
          <button class="undo">${undo}一画戻す</button>
          <button class="clear">${clear}書き直す</button>
          <button class="finish main">採点する${check}</button>
        </div>
        <div class="finished-tools" hidden>
          <button class="save" aria-label="作品を保存" title="作品を保存">${save}</button>
          <button class="retry">${clear}もう一度</button>
          <button class="next main">次の文字${next}</button>
        </div>
      </div>
    </div>
  </div>
  <dialog aria-label="遊び方">
    <h2>遊び方</h2>
    <p>木・山・川から一文字選び、お手本を見ながら半紙に指やマウスで書きます。</p>
    <p>ゆっくり運ぶと太く、速く払うと細くなります。迷ったら「筆順を見る」や「なぞり書き」を試してみてください。</p>
    <p>「採点する」でお手本との類似度を表示します。形・位置・長さ・向き・筆順・画数を比べ、60%以上で朱丸がつきます。</p>
    <form method="dialog"><button class="main">閉じる</button></form>
  </dialog>
</div>`;

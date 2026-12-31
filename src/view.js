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
const share = icon('<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m-6 6 6 4"/>');
const chevron = icon('<path d="m8 4 8 8-8 8"/>');
const close = icon('<path d="m5 5 14 14M19 5 5 19"/>');
const text = key => `<span data-word="${key}"></span>`;
const closeButton = `<form method="dialog"><button class="dismiss" data-label="close">${close}</button></form>`;
const catalog = [...new Set(models.map(model => model.level))].map(level => `
  <section>
    <h3><small>0${level}</small><span data-level="${level}"></span></h3>
    <div class="tiles">${models.map((m,i) => m.level === level ?
      `<button data-index="${i}"><b lang="ja">${m.name}</b><span></span><small></small></button>` : "").join("")}</div>
  </section>`).join("");

export const markup = `
<div class="space" lang="ja">
  <div class="stage">
    <header>
      <img class="name" draggable="false">
      <nav data-label="choose">
        <button class="previous" data-label="previous">${chevron}</button>
        <button class="choose" aria-haspopup="dialog">
          <b class="current" lang="ja"></b>
          <span class="topic"><small></small>${text("choose")}</span>${chevron}
        </button>
        <button class="forward" data-label="next">${chevron}</button>
      </nav>
      <div class="options">
        <button class="language" data-label="language">${text("language")}${text("short")}</button>
        <button class="help" data-label="help" aria-haspopup="dialog">${help}${text("help")}</button>
      </div>
    </header>
    <div class="desk">
      <div class="paper sample">
        <div class="sheet"><canvas class="model"></canvas></div>
        <span class="label" data-word="sample"></span>
        <span class="mobile-meaning" aria-hidden="true"></span>
        <i class="seal" aria-hidden="true"></i>
        <span class="caption"><span></span><span></span></span>
      </div>
      <div class="tools">
        <div class="practice">
          <button class="play">${play}<span></span></button>
          <button class="trace" role="switch" aria-checked="false"><i></i>${text("trace")}</button>
        </div>
        <div class="result" role="status" hidden>
          <div class="grade">${text("grade")}<b></b><small>%</small></div>
          <div class="feedback"><div class="parts"></div><span class="hint"></span></div>
        </div>
      </div>
      <div class="paper writing">
        <div class="sheet">
          <canvas class="ghost" aria-hidden="true" hidden></canvas>
          <canvas class="ink" data-label="paper"></canvas>
          <canvas class="active" aria-hidden="true"></canvas>
          <span class="prompt" data-word="prompt"></span>
          <span class="count"></span>
          <button class="imprint" data-label="seal" aria-pressed="false" hidden><img alt="" draggable="false"></button>
        </div>
        ${weight}${weight}
      </div>
      <div class="utensils" aria-hidden="true"><i class="brushes"></i><i class="suzuri"></i></div>
      <div class="actions">
        <div class="writing-tools">
          <button class="undo">${undo}${text("undo")}</button>
          <button class="clear">${clear}${text("clear")}</button>
          <button class="finish main">${text("finish")}${check}</button>
        </div>
        <div class="finished-tools" hidden>
          <button class="save">${save}${text("save")}</button>
          <button class="share">${share}${text("share")}</button>
          <button class="retry">${clear}${text("retry")}</button>
          <button class="next main">${text("next")}${next}</button>
        </div>
      </div>
    </div>
  </div>
  <dialog class="how" data-label="help">
    <h2 data-word="help"></h2>
    <p></p><p></p><p></p>
    <form method="dialog"><button class="main" data-word="close"></button></form>
  </dialog>
  <dialog class="catalog" data-label="choose">
    ${closeButton}
    <h2 data-word="choose"></h2>
    ${catalog}
  </dialog>
  <dialog class="sharing" data-label="shareTitle">
    ${closeButton}
    <h2 data-word="shareTitle"></h2>
    <img class="preview" alt="">
    <p data-word="shareTip"></p>
    <div class="fallback-actions">
      <button class="export main">${save}${text("save")}</button>
      <button class="copy" data-word="copy"></button>
    </div>
    <div class="copy-status" role="status"></div>
  </dialog>
</div>`;

// Keep host events and the displayed result in the same language at grading.
export const labels = {
  ja: {
    title: "書の間", language: "English", short: "EN", help: "遊び方", close: "閉じる",
    choose: "漢字を選ぶ", previous: "前の文字", next: "次の文字", sample: "お手本",
    levels: ["入門", "初級", "中級", "上級"],
    strokeCount: n => n + "画", playback: n => n + "画目・停止",
    play: "筆順を見る", stop: "再生を止める", trace: "なぞり書き", grade: "類似度",
    paper: "半紙", prompt: "ここに書く", undo: "一画戻す", clear: "書き直す", finish: "採点する",
    save: "ダウンロード", share: "シェア", retry: "もう一度", copy: "画像をコピー",
    exportFailed: "画像を作れませんでした",
    copied: "コピーしました", copyError: "画像を長押し、または右クリックで保存できます。",
    shareTitle: "作品をシェア", shareTip: "このブラウザでは画像を直接シェアできません。作品を保存して、お好きなアプリに添付してください。",
    instructions: [
      "画面上部の漢字を押して、お題を選びます。最初は入門の「一」がおすすめです。",
      "お手本を見ながら指やマウスで書きましょう。ゆっくり運ぶと太く、速く払うと細くなります。「筆順を見る」や「なぞり書き」も試してみてください。",
      "「採点する」で形・位置・長さ・向き・筆順・画数を比べます。類似度が60%以上で朱丸がつきます。作品は採点後にPNG画像で保存・シェアできます。"
    ]
  },
  en: {
    title: "Shodo · Japanese Calligraphy", language: "日本語", short: "日本語", help: "How to play", close: "Close",
    choose: "Choose kanji", previous: "Previous kanji", next: "Next", sample: "Example",
    levels: ["First strokes", "Beginner", "Intermediate", "Advanced"],
    strokeCount: n => n === 1 ? "1 stroke" : n + " strokes", playback: n => "Stop · " + n,
    play: "Stroke order", stop: "Stop demo", trace: "Trace", grade: "Match",
    paper: "Practice sheet", prompt: "Write here", undo: "Undo", clear: "Clear", finish: "Score",
    save: "Download", share: "Share", retry: "Try again", copy: "Copy image",
    exportFailed: "Couldn’t create the image",
    copied: "Image copied", copyError: "Press and hold or right-click the image to save it.",
    shareTitle: "Share your artwork", shareTip: "This browser can’t share images directly. Download your artwork and attach it in your favorite app.",
    instructions: [
      "Tap the kanji at the top to choose a character. Try 一 (one) for your first stroke. Each example shows a meaning and one Japanese reading.",
      "Use your finger, pen or mouse to copy the example. Move slowly for thick lines and flick to taper the tip. Select Stroke order for a demo or Trace for a guide.",
      "Select Score to compare shape, placement, length, direction, stroke order and count. A match of 60% or more earns a red circle. Then download or share your artwork as a PNG."
    ]
  }
};

export const caption = (model, lang) => lang === "en" ? model.meaning + " · " + model.romaji : model.reading;

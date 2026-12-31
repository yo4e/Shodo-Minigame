import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const license = (await readFile("LICENSE", "utf8")).trim();
const config = {
  bundle: true,
  target: "es2022",
  charset: "utf8",
  loader: { ".svg": "dataurl", ".css": "text" }
};
// Treat CSS as a string for the shadow root, embedding its artwork as well.
const css = await build({ ...config, entryPoints: ["src/style.css"], write: false, loader: { ".svg": "dataurl" } });
config.plugins = [{
  name: "shadow-style",
  setup(builder) {
    builder.onLoad({ filter: /style\.css$/ }, () => ({ contents: css.outputFiles[0].text, loader: "text" }));
  }
}];
await mkdir("dist", { recursive: true });
await build({ ...config, entryPoints: ["src/shodo.js"], format: "esm", banner: { js: "/*! " + license + " */" }, outfile: "dist/shodo.js" });
const bundle = await build({
  ...config, format: "iife", write: false,
  stdin: {
    resolveDir: process.cwd(),
    contents: `import { mount, models } from "./src/shodo.js";
      const params = new URLSearchParams(location.search);
      const main = document.querySelector("main");
      const language = params.get("lang") === "en" ? "en" : "ja";
      const character = models.find(m => m.name === params.get("kanji"))?.name || models[0].name;
      mount(main, { character, language, onLanguageChange(lang) {
        document.documentElement.lang = lang;
        document.title = lang === "en" ? "Shodo · Japanese Calligraphy" : "書の間 ｜ 書道ミニゲーム";
        main.setAttribute("aria-label", document.title);
      } });`
  }
});
await writeFile("index.html", `<!doctype html>
<html lang="ja">
<!--
${license}
-->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1d313a">
<title>書の間 ｜ 書道ミニゲーム</title>
<style>
html,body,main{margin:0;width:100%;height:100%;background:#1a2b35}
main{height:100dvh;box-sizing:border-box;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
</style>
</head>
<body>
<main aria-label="書の間"></main>
<script>
${bundle.outputFiles[0].text}
</script>
</body>
</html>
`);

// Fabrique une ressource du hub (content/ressources/<slug>.html) à partir d'un Claude Doc.
//
// Un Doc n'est pas une page autonome : on l'EXPORTE en HTML (outil `export` du connecteur Claude Docs,
// ou menu ⋯ → Export → HTML), et chaque schéma intégré (widget) est récupéré par son code JSX
// (lecture du nœud du widget). Ce script ne réécrit pas le texte du Doc : il l'enveloppe tel quel
// dans la page Ozirus (en-tête, typo, couleurs) et met chaque schéma, rendu en SVG, à la place
// de sa <figure data-embed="node/<id>">.
//
//   node scripts/ressource-from-doc.mjs <slug> <export.html> [<id-du-widget>=<code.jsx> …]
//
// Les infos de la carte du hub (titre, tagline, cta, kit…) restent dans content/ressources/<slug>.json.
// Le 1er paragraphe du Doc (son chapeau) est repris en « description » et n'est pas répété dans le corps.
// Champ propre aux Docs : "kit" (fichier téléchargeable dans public/, ex. "/ressources/qg-ia-kit.zip") ;
// sans lui, le bouton du kit ouvre un e-mail à Wilfried.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const require = createRequire(path.join(root, 'package.json'));
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const [slug, exportFile, ...widgetArgs] = process.argv.slice(2);
if (!slug || !exportFile) {
  console.error('usage : node scripts/ressource-from-doc.mjs <slug> <export.html> [<id-widget>=<code.jsx> …]');
  process.exit(1);
}

const sidecarFile = path.join(root, 'content/ressources', `${slug}.json`);
const info = fs.existsSync(sidecarFile) ? JSON.parse(fs.readFileSync(sidecarFile, 'utf8')) : {};
let body = fs.readFileSync(exportFile, 'utf8');

// Variables du thème Docs → couleurs de la charte.
const THEME = {
  '--cds-chart-axis': '#B9B2F5',
  '--cds-chart-categorical-1': '#7967FF',
  '--cds-text-primary': '#0A0A0A',
  '--cds-text-secondary': '#525252',
  '--cds-chart-reference-tint': '#F6F4FF',
};

function renderWidget(code) {
  const js = ts.transpileModule(code, {
    compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const mod = { exports: {} };
  new Function('module', 'exports', 'React', js)(mod, mod.exports, React);
  return renderToStaticMarkup(React.createElement(mod.exports.default))
    .replace(/var\((--[a-z0-9-]+)\)/g, (_, v) => THEME[v] ?? '#0A0A0A')
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
}

for (const arg of widgetArgs) {
  const [id, file] = arg.split('=');
  const svg = renderWidget(fs.readFileSync(file, 'utf8'));
  const re = new RegExp(`(<figure data-embed="node/${id}">)`);
  if (!re.test(body)) throw new Error(`figure node/${id} introuvable dans l'export`);
  body = body.replace(re, `$1<div class="fig">${svg}</div>`);
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const docTitle = body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]?.replace(/<[^>]+>/g, '') ?? slug;
const title = info.title || docTitle;
const kitHref = info.kit || `mailto:wilfried@ozirus.agency?subject=${encodeURIComponent(`Kit « ${title} »`)}`;
const kitLabel = info.kit ? 'Télécharger le kit' : 'Recevoir le kit par e-mail';

const page = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(info.description || '')}">
<!-- Généré par scripts/ressource-from-doc.mjs depuis ${esc(info.artifact || exportFile)} : ne pas éditer à la main. -->
<style>
@font-face{font-family:'DM Sans';src:url(/fonts/DMSans-Regular.woff2) format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:'DM Sans';src:url(/fonts/DMSans-Medium.woff2) format('woff2');font-weight:500;font-display:swap}
@font-face{font-family:'DM Sans';src:url(/fonts/DMSans-Bold.woff2) format('woff2');font-weight:700;font-display:swap}
:root{--v:#7967FF;--vd:#5242D9;--ink:#0A0A0A;--mute:#525252;--faint:#737373;--lav:#F6F4FF;--line:#E7E4FF;--disp:"Clash Display","Space Grotesk",sans-serif;--sans:"DM Sans",system-ui,sans-serif}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:#fff;color:var(--ink);font:400 17px/1.65 var(--sans)}
a{color:var(--vd)}
.bar{position:sticky;top:0;z-index:10;background:rgba(255,255,255,.86);backdrop-filter:saturate(180%) blur(14px);-webkit-backdrop-filter:saturate(180%) blur(14px);border-bottom:1px solid #f0f0f0}
.top{max-width:1080px;height:64px;margin:0 auto;padding:0 24px;display:flex;align-items:center;justify-content:space-between}
.top img{height:30px;display:block;filter:brightness(0) saturate(100%) invert(43%) sepia(91%) saturate(2126%) hue-rotate(224deg) brightness(101%) contrast(101%)}
.pill{display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border-radius:999px;background:var(--v);color:#fff;font:600 14px var(--disp);text-decoration:none;border:0;cursor:pointer;white-space:nowrap}
.pill:hover{background:var(--vd)}
.pill.light{background:#fff;color:var(--vd);box-shadow:inset 0 0 0 1.5px var(--line)}
.pill.light:hover{box-shadow:inset 0 0 0 1.5px var(--v)}
.pill.big{padding:13px 24px;font-size:16px}
.hero{max-width:760px;margin:0 auto;padding:72px 24px 8px;text-align:center}
.hero h1{margin:0;font:500 clamp(2.3rem,6vw,4rem)/1.02 var(--disp);letter-spacing:-.03em}
.hero h1 span{display:block;color:var(--v)}
.hero .lead{margin:22px auto 0;max-width:56ch;color:var(--mute);font-size:18px}
.hero .acts{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:28px}
.hero .meta{margin-top:16px;font-size:13px;color:var(--faint)}
.toc{max-width:760px;margin:40px auto 0;padding:0 24px}
.toc ol{list-style:none;margin:0;padding:6px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;background:var(--lav);border-radius:999px}
.toc a{display:block;padding:7px 14px;border-radius:999px;font-size:14px;font-weight:500;color:var(--mute);text-decoration:none}
.toc a:hover{background:#fff;color:var(--ink)}
main.doc{max-width:760px;margin:0 auto;padding:16px 24px 40px;scroll-margin-top:64px}
.doc>h1:first-child,.doc>h1:first-child+p{display:none}
.doc>h1:first-child+p+p{display:none}
.doc h2{margin:64px 0 14px;font:500 clamp(1.6rem,3.4vw,2.1rem)/1.12 var(--disp);letter-spacing:-.02em;scroll-margin-top:84px}
.doc p{margin:0 0 14px}
.doc strong{font-weight:700}
.doc figure{margin:26px 0;padding:18px;background:var(--lav);border:1px solid var(--line);border-radius:24px}
.doc figure .fig svg{display:block;width:100%;height:auto;font-family:var(--sans)}
.doc figcaption{margin-top:10px;font-size:13px;color:var(--faint);text-align:center}
.tw{margin:20px 0 22px;overflow-x:auto;border:1px solid var(--line);border-radius:20px;box-shadow:0 18px 40px -30px rgba(121,103,255,.45)}
.doc table{width:100%;border-collapse:collapse;font-size:15px;line-height:1.5}
.doc th{background:var(--lav);text-align:left;font:600 13px var(--disp);letter-spacing:.1px;color:var(--vd);padding:12px 16px}
.doc td{padding:12px 16px;border-top:1px solid #F0EEFF;vertical-align:top;color:var(--mute)}
.doc td:first-child{color:var(--ink);font-weight:500}
.doc ol{counter-reset:s;list-style:none;margin:22px 0;padding:0;display:grid;gap:12px}
.doc ol>li{counter-increment:s;position:relative;padding:20px 22px 20px 70px;background:#fff;border:1px solid var(--line);border-radius:22px}
.doc ol>li::before{content:counter(s);position:absolute;left:20px;top:18px;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:var(--v);color:#fff;font:600 16px var(--disp)}
.doc ol>li p{margin:0;color:var(--mute)}
.doc ol>li strong{display:block;margin-bottom:4px;color:var(--ink);font:500 19px/1.3 var(--disp);letter-spacing:-.2px}
.doc ul{margin:16px 0 20px;padding:0;list-style:none;display:grid;gap:10px}
.doc ul>li{position:relative;padding-left:26px}
.doc ul>li::before{content:"";position:absolute;left:4px;top:.62em;width:9px;height:9px;border-radius:50%;background:var(--v)}
.doc ul>li p{margin:0;color:var(--mute)}
.doc ul>li strong{color:var(--ink)}
.code{position:relative;margin:8px 0 22px}
.doc pre{margin:0;padding:18px 20px;padding-right:110px;background:#F6F4FF;border:1px solid var(--line);border-radius:18px;white-space:pre-wrap;word-break:break-word;font:400 14.5px/1.6 ui-monospace,"SF Mono",Menlo,monospace;color:#2B2650}
.copy{position:absolute;top:10px;right:10px;padding:7px 14px;border-radius:999px;border:0;background:var(--v);color:#fff;font:600 13px var(--disp);cursor:pointer}
.copy:hover{background:var(--vd)}
.end{max-width:760px;margin:30px auto 0;padding:0 24px}
.end .card{padding:40px 32px;border-radius:32px;background:var(--v);color:#fff;text-align:center;box-shadow:0 30px 60px -30px rgba(121,103,255,.8)}
.end h2{margin:0;font:500 clamp(1.7rem,4vw,2.4rem)/1.1 var(--disp);letter-spacing:-.02em}
.end p{margin:12px auto 22px;max-width:48ch;color:rgba(255,255,255,.88)}
.end .pill{background:#fff;color:var(--ink)}
.end .pill:hover{background:#F6F4FF}
footer{max-width:1080px;margin:56px auto 0;padding:24px 24px 36px;border-top:1px solid #e5e5e5;display:flex;flex-wrap:wrap;justify-content:center;gap:8px 22px;font-size:13px;color:var(--faint)}
footer a{color:var(--faint);text-decoration:none}
footer a:hover{color:var(--ink)}
@media(max-width:640px){
  body{font-size:16px}
  .hero{padding-top:48px}
  .toc ol{border-radius:22px}
  .doc ol>li{padding:62px 18px 18px}
  .doc ol>li::before{left:18px;top:16px}
  .doc pre{padding-right:18px;padding-top:52px}
}
</style>
</head>
<body>
<header class="bar"><div class="top">
  <a href="/" aria-label="Ressources Ozirus"><img src="/logo.png" alt="Ozirus" height="30"></a>
  <a class="pill" href="https://ozirus.agency" target="_blank" rel="noopener">Diagnostic gratuit</a>
</div></header>

<section class="hero">
  <h1>${esc(title)}${info.tagline ? `<span>${esc(info.tagline)}</span>` : ''}</h1>
  ${info.description ? `<p class="lead">${esc(info.description)}</p>` : ''}
  <div class="acts">
    <a class="pill big" href="${esc(kitHref)}">${kitLabel} →</a>
    <a class="pill big light" href="#guide">Voir le guide</a>
  </div>
  <p class="meta">Kit offert par Ozirus Agency</p>
</section>

<nav class="toc" aria-label="Sommaire"><ol id="toc"></ol></nav>

<main class="doc" id="guide">
${body}
</main>

<section class="end"><div class="card">
  <h2>On le met en place ensemble ?</h2>
  <p>30 minutes, gratuit et sans engagement : on regarde ta situation réelle et on chiffre la suite.</p>
  <a class="pill big" href="https://ozirus.agency" target="_blank" rel="noopener">Réserver mon diagnostic gratuit →</a>
</div></section>

<footer>
  <a href="/">Toutes les ressources</a>
  <a href="https://ozirus.agency">ozirus.agency</a>
  <a href="mailto:wilfried@ozirus.agency">wilfried@ozirus.agency</a>
</footer>

<script>
(function(){
  var doc=document.querySelector('main.doc');
  // Tableaux dans un conteneur défilant (mobile).
  doc.querySelectorAll('table').forEach(function(t){var w=document.createElement('div');w.className='tw';t.parentNode.insertBefore(w,t);w.appendChild(t)});
  // Bouton « Copier » sur chaque bloc de texte à coller.
  doc.querySelectorAll('pre').forEach(function(p){
    var w=document.createElement('div');w.className='code';p.parentNode.insertBefore(w,p);w.appendChild(p);
    var b=document.createElement('button');b.type='button';b.className='copy';b.textContent='Copier';w.appendChild(b);
    b.addEventListener('click',function(){
      var t=p.innerText;
      (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent='Copié'},function(){
        var r=document.createRange();r.selectNodeContents(p);var s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Sélectionné'});
      setTimeout(function(){b.textContent='Copier'},1800);
    });
  });
  // Sommaire à partir des titres du Doc.
  var toc=document.getElementById('toc');
  doc.querySelectorAll('h2[id]').forEach(function(h){
    var li=document.createElement('li'),a=document.createElement('a');
    a.href='#'+h.id;a.textContent=h.textContent.split(' : ')[0];li.appendChild(a);toc.appendChild(li);
  });
})();
</script>
</body>
</html>
`;

const outFile = path.join(root, 'content/ressources', `${slug}.html`);
fs.writeFileSync(outFile, page);
console.log(`${path.relative(root, outFile)} : ${page.length} octets, ${widgetArgs.length} schéma(s)`);

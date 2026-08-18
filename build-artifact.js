// Builds artifact.html: the whole prototype as one self contained page
// (hash routed views, inlined CSS and JS, no external requests).
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');

const css = read('assets/css/style.css');
const engine = read('assets/js/engine.js');
let mainjs = read('assets/js/main.js');
let findjs = read('assets/js/find.js');
let wajs = read('assets/js/wa.js');
let socialjs = read('assets/js/social.js');
let index = read('index.html');

// Topbar and footer stay global so every view can reach home; the hero
// through the WhatsApp band become the home view.
const barStart = index.indexOf('<!-- ===== TOPBAR ===== -->');
const heroStart = index.indexOf('<!-- ===== HERO ===== -->');
const footStart = index.indexOf('<!-- ===== FOOTER ===== -->');
const footEnd = index.indexOf('<script src=');
let topbar = index.slice(barStart, heroStart);
let home = index.slice(heroStart, footStart);
let footer = index.slice(footStart, footEnd);

// Real subpages contribute everything between <main> and the footer
const bodyOf = f => f.slice(f.indexOf('<main'), f.indexOf('<footer'));
let waBody = bodyOf(read('whatsapp.html'));
let condBody = bodyOf(read('conditions.html'));

// Page links become hash views everywhere (markup and generated strings)
const toHash = s => s
  .replace(/href="index\.html"/g, 'href="#home"')
  .replace(/href="find\.html"/g, 'href="#find"')
  .replace(/href="whatsapp\.html"/g, 'href="#whatsapp"')
  .replace(/href="conditions\.html"/g, 'href="#conditions"')
  .replace(/href="inspire\.html"/g, 'href="#inspire"')
  .replace(/href="profile\.html"/g, 'href="#profile"');
topbar = toHash(topbar);
home = toHash(home);
footer = toHash(footer);
findjs = toHash(findjs);
waBody = toHash(waBody);
condBody = toHash(condBody);
socialjs = toHash(socialjs);
mainjs = mainjs.replace("location.href = 'find.html?' + q.toString();", "dmGo('find', q);");
wajs = wajs
  .replace(/location\.href = 'find\.html';/g, "dmGo('find');")
  .replace(/location\.href = 'conditions\.html';/g, "dmGo('conditions');");

const stub = (view, step, title, hl, text) => `
<div class="view" data-view="${view}" hidden><div class="stub-hero"><div class="wrap"><div class="stub-card">
<span class="stub-step">Build step ${step}</span>
<h1 class="display">${title} <span class="hl">${hl}</span></h1>
<p class="sub">${text}</p>
<a class="btn orange" href="#home"><span class="arw arw-l"></span>Back to the homepage</a>
</div></div></div></div>`;

const html = `<title>The Dream Machine</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
${css}
.view[hidden] { display: none; }
</style>

${topbar}

<div class="view" data-view="home">
${home}
</div>

<div class="view" data-view="find" hidden>
<main class="finder-main"><div class="wrap"><p class="crumb"><a href="#home"><span class="arw arw-l"></span>Back to the homepage</a></p><div id="wiz"></div><div id="results"></div></div></main>
</div>

<div class="view" data-view="whatsapp" hidden>
${waBody}
</div>

<div class="view" data-view="conditions" hidden>
${condBody}
</div>
${stub('inspire', 4, 'Your weekend', 'board', 'Discovery across sports arrives in a later build step: the best adventures anywhere, ranked by Dream Score.')}
${stub('profile', 4, 'Your adventure', 'profile', 'The persistent Dream Profile arrives in a later build step: airports, budget band, sport profiles and learned preferences.')}

${footer}

<script>
${engine}
</script>
<script>
${findjs}
</script>
<script>
${wajs}
</script>
<script>
${socialjs}
</script>
<script>
${mainjs}
</script>
<script>
function dmGo(view, q) {
  document.querySelectorAll('.view').forEach(v => { v.hidden = v.dataset.view !== view; });
  if (q) {
    if (q.get('from')) A.from = q.get('from');
    if (q.get('when') === 'This weekend') A.weekend = 0;
    const b = (q.get('budget') || '').match(/([0-9,]+)/);
    if (b) A.budget = parseInt(b[1].replace(',', ''), 10);
    if ((q.get('budget') || '').includes('No limit')) A.budget = 0;
    A.sport = 'kitesurf';
    step = 0; renderStep();
  }
  window.scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const v = a.getAttribute('href').slice(1);
  if (['home', 'find', 'whatsapp', 'conditions', 'inspire', 'profile'].includes(v)) { e.preventDefault(); dmGo(v); }
});
</script>
`;

fs.writeFileSync(path.join(__dirname, 'artifact.html'), html);
console.log('artifact.html written:', Math.round(html.length / 1024) + ' KB');

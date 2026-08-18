// The Dream Machine trip finder (build step 2)

const A = {
  sport: 'kitesurf', level: null, style: null,
  mode: 'simple', windBand: 'medium', windMin: 16, windMax: 24,
  weekend: 'any', from: 'London (any airport)', maxFlight: 4.5,
  budget: 800, gear: 'rent', len: 'mid'
};

// Prefill from the homepage quick search
(() => {
  const q = new URLSearchParams(location.search);
  if (q.get('sport')) A.sport = q.get('sport');
  if (q.get('from')) A.from = q.get('from');
  const when = q.get('when') || '';
  if (when === 'This weekend') A.weekend = 0;
  const len = q.get('len') || '';
  if (len.startsWith('2')) A.len = 'short';
  if (len.startsWith('5')) A.len = 'long';
  const b = (q.get('budget') || '').match(/([0-9,]+)/);
  if (b) A.budget = parseInt(b[1].replace(',', ''), 10);
  if ((q.get('budget') || '').includes('No limit')) A.budget = 0;
})();

const wiz = document.getElementById('wiz');
const resultsEl = document.getElementById('results');
let step = 0;

const SPORTS = [
  { v: 'kitesurf', ico: '🪁', label: 'Kitesurf', live: true },
  { v: 'surf', ico: '🏄', label: 'Surf' }, { v: 'ski', ico: '⛷️', label: 'Ski' },
  { v: 'sail', ico: '⛵', label: 'Sail' }, { v: 'windsurf', ico: '🌬️', label: 'Windsurf' },
  { v: 'hike', ico: '🥾', label: 'Hike' }
];

function progress(n) {
  return `<div class="wiz-progress"><span>Question ${n} of 7</span><div class="wiz-bar"><i style="width:${Math.round(n / 7 * 100)}%"></i></div></div>`;
}
function opts(list, key, cls) {
  return `<div class="wiz-opts ${cls || ''}">` + list.map(o =>
    `<button class="wiz-opt" data-key="${key}" data-v="${o.v}">
      ${o.ico ? `<span class="ico">${o.ico}</span>` : ''}
      <span class="lbl">${o.label}</span>
      ${o.hint ? `<span class="hint">${o.hint}</span>` : ''}
    </button>`).join('') + '</div>';
}
function back(n) { return n > 0 ? `<button class="wiz-back" data-back="1"><span class="arw arw-l"></span>Back</button>` : ''; }

const STEPS = [
  () => `${progress(1)}<h2 class="display">What are we <span class="hl">chasing</span>?</h2>
    ${opts(SPORTS.map(s => ({ v: s.v, ico: s.ico, label: s.label, hint: s.live ? 'Live in V1' : 'Arriving later' })), 'sport', 'grid6')}
    <p class="wiz-note">The prototype's conditions engine covers kitesurfing. Other sports reuse the same machinery later.</p>`,

  () => `${progress(2)}${back(1)}<h2 class="display">What is your <span class="hl">level</span>?</h2>
    ${opts([
      { v: 'first', ico: '🌱', label: 'First timer', hint: 'Never flown a kite' },
      { v: 'learn', ico: '📈', label: 'Can ride, want instruction', hint: 'Lessons included' },
      { v: 'independent', ico: '🪁', label: 'Independent rider', hint: 'No supervision needed' },
      { v: 'advanced', ico: '🔥', label: 'Advanced', hint: 'Send it' }
    ], 'level')}`,

  () => `${progress(3)}${back(2)}<h2 class="display">What does a perfect day <span class="hl">look like</span>?</h2>
    ${opts([
      { v: 'flat', ico: '🏝️', label: 'Flat water', hint: 'Lagoons and glass' },
      { v: 'freeride', ico: '🛹', label: 'Freeride', hint: 'Cruise everything' },
      { v: 'bigair', ico: '🚀', label: 'Big air', hint: 'Strong wind, big jumps' },
      { v: 'waves', ico: '🌊', label: 'Waves', hint: 'Ride swell' },
      { v: 'any', ico: '🤷', label: 'Surprise me', hint: 'Best overall' }
    ], 'style')}`,

  () => `${progress(4)}${back(3)}<h2 class="display">How much <span class="hl">wind</span> do you want?</h2>
    ${A.mode === 'simple' ? opts([
      { v: 'light', ico: '🍃', label: 'Light', hint: '12 to 17 knots' },
      { v: 'medium', ico: '🌬️', label: 'Medium', hint: '16 to 23 knots' },
      { v: 'strong', ico: '💨', label: 'Strong', hint: '21 to 30 knots' },
      { v: 'any', ico: '🤷', label: 'Not sure', hint: 'We will judge it' }
    ], 'windBand') + `<p class="wiz-note"><a href="#" id="expertToggle">Rider who knows their numbers? Switch to expert mode</a></p>`
    : `<div class="wiz-expert">
        <label>Lightest wind you would travel for <input type="number" id="wMin" value="${A.windMin}" min="8" max="30"> kt</label>
        <label>Comfortable maximum <input type="number" id="wMax" value="${A.windMax}" min="12" max="40"> kt</label>
        <button class="btn orange" id="expertGo">That is my range<span class="arw"></span></button>
      </div><p class="wiz-note"><a href="#" id="simpleToggle">Back to simple mode</a></p>`}`,

  () => {
    const wk = DM.weekends();
    return `${progress(5)}${back(4)}<h2 class="display">When can you <span class="hl">get away</span>?</h2>
    ${opts([{ v: 'any', ico: '🗓️', label: 'Any of the next 4 weekends', hint: 'We pick the best window' },
      ...wk.map(w => ({ v: String(w.idx), ico: '📆', label: w.label }))], 'weekend', 'grid1')}`;
  },

  () => `${progress(6)}${back(5)}<h2 class="display">Where are you <span class="hl">flying from</span>?</h2>
    <div class="wiz-inline">
      <select id="fromSel">
        ${['London (any airport)', 'Manchester', 'Bristol', 'Liverpool', 'Glasgow', 'Edinburgh'].map(c => `<option${c === A.from ? ' selected' : ''}>${c}</option>`).join('')}
      </select>
    </div>
    ${opts([
      { v: '3', ico: '🛫', label: 'Short hops only', hint: 'Under 3 hours' },
      { v: '4.5', ico: '✈️', label: 'Medium haul is fine', hint: 'Under 4.5 hours' },
      { v: '99', ico: '🌍', label: 'Anywhere with wind', hint: 'No limit' }
    ], 'maxFlight')}`,

  () => `${progress(7)}${back(6)}<h2 class="display">Budget and <span class="hl">gear</span>?</h2>
    <div class="wiz-gear">
      <button class="wiz-chip ${A.gear === 'rent' ? 'on' : ''}" data-gear="rent">🎒 Rent everything there</button>
      <button class="wiz-chip ${A.gear === 'own' ? 'on' : ''}" data-gear="own">🧳 Bringing my own kit</button>
    </div>
    ${opts([
      { v: '500', ico: '💷', label: 'Under £500' }, { v: '700', ico: '💷', label: 'Under £700' },
      { v: '800', ico: '💷', label: 'Under £800' }, { v: '1200', ico: '💷', label: 'Under £1,200' },
      { v: '0', ico: '🤑', label: 'No limit' }
    ], 'budget')}
    <p class="wiz-note">That is enough for us to start searching. Everything else we learn as you go.</p>`
];

function renderStep() {
  resultsEl.innerHTML = '';
  wiz.style.display = '';
  wiz.innerHTML = `<div class="qcard">${STEPS[step]()}</div>`;
  wiz.querySelectorAll('.wiz-opt').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.key; let v = b.dataset.v;
    if (k === 'sport' && v !== 'kitesurf') {
      A.sport = 'kitesurf';
      wiz.querySelector('.qcard').insertAdjacentHTML('beforeend',
        `<div class="wiz-notice">That vertical arrives in a later version. The prototype rides on: <b>kitesurf</b>.
         <button class="btn orange" id="contKite">Continue with kitesurf<span class="arw"></span></button></div>`);
      document.getElementById('contKite').addEventListener('click', () => { step = 1; renderStep(); });
      return;
    }
    if (k === 'weekend') v = v === 'any' ? 'any' : parseInt(v, 10);
    if (k === 'maxFlight') v = parseFloat(v);
    if (k === 'budget') v = parseInt(v, 10);
    A[k] = v;
    if (k === 'maxFlight') A.from = document.getElementById('fromSel').value;
    if (step === 6) { runSearch(); return; }
    step++; renderStep();
  }));
  const bk = wiz.querySelector('[data-back]');
  if (bk) bk.addEventListener('click', () => { step--; renderStep(); });
  const ex = document.getElementById('expertToggle');
  if (ex) ex.addEventListener('click', e => { e.preventDefault(); A.mode = 'expert'; renderStep(); });
  const si = document.getElementById('simpleToggle');
  if (si) si.addEventListener('click', e => { e.preventDefault(); A.mode = 'simple'; renderStep(); });
  const eg = document.getElementById('expertGo');
  if (eg) eg.addEventListener('click', () => {
    A.windMin = parseInt(document.getElementById('wMin').value, 10) || 16;
    A.windMax = parseInt(document.getElementById('wMax').value, 10) || 24;
    step++; renderStep();
  });
  wiz.querySelectorAll('[data-gear]').forEach(c => c.addEventListener('click', () => {
    A.gear = c.dataset.gear;
    wiz.querySelectorAll('[data-gear]').forEach(x => x.classList.toggle('on', x.dataset.gear === A.gear));
  }));
}

// ---------- results ----------
function bandLabel() {
  const [lo, hi] = DM.windBand(A);
  return `${lo} to ${hi} kt`;
}
function levelLabel() {
  return { first: 'First timer', learn: 'Learning rider', independent: 'Independent rider', advanced: 'Advanced rider' }[A.level] || 'Rider';
}
function confLabel(c) { return c >= 0.8 ? 'High' : c >= 0.65 ? 'Medium' : 'Low'; }
function scoreCls(t) { return t >= 85 ? 'hot' : t >= 70 ? 'ok' : 'cool'; }

function why(r, wkLabel) {
  const styleTxt = { flat: 'flat water', freeride: 'easy freeride water', bigair: 'strong wind for big air',
    waves: 'wave riding', any: 'the best overall conditions' }[A.style];
  const budgetTxt = A.budget ? `under £${A.budget}` : 'any budget';
  return `You asked for ${styleTxt}, wind around ${bandLabel()} and ${budgetTxt} from ${A.from}. ` +
    `${r.spot.name} is the strongest match for ${wkLabel}.`;
}

function card(r, wk, top) {
  const w = wk[r.wIdx];
  const pct = x => Math.round(x * 100);
  return `<article class="result ${top ? 'top' : ''}" data-spot="${r.spot.id}">
    ${top ? '<div class="top-tag">Top pick</div>' : ''}
    <div class="res-head">
      <div>
        <h3>🪁 ${r.spot.name} <span class="flag">${r.spot.flag}</span></h3>
        <p class="res-sub">${r.spot.country} · ${w.label}</p>
      </div>
      <div class="score-chip ${scoreCls(r.total)}"><b>${r.total}</b><span>Dream Score</span></div>
    </div>
    <ul class="res-why">
      <li>🌬️ Around ${r.fc.windAvg} kt, ${r.fc.goodDays} of 4 good riding days</li>
      <li>📈 Forecast confidence ${confLabel(r.fc.conf)} (${pct(r.fc.conf)}%)</li>
      <li>✈️ ${r.spot.flightHrs} hr flight, ${r.spot.transferMin} min transfer</li>
      <li>🏨 Stay and transfers included${A.gear === 'rent' ? ' · 🪁 rental included' : ''}${A.level === 'learn' || A.level === 'first' ? ' · 🎓 lessons included' : ''}</li>
      <li>💰 <b>£${r.p} per person</b>, everything in</li>
    </ul>
    <p class="res-pick">${why(r, w.label)} <span class="res-vibe">${r.spot.vibe}.</span></p>
    <details class="res-break">
      <summary>Open the score</summary>
      ${['conditions', 'confidence', 'fit', 'travel', 'value', 'vibe'].map(k =>
        `<div class="score-row"><span>${{ conditions: 'Conditions', confidence: 'Confidence', fit: 'Skill fit', travel: 'Travel', value: 'Value', vibe: 'Vibe' }[k]}</span>
         <span class="bar"><i style="width:${pct(r.parts[k])}%"></i></span><span class="v">${pct(r.parts[k])}</span></div>`).join('')}
    </details>
    <div class="res-actions">
      <button class="btn orange" data-book="${r.spot.id}">Book</button>
      <button class="btn ghost" data-watch="${r.spot.id}">Watch this trip</button>
      <button class="btn ghost" data-wait="${r.spot.id}">Wait for better conditions</button>
    </div>
  </article>`;
}

let sortMode = 'score';
function runSearch() {
  wiz.style.display = 'none';
  const { results, gated, weekends: wk } = DM.search(A);
  if (sortMode === 'price') results.sort((a, b) => a.p - b.p);
  const chips = [`🪁 Kitesurf`, levelLabel(), bandLabel(), A.weekend === 'any' ? 'Next 4 weekends' : wk[A.weekend].label,
    `From ${A.from}`, A.budget ? `Under £${A.budget}` : 'No budget cap', A.gear === 'rent' ? 'Renting gear' : 'Own gear'];
  let html = `<div class="res-summary">
      <div class="res-chips">${chips.map(c => `<span>${c}</span>`).join('')}</div>
      <div class="res-tools">
        <button class="btn ghost" id="editAns">Change answers</button>
        <button class="btn ghost" id="cheaper">${sortMode === 'price' ? 'Rank by score' : 'Show me cheaper'}</button>
      </div>
    </div>`;
  if (!results.length) {
    html += `<div class="advisory">Nothing honest to sell you this window. The forecast does not meet your bar, and we will not pretend otherwise.
      <a class="btn orange" href="whatsapp.html">Set a Dream Alert instead<span class="arw"></span></a></div>`;
  } else {
    if (results[0].total < 80 && sortMode === 'score') {
      html += `<div class="advisory">Honestly? Nothing is exceptional in this window. ${results[0].spot.name} at ${results[0].total} is decent, not dreamy.
        Waiting is smart: tell the concierge to watch it for you. <a class="btn orange" href="whatsapp.html">Set a Dream Alert<span class="arw"></span></a></div>`;
    }
    html += `<div class="res-grid">${results.map((r, i) => card(r, wk, i === 0 && sortMode === 'score')).join('')}</div>`;
  }
  if (gated.length) {
    html += `<div class="gated"><h3>Removed for your level</h3>
      <p>The forecast in this window is beyond what a newer rider should be under, so these dropped out of your results whatever the price:</p>
      ${gated.map(g => `<p class="gated-row"><b>${g.spot.name}</b>: ${g.reason}</p>`).join('')}</div>`;
  }
  resultsEl.innerHTML = html;

  document.getElementById('editAns').addEventListener('click', () => { step = 0; renderStep(); });
  document.getElementById('cheaper').addEventListener('click', () => { sortMode = sortMode === 'price' ? 'score' : 'price'; runSearch(); });
  resultsEl.querySelectorAll('[data-book]').forEach(b => b.addEventListener('click', () => bookModal(b.dataset.book)));
  resultsEl.querySelectorAll('[data-watch]').forEach(b => b.addEventListener('click', () => watch(b.dataset.watch)));
  resultsEl.querySelectorAll('[data-wait]').forEach(b => b.addEventListener('click', () => waitFor(b.dataset.wait)));
  window.scrollTo(0, 0);
}

function findResult(id) {
  const { results } = DM.search(A);
  return results.find(r => r.spot.id === id);
}

function bookModal(id) {
  const r = findResult(id); if (!r) return;
  const nights = A.len === 'short' ? 2 : A.len === 'long' ? 6 : 3;
  const flight = Math.round(r.p * 0.38), stay = Math.round(r.p * 0.34), transfer = Math.round(r.p * 0.06);
  const extras = r.p - flight - stay - transfer;
  document.body.insertAdjacentHTML('beforeend', `<div class="modal-wrap" id="modal">
    <div class="modal">
      <h3 class="display">Your ${r.spot.name} package</h3>
      <table class="pkg">
        <tr><td>✈️ Flights from ${A.from}</td><td>£${flight}</td></tr>
        <tr><td>🏨 ${nights} nights near the spot</td><td>£${stay}</td></tr>
        <tr><td>🚐 Transfers both ways</td><td>£${transfer}</td></tr>
        <tr><td>${A.gear === 'rent' ? '🪁 Kite and board rental' : '🎒 Kit carriage'}${A.level === 'learn' || A.level === 'first' ? ' + lessons' : ''}</td><td>£${extras}</td></tr>
        <tr class="tot"><td>Total per person</td><td>£${r.p}</td></tr>
      </table>
      <p class="modal-note">The prototype stops here: payment, names and tickets are out of scope. In the real product this is one checkout.</p>
      <div class="res-actions">
        <button class="btn orange" id="mClose">Got it</button>
        <button class="btn ghost" id="mWatch">Watch instead</button>
      </div>
    </div></div>`);
  document.getElementById('mClose').addEventListener('click', () => document.getElementById('modal').remove());
  document.getElementById('mWatch').addEventListener('click', () => { document.getElementById('modal').remove(); watch(id); });
}

function watch(id) {
  const list = JSON.parse(localStorage.getItem('dm.watch') || '[]');
  if (!list.includes(id)) list.push(id);
  localStorage.setItem('dm.watch', JSON.stringify(list));
  const r = findResult(id);
  toast(`Watching ${r ? r.spot.name : id}. The concierge will message you when it beats your threshold. <a href="whatsapp.html">Preview it<span class="arw"></span></a>`);
}

function waitFor(id) {
  const wk = DM.weekends();
  let best = null;
  for (let w = 0; w < 4; w++) {
    const s = DM.score(DM.SPOTS.find(x => x.id === id), A, w);
    if (!s.gated && !s.over && (!best || s.total > best.total)) best = s;
  }
  const el = resultsEl.querySelector(`[data-spot="${id}"]`);
  if (el && best) {
    el.insertAdjacentHTML('beforeend', `<div class="wait-note">Patience pays: the best window we can see is <b>${wk[best.wIdx].label}</b> at a projected <b>${best.total}</b>. We would wait, and watch it for you.</div>`);
  }
}

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 6000);
}

renderStep();

// The Dream Machine WhatsApp concierge simulator (build step 3)
// Rule based chat over the same engine as the trip finder.

const PROFILE = {
  sport: 'kitesurf', level: 'independent', style: 'flat', mode: 'simple', windBand: 'medium',
  windMin: 16, windMax: 24, weekend: 'any', from: 'London (any airport)', maxFlight: 4.5,
  budget: 800, gear: 'rent', len: 'mid'
};
(() => {
  const saved = localStorage.getItem('dm.search');
  if (!saved) return;
  const q = new URLSearchParams(saved);
  if (q.get('from')) PROFILE.from = q.get('from');
  const b = (q.get('budget') || '').match(/([0-9,]+)/);
  if (b) PROFILE.budget = parseInt(b[1].replace(',', ''), 10);
})();

const WA = {
  muted: JSON.parse(localStorage.getItem('dm.muted') || '[]'),
  watch: JSON.parse(localStorage.getItem('dm.watch') || '[]'),
  threshold: parseInt(localStorage.getItem('dm.threshold') || '85', 10),
  save() {
    localStorage.setItem('dm.muted', JSON.stringify(this.muted));
    localStorage.setItem('dm.watch', JSON.stringify(this.watch));
    localStorage.setItem('dm.threshold', String(this.threshold));
  }
};

const chat = document.getElementById('waChat');
const wk = DM.weekends();

function now() {
  return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

function addMsg(html, who, chips) {
  const div = document.createElement('div');
  div.className = who === 'out' ? 'wa-in wa-out' : 'wa-in';
  div.innerHTML = html + `<span class="t">${now()}</span>`;
  chat.appendChild(div);
  if (chips && chips.length) {
    const row = document.createElement('div');
    row.className = 'wa-chips';
    chips.forEach(c => {
      const b = document.createElement('button');
      b.className = 'wa-chip';
      b.textContent = c.label;
      b.addEventListener('click', () => c.act());
      row.appendChild(b);
    });
    chat.appendChild(row);
  }
  chat.scrollTop = chat.scrollHeight;
}

function typing(onDone, delay) {
  const el = document.createElement('div');
  el.className = 'wa-in wa-typing';
  el.innerHTML = '<i></i><i></i><i></i>';
  chat.appendChild(el);
  chat.scrollTop = chat.scrollHeight;
  setTimeout(() => { el.remove(); onDone(); }, delay || 700);
}

function bot(html, chips, delay) { typing(() => addMsg(html, 'in', chips), delay); }

// ---------- searches over the shared engine ----------
function ranked(filter) {
  const { results } = DM.search(PROFILE);
  let list = results.filter(r => !WA.muted.includes(r.spot.id));
  if (filter) list = list.filter(filter);
  return list;
}
function spotByName(txt) {
  return DM.SPOTS.find(s => txt.includes(s.name.toLowerCase()) || txt.includes(s.id));
}
function tripChips(r, extra) {
  const chips = [
    { label: 'See trip', act: () => { location.href = 'find.html'; } },
    { label: 'Watch this trip', act: () => watchSpot(r.spot) },
    { label: 'Mute ' + r.spot.name, act: () => muteSpot(r.spot.name.toLowerCase()) }
  ];
  return extra ? [extra, ...chips] : chips;
}
function tripLine(r) {
  const w = wk[r.wIdx];
  return `🪁 <b>${r.spot.name}</b> ${r.spot.flag} scores <b>${r.total}</b> for your kite profile.<br>` +
    `${w.label}. Around ${r.fc.windAvg} kt, ${r.fc.goodDays} of 4 good days. £${r.p} all in.`;
}

function watchSpot(spot) {
  if (!WA.watch.includes(spot.id)) WA.watch.push(spot.id);
  WA.save(); renderPrefs();
  bot(`Watching <b>${spot.name}</b>. You will hear from me when it beats ${WA.threshold}, and if the price moves.`);
}
function muteSpot(txt) {
  const s = spotByName(txt);
  if (!s) { bot('Which spot should I mute?'); return; }
  if (!WA.muted.includes(s.id)) WA.muted.push(s.id);
  WA.save(); renderPrefs();
  const alts = ranked().slice(0, 2).map(r => r.spot.name);
  bot(`Got it. <b>${s.name}</b> is muted.` + (alts.length ? ` Best alternatives right now are <b>${alts.join('</b> and <b>')}</b>.` : ''),
    alts.length ? [{ label: 'Show ' + alts[0], act: () => showBest() }] : null);
}

function showBest(filter, intro) {
  const list = ranked(filter);
  if (!list.length) { bot('Nothing honest to send you for that. I will keep watching.'); return; }
  const r = list[0];
  bot((intro || 'Best match right now:') + '<br><br>' + tripLine(r), tripChips(r));
}

// ---------- free text understanding ----------
function handle(text) {
  addMsg(esc(text), 'out');
  const t = text.toLowerCase().trim();
  const notMatch = t.match(/^not\s+([a-z\s]+?)(\s+again)?$/);
  if (notMatch || t.startsWith('mute ')) { muteSpot(notMatch ? notMatch[1] : t.replace('mute ', '')); return; }
  if (t.includes('unmute') || t.includes('reset')) {
    WA.muted = []; WA.save(); renderPrefs(); bot('All destinations are back on the board.'); return;
  }
  if (t.includes('warmer')) { showBest(r => r.spot.warm, 'Warm water it is. Best warm option:'); return; }
  if (t.includes('cheap') || t.includes('budget')) {
    const list = ranked().sort((a, b) => a.p - b.p);
    if (list.length) bot('Cheapest trip that still clears your bar:<br><br>' + tripLine(list[0]), tripChips(list[0]));
    return;
  }
  const s = spotByName(t);
  if (s) {
    let best = null;
    for (let w = 0; w < 4; w++) {
      const sc = DM.score(s, PROFILE, w);
      if (!sc.gated && !sc.over && (!best || sc.total > best.total)) best = sc;
    }
    if (best) bot(`Best window for <b>${s.name}</b> is <b>${wk[best.wIdx].label}</b> at a projected <b>${best.total}</b>.`, tripChips(best));
    else bot(`${s.name} does not clear your bar in the next four weekends. I will say so the moment it does.`);
    return;
  }
  if (t.includes('weekend') || t.includes('anything good') || t.includes('good?')) {
    showBest(null, 'For your next free weekend, this is the one:'); return;
  }
  if (t.includes('help') || t.includes('what can')) { intro(true); return; }
  bot('I can answer things like "anything good next weekend", "somewhere warmer", "cheaper", "not Dakhla again" or just name a spot.', [
    { label: 'Anything good next weekend?', act: () => handle('anything good next weekend') },
    { label: 'Somewhere warmer', act: () => handle('somewhere warmer') }
  ]);
}

// ---------- proactive scenarios (simulated time passing) ----------
const SCENARIOS = {
  spike() {
    const list = ranked();
    if (!list.length) { bot('Everything is muted, so no alerts would fire.'); return; }
    const r = list[0];
    bot(`🔥 <b>IT'S ON. ${r.spot.name} just passed your ${WA.threshold} threshold.</b><br><br>` +
      `${wk[r.wIdx].label} is now <b>${r.total}/100</b> for your kite profile.<br><br>` +
      `🌬️ ${r.fc.windAvg} kt and ${r.spot.water === 'flat' ? 'flat water' : 'workable water'}<br>` +
      `📸 14 live reports from the beach in the past hour agree with the forecast<br>` +
      `✈️ Fits your departure window from ${PROFILE.from}<br>💰 £${r.p} all in`,
      tripChips(r, { label: 'See live reports', act: () => { location.href = 'conditions.html'; } }));
  },
  price() {
    const list = ranked();
    const watched = list.find(r => WA.watch.includes(r.spot.id)) || list[0];
    if (!watched) return;
    const drop = 40 + Math.round(watched.p * 0.08);
    bot(`The ${watched.spot.name} trip you are watching just dropped <b>£${drop}</b>.<br>` +
      `Conditions hold at ${watched.total}/100. New price <b>£${watched.p - drop}pp</b>.<br>Want me to hold the itinerary?`,
      [{ label: 'Hold it', act: () => bot('Held for 24 hours. The real product would take a deposit here; the prototype stops at the door.') },
       ...tripChips(watched)]);
  },
  turn() {
    const list = ranked();
    const watched = list.find(r => WA.watch.includes(r.spot.id)) || list.find(r => r.spot.id === 'alvor') || list[1] || list[0];
    const alt = list.find(r => r.spot.id !== (watched && watched.spot.id));
    if (!watched || !alt) return;
    bot(`Heads up: I would hold off on <b>${watched.spot.name}</b> this weekend. The forecast improved on paper, but the wind direction turned against your kind of water. ` +
      `<b>${alt.spot.name}</b> looks substantially better.`,
      [{ label: 'Show ' + alt.spot.name, act: () => bot(tripLine(alt), tripChips(alt)) },
       { label: 'Keep my plans', act: () => bot('Understood. I will keep watching both and warn you if it gets worse.') }]);
  },
  pretrip() {
    const list = ranked();
    const r = list.find(x => WA.watch.includes(x.spot.id)) || list[0];
    if (!r) return;
    bot(`Your <b>${r.spot.name}</b> weekend is looking excellent.<br><br>` +
      `Friday ⭐⭐⭐⭐<br>Saturday ⭐⭐⭐⭐⭐<br>Sunday ⭐⭐⭐⭐<br><br>` +
      `Best session: <b>Saturday 13:00 to 17:00</b>.<br>` +
      `Transfer, rental booking and launch guidance are in your trip pack.`,
      [{ label: 'Packing list', act: () => bot('Pack: harness, wetsuit 3/2, sunscreen, licence for rental gear, cash for the beach cafe. Kites and board are waiting at the centre.') }]);
  },
  arrived() {
    bot(`You are in Dakhla. Wind is coming up earlier than expected today.<br>` +
      `Your best window is <b>11:30 to 15:30</b>. Launch from the north corner of the lagoon, the shuttle leaves at 11:00.`,
      [{ label: 'Log a report', act: () => {
          bot(`One tap and done: 🔥 Epic, 24 kt, flat, quiet.<br><br>Published to Conditions Now.`);
          setTimeout(() => bot(`Your report helped <b>82 people</b> understand today's conditions. That is the flywheel turning.`,
            [{ label: 'See Conditions Now', act: () => { location.href = 'conditions.html'; } }]), 1600);
        } },
       { label: 'Directions', act: () => bot('Pinned: north lagoon launch, 12 minutes from camp. The real product opens your maps app here.') }]);
  }
};

// ---------- preferences card ----------
function renderPrefs() {
  const mutedEl = document.getElementById('mutedList');
  mutedEl.innerHTML = WA.muted.length
    ? WA.muted.map(id => {
        const s = DM.SPOTS.find(x => x.id === id);
        return `<button class="wiz-chip on" data-unmute="${id}">${s ? s.name : id} ✕</button>`;
      }).join('')
    : '<span class="muted-none">Nothing muted</span>';
  mutedEl.querySelectorAll('[data-unmute]').forEach(b => b.addEventListener('click', () => {
    WA.muted = WA.muted.filter(x => x !== b.dataset.unmute);
    WA.save(); renderPrefs();
  }));
  document.getElementById('thVal').textContent = WA.threshold;
}

function intro(again) {
  bot(`${again ? 'Quick reminder of what I do.' : 'This is the concierge that messages first.'}<br><br>` +
    `You gave me a mandate: kitesurf, around ${DM.windBand(PROFILE)[0]} to ${DM.windBand(PROFILE)[1]} kt, under £${PROFILE.budget} from ${PROFILE.from}. ` +
    `I watch the forecast and the live reports, and I speak up only above your threshold of ${WA.threshold}.<br><br>` +
    `Try me: "anything good next weekend", "somewhere warmer", or "not Dakhla again". ` +
    `The buttons on the left simulate time passing.`,
    [{ label: 'Anything good next weekend?', act: () => handle('anything good next weekend') }]);
}

// ---------- wire up ----------
document.querySelectorAll('[data-scenario]').forEach(b =>
  b.addEventListener('click', () => SCENARIOS[b.dataset.scenario]()));

const input = document.getElementById('waText');
document.getElementById('waSend').addEventListener('click', send);
input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
function send() {
  const v = input.value.trim();
  if (!v) return;
  input.value = '';
  handle(v);
}

const th = document.getElementById('thRange');
th.value = WA.threshold;
th.addEventListener('input', () => { WA.threshold = parseInt(th.value, 10); WA.save(); renderPrefs(); });

renderPrefs();
intro(false);

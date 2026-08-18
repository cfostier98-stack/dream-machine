// Conditions Now: the social evidence layer (build step 3)
// Every number here is simulated for the prototype.

const STATUS = {
  on: { label: "🔥 IT'S ON", cls: 'st-on' },
  excellent: { label: '🟢 Excellent', cls: 'st-ex' },
  watch: { label: '🟡 Worth watching', cls: 'st-wa' },
  avg: { label: '⚪ Average', cls: 'st-av' },
  no: { label: '🔴 Not worth travelling for', cls: 'st-no' }
};
const SPORT_LABEL = { kite: 'Kitesurfing', surf: 'Surfing', ski: 'Skiing', sail: 'Sailing', hike: 'Hiking', wind: 'Windsurfing' };

let REPORTS = [
  { spot: 'Dakhla', country: 'Morocco', flag: '🇲🇦', sport: 'kite', emoji: '🪁', grad: 'g-desert', status: 'on',
    stats: '25kt · Flat water', quote: '25 knots, butter flat water. Absolutely firing.',
    mins: 18, reports: 14, up: 31, user: 'Yara', level: 'Advanced rider', badge: 'Posted from destination',
    region: 'na', price: 594, flightHrs: 3.8, score: 96, proof: '27 users are here · 14 from London considering this weekend · 4 local experts confirm' },
  { spot: 'Ericeira', country: 'Portugal', flag: '🇵🇹', sport: 'surf', emoji: '🏄', grad: 'g-ocean', status: 'on',
    stats: '1.6m · 12 sec · Offshore', quote: 'Clean sets at head high, offshore and almost nobody out.',
    mins: 11, reports: 9, up: 24, user: 'Tomas', level: 'Intermediate surfer', badge: 'Verified traveller',
    region: 'eu', price: 412, flightHrs: 2.7, score: 94, proof: '12 users are here · 9 from London considering this weekend · 2 local experts confirm' },
  { spot: 'Verbier', country: 'Switzerland', flag: '🇨🇭', sport: 'ski', emoji: '⛷️', grad: 'g-alpine', status: 'excellent',
    stats: '30cm overnight · Clear', quote: '30cm overnight. First tracks above 2,200m.',
    mins: 42, reports: 31, up: 47, user: 'Camille', level: 'Expert skier', badge: 'Local',
    region: 'eu', price: 655, flightHrs: 1.8, score: 92 },
  { spot: 'Fuerteventura', country: 'Canary Islands', flag: '🇪🇸', sport: 'kite', emoji: '🪁', grad: 'g-lagoon', status: 'excellent',
    stats: '22kt building · Lagoon', quote: 'Local report: wind is building earlier than forecast. Expect 25kt from 13:00.',
    mins: 26, reports: 11, up: 19, user: 'Sotavento Kite Centre', level: 'Kite school', badge: 'Local expert',
    region: 'eu', price: 610, flightHrs: 4.2, score: 90 },
  { spot: 'Paros', country: 'Greece', flag: '🇬🇷', sport: 'sail', emoji: '⛵', grad: 'g-sea', status: 'excellent',
    stats: '18kt Meltemi · Slight sea', quote: 'Perfect force 5 between the islands. Full main and grins all round.',
    mins: 74, reports: 6, up: 12, user: 'Elena', level: 'Day skipper', badge: 'Verified traveller',
    region: 'eu', price: 520, flightHrs: 3.9, score: 89 },
  { spot: 'Dolomites', country: 'Italy', flag: '🇮🇹', sport: 'hike', emoji: '🥾', grad: 'g-forest', status: 'excellent',
    stats: 'Dry trails · 19°C · Clear', quote: 'Dry rock, cool air, views forever on the Alta Via.',
    mins: 95, reports: 8, up: 15, user: 'Jonas', level: 'Regular hiker', badge: 'Verified traveller',
    region: 'eu', price: 380, flightHrs: 2.1, score: 87 },
  { spot: 'Tarifa', country: 'Spain', flag: '🇪🇸', sport: 'kite', emoji: '🪁', grad: 'g-lagoon', status: 'watch',
    stats: '17kt now · 25kt tomorrow', quote: 'Levante is teasing. Tomorrow looks like the day.',
    mins: 53, reports: 7, up: 9, user: 'Marco', level: 'Independent rider', badge: 'Local',
    region: 'eu', price: 486, flightHrs: 2.9, score: 78 },
  { spot: 'Chamonix', country: 'France', flag: '🇫🇷', sport: 'hike', emoji: '🥾', grad: 'g-alpine', status: 'watch',
    stats: 'Fresh snow above 2,600m', quote: 'High routes are icing up. Valley walks still lovely.',
    mins: 130, reports: 12, up: 8, user: 'Aiguille Guides', level: 'Mountain guides', badge: 'Local expert',
    region: 'eu', price: 445, flightHrs: 1.7, score: 74 },
  { spot: 'Lo Stagnone', country: 'Sicily', flag: '🇮🇹', sport: 'kite', emoji: '🪁', grad: 'g-lagoon', status: 'avg',
    stats: '13kt · Flat', quote: 'Light but rideable on the big kite. Lagoon is warm.',
    mins: 210, reports: 4, up: 5, user: 'Priya', level: 'Learning rider', badge: 'Verified traveller',
    region: 'eu', price: 505, flightHrs: 3.2, score: 66 },
  { spot: 'Alvor', country: 'Portugal', flag: '🇵🇹', sport: 'kite', emoji: '🪁', grad: 'g-sea', status: 'no',
    stats: '8kt · Glassy', quote: '8 knots and glassy. Bring a book.',
    mins: 380, reports: 3, up: 6, user: 'Ben', level: 'Independent rider', badge: 'Verified traveller',
    region: 'eu', price: 448, flightHrs: 2.8, score: 41 }
];

const MY_SPORTS = ['kite', 'wind'];
let activeFilter = 'anywhere';

function relevance(mins) {
  if (mins < 60) return { label: 'HIGH relevance', cls: 'rel-hi' };
  if (mins < 240) return { label: 'MEDIUM relevance', cls: 'rel-mid' };
  return { label: 'Historical', cls: 'rel-old' };
}
function ago(mins) {
  if (mins < 1) return 'just now';
  if (mins < 60) return mins + ' minutes ago';
  if (mins < 1440) return Math.round(mins / 60) + ' hours ago';
  return 'yesterday';
}

function feedList() {
  let list = [...REPORTS];
  if (activeFilter === 'mysports') list = list.filter(r => MY_SPORTS.includes(r.sport));
  if (activeFilter === 'europe') list = list.filter(r => r.region === 'eu');
  if (activeFilter === 'northafrica') list = list.filter(r => r.region === 'na');
  if (activeFilter === 'trending') list.sort((a, b) => b.reports - a.reports);
  if (activeFilter === 'best') list.sort((a, b) => b.score - a.score);
  if (activeFilter === 'cheapest') list.sort((a, b) => a.price - b.price);
  return list;
}

function repCard(r, i) {
  const st = STATUS[r.status];
  const rel = relevance(r.mins);
  return `<article class="rep ${rel.cls === 'rel-old' ? 'rep-old' : ''}" data-i="${i}">
    <div class="rep-visual ${r.grad}">
      ${r.photo ? `<img src="${r.photo}" alt="">` : `<span class="rep-emoji">${r.emoji}</span>`}
      <span class="status-b ${st.cls}">${st.label}</span>
      <span class="rep-rel ${rel.cls}">${rel.label}</span>
    </div>
    <div class="rep-body">
      <div class="rep-head">
        <h3>${r.spot} <span class="flag">${r.flag}</span></h3>
        <span class="rep-score">${r.score}</span>
      </div>
      <p class="rep-sub">${SPORT_LABEL[r.sport]} · ${r.country} · ${r.stats}</p>
      <p class="rep-quote">"${r.quote}"</p>
      <p class="rep-meta">${r.user} · ${r.level} · <b class="rep-badge">✓ ${r.badge}</b></p>
      <p class="rep-meta">${ago(r.mins)} · ${r.reports} live report${r.reports === 1 ? '' : 's'}</p>
      ${r.proof ? `<p class="rep-proof">${r.proof}</p>` : ''}
      <div class="rep-actions">
        <a class="btn orange" href="find.html">See trip</a>
        <button class="btn ghost" data-watch="${r.spot}">Watch</button>
        <button class="btn ghost" data-share="${i}">Share</button>
        <button class="rep-up" data-up="${i}">▲ ${r.up}</button>
      </div>
    </div>
  </article>`;
}

function renderFeed() {
  const list = feedList();
  document.getElementById('feed').innerHTML = list.map((r) => repCard(r, REPORTS.indexOf(r))).join('');
  document.querySelectorAll('[data-up]').forEach(b => b.addEventListener('click', () => {
    const r = REPORTS[+b.dataset.up];
    if (r.voted) return;
    r.up++; r.voted = true; b.textContent = '▲ ' + r.up; b.classList.add('on');
  }));
  document.querySelectorAll('[data-watch]').forEach(b => b.addEventListener('click', () => {
    sToast(`Watching ${b.dataset.watch}. The concierge will message you when it is on.`);
  }));
  document.querySelectorAll('[data-share]').forEach(b => b.addEventListener('click', () => shareModal(REPORTS[+b.dataset.share])));
}

// ---------- Top of the World ----------
let twTab = 'overall';
function renderTop() {
  let list = [...REPORTS].sort((a, b) => b.score - a.score);
  if (twTab === 'forme') list = list.filter(r => MY_SPORTS.includes(r.sport));
  if (twTab === 'under500') list = list.filter(r => r.price < 500);
  if (twTab === 'within3') list = list.filter(r => r.flightHrs <= 3);
  list = list.slice(0, 5);
  document.getElementById('twList').innerHTML = list.map((r, i) => {
    const st = STATUS[r.status];
    return `<div class="tw-row">
      <span class="tw-rank">#${i + 1}</span>
      <span class="tw-emoji">${r.emoji}</span>
      <span class="tw-spot"><b>${r.spot}</b> ${r.flag}<small>${SPORT_LABEL[r.sport]} · ${st.label}</small></span>
      <span class="tw-score">${r.score}<small>/100</small></span>
      <span class="tw-price">from £${r.price}</span>
      <a class="tw-go" href="find.html">See trip<span class="arw"></span></a>
    </div>`;
  }).join('') || '<p class="tw-empty">Nothing qualifies right now. The machine refuses to pretend.</p>';
}

// ---------- posting ----------
const SPORTQ = {
  kite: [['Wind', ['Light', 'Medium', 'Strong', 'Nuking']], ['Water', ['Flat', 'Chop', 'Waves']]],
  surf: [['Waves', ['Waist high', 'Head high', 'Overhead']], ['Wind', ['Offshore', 'Cross shore', 'Onshore']]],
  ski: [['Snow', ['Fresh', 'Groomed', 'Icy']], ['Visibility', ['Clear', 'Mixed', 'White out']]],
  sail: [['Wind', ['Force 3', 'Force 4', 'Force 5', 'Force 6']], ['Sea', ['Calm', 'Slight', 'Rough']]],
  hike: [['Trail', ['Dry', 'Muddy', 'Snowy']], ['Visibility', ['Clear', 'Mixed', 'Fog']]],
  wind: [['Wind', ['Light', 'Medium', 'Strong', 'Nuking']], ['Water', ['Flat', 'Chop', 'Waves']]]
};
const HOWMAP = { Epic: 'on', Good: 'excellent', Okay: 'avg', Poor: 'no' };
const post = { where: 'Dakhla', sport: 'kite', how: 'Epic', picks: {}, photo: null };
let postTimer = null, postSeconds = 0;

function chipRow(label, values, key, sel) {
  return `<p class="pref-label">${label}</p><div class="wiz-gear">` +
    values.map(v => `<button class="wiz-chip ${sel === v ? 'on' : ''}" data-pk="${key}" data-pv="${v}">${v}</button>`).join('') + '</div>';
}
function renderPostQ() {
  const qs = SPORTQ[post.sport];
  document.getElementById('postQ').innerHTML =
    chipRow('How is it?', ['Epic', 'Good', 'Okay', 'Poor'], 'how', post.how) +
    qs.map(([label, vals]) => chipRow(label, vals, label, post.picks[label])).join('') +
    chipRow('Crowd', ['Empty', 'Quiet', 'Busy', 'Rammed'], 'Crowd', post.picks.Crowd);
  document.querySelectorAll('[data-pk]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.pk === 'how') post.how = b.dataset.pv; else post.picks[b.dataset.pk] = b.dataset.pv;
    renderPostQ();
  }));
}
function openPost() {
  document.getElementById('postModal').style.display = 'flex';
  post.picks = {}; post.how = 'Epic'; post.photo = null; postSeconds = 0;
  document.getElementById('postClock').textContent = '0s';
  postTimer = setInterval(() => { postSeconds++; document.getElementById('postClock').textContent = postSeconds + 's'; }, 1000);
  renderPostQ();
}
function publish() {
  clearInterval(postTimer);
  const stats = Object.values(post.picks).join(' · ') || 'Report';
  const emoji = { kite: '🪁', surf: '🏄', ski: '⛷️', sail: '⛵', hike: '🥾', wind: '🌬️' }[post.sport];
  REPORTS.unshift({
    spot: document.getElementById('postWhere').value, country: 'Live report', flag: '📍', sport: post.sport,
    emoji, grad: 'g-desert', status: HOWMAP[post.how], stats,
    quote: document.getElementById('postComment').value || post.how + ' out here right now.',
    mins: 0, reports: 1, up: 0, user: 'You', level: 'Independent rider', badge: 'Posted from destination',
    region: 'na', price: 594, flightHrs: 3.8, score: post.how === 'Epic' ? 93 : post.how === 'Good' ? 84 : post.how === 'Okay' ? 65 : 40,
    photo: post.photo
  });
  document.getElementById('postModal').style.display = 'none';
  renderFeed(); renderTop();
  sToast(`Published in ${postSeconds} seconds. Your report is live and will help others decide.`);
  window.scrollTo({ top: document.getElementById('feed').offsetTop - 120, behavior: 'smooth' });
}

// ---------- sharing ----------
function shareModal(r) {
  const st = STATUS[r.status];
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  document.getElementById('shareCard').innerHTML =
    `<div class="share-tile ${r.grad}">
      <span class="share-status">${st.label}</span>
      <span class="share-spot">${r.spot}</span>
      <span class="share-stats">${r.stats} · Dream Score ${r.score}</span>
      <span class="share-date">${date}</span>
      <span class="share-brand">THE <b>DREAM</b> MACHINE</span>
    </div>`;
  document.getElementById('shareModal').style.display = 'flex';
}

function sToast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 5000);
}

// ---------- wire up ----------
document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => {
  activeFilter = b.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(x => x.classList.toggle('on', x === b));
  renderFeed();
}));
document.querySelectorAll('[data-tw]').forEach(b => b.addEventListener('click', () => {
  twTab = b.dataset.tw;
  document.querySelectorAll('[data-tw]').forEach(x => x.classList.toggle('on', x === b));
  renderTop();
}));
document.getElementById('openPost').addEventListener('click', openPost);
document.getElementById('postPublish').addEventListener('click', publish);
document.getElementById('postCancel').addEventListener('click', () => { clearInterval(postTimer); document.getElementById('postModal').style.display = 'none'; });
document.getElementById('shareClose').addEventListener('click', () => { document.getElementById('shareModal').style.display = 'none'; });
document.querySelectorAll('[data-sharebtn]').forEach(b => b.addEventListener('click', () =>
  sToast('Share endpoints are out of scope in the prototype. The overlay above is what would land on ' + b.dataset.sharebtn + '.')));
document.querySelectorAll('[data-postsport]').forEach(b => b.addEventListener('click', () => {
  post.sport = b.dataset.postsport;
  document.querySelectorAll('[data-postsport]').forEach(x => x.classList.toggle('on', x === b));
  renderPostQ();
}));
document.getElementById('postPhoto').addEventListener('change', e => {
  const f = e.target.files[0];
  if (f) { post.photo = URL.createObjectURL(f); sToast('Photo attached.'); }
});

renderFeed();
renderTop();

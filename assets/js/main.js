// The Dream Machine — homepage interactions (build step 1)

// Simulated live Dream Scores for the ticker band
const TICKER = [
  { ico: '🪁', spot: 'Dakhla', score: 92, trend: '▲' },
  { ico: '🪁', spot: 'Tarifa', score: 88, trend: '▲' },
  { ico: '🏄', spot: 'Ericeira', score: 91, trend: '▲' },
  { ico: '🪁', spot: 'Fuerteventura', score: 85, trend: '' },
  { ico: '🏄', spot: 'Taghazout', score: 84, trend: '▼' },
  { ico: '⛵', spot: 'Lefkada', score: 83, trend: '▲' },
  { ico: '🥾', spot: 'Dolomites', score: 87, trend: '' },
  { ico: '🪁', spot: 'Essaouira', score: 86, trend: '▲' },
  { ico: '🪁', spot: 'Paros', score: 81, trend: '▼' },
  { ico: '⛷️', spot: 'Verbier', score: 71, trend: '' }
];

const track = document.getElementById('tickerTrack');
if (track) {
  const html = TICKER.map(t => {
    const scoreCls = t.score >= 85 ? 'score' : 'score mid';
    const trend = t.trend === '▲' ? '<span class="up">▲</span>'
      : t.trend === '▼' ? '<span class="down">▼</span>' : '';
    return `<span class="tick-item">${t.ico} ${t.spot} <span class="${scoreCls}">${t.score}</span>${trend}</span>`;
  }).join('');
  track.innerHTML = html + html; // duplicated so the loop is seamless
}

// Quick search → hands off to the trip finder (build step 2)
const form = document.getElementById('quickSearch');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const sportEl = document.querySelector('#sports input:checked');
    const q = new URLSearchParams({
      sport: sportEl ? sportEl.value : 'kitesurf',
      from: document.getElementById('qFrom').value,
      when: document.getElementById('qWhen').value,
      len: document.getElementById('qLen').value,
      budget: document.getElementById('qBudget').value
    });
    localStorage.setItem('dm.search', q.toString());
    location.href = 'find.html?' + q.toString();
  });
}

const yr = document.getElementById('yr');
if (yr) yr.textContent = new Date().getFullYear();

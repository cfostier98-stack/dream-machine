// The Dream Machine engine (build step 2)
// Kitesurf V1: 12 simulated destinations, a deterministic forecast model,
// and the Dream Score. All data is invented for the prototype.

const DM = (() => {

  const SPOTS = [
    { id: 'dakhla', name: 'Dakhla', country: 'Morocco', flag: '🇲🇦', water: 'flat',
      windLow: 18, windHigh: 28, reliability: 0.94, gusty: 0.15, flightHrs: 3.8, transferMin: 25,
      base4d: 640, warm: true, crowd: 'medium', school: true,
      vibe: 'Desert lagoon camp, riders from everywhere, zero nightlife pressure' },
    { id: 'essaouira', name: 'Essaouira', country: 'Morocco', flag: '🇲🇦', water: 'mixed',
      windLow: 16, windHigh: 26, reliability: 0.82, gusty: 0.3, flightHrs: 3.4, transferMin: 20,
      base4d: 540, warm: true, crowd: 'low', school: true,
      vibe: 'Old medina, big beach, wind with a side of culture' },
    { id: 'tarifa', name: 'Tarifa', country: 'Spain', flag: '🇪🇸', water: 'mixed',
      windLow: 16, windHigh: 30, reliability: 0.86, gusty: 0.45, flightHrs: 2.9, transferMin: 40,
      base4d: 560, warm: true, crowd: 'high', school: true,
      vibe: 'The classic. Levante wind, long beaches, proper nightlife' },
    { id: 'fuerte', name: 'Fuerteventura', country: 'Canary Islands', flag: '🇪🇸', water: 'flat',
      windLow: 16, windHigh: 26, reliability: 0.88, gusty: 0.25, flightHrs: 4.2, transferMin: 45,
      base4d: 610, warm: true, crowd: 'medium', school: true,
      vibe: 'Sotavento lagoon at low tide, trade winds, volcanic backdrop' },
    { id: 'lanzarote', name: 'Lanzarote', country: 'Canary Islands', flag: '🇪🇸', water: 'waves',
      windLow: 14, windHigh: 24, reliability: 0.8, gusty: 0.35, flightHrs: 4.1, transferMin: 30,
      base4d: 580, warm: true, crowd: 'low', school: true,
      vibe: 'Wave riding over lava reefs, quiet and raw' },
    { id: 'paros', name: 'Paros', country: 'Greece', flag: '🇬🇷', water: 'flat',
      windLow: 15, windHigh: 25, reliability: 0.84, gusty: 0.2, flightHrs: 3.9, transferMin: 20,
      base4d: 620, warm: true, crowd: 'medium', school: true,
      vibe: 'Meltemi wind between islands, tavernas after the session' },
    { id: 'naxos', name: 'Naxos', country: 'Greece', flag: '🇬🇷', water: 'mixed',
      windLow: 15, windHigh: 26, reliability: 0.83, gusty: 0.25, flightHrs: 4.0, transferMin: 25,
      base4d: 590, warm: true, crowd: 'low', school: true,
      vibe: 'Long sandy bays, laguna for freestyle, mellow island pace' },
    { id: 'stagnone', name: 'Lo Stagnone', country: 'Sicily', flag: '🇮🇹', water: 'flat',
      windLow: 12, windHigh: 22, reliability: 0.78, gusty: 0.2, flightHrs: 3.2, transferMin: 15,
      base4d: 520, warm: true, crowd: 'high', school: true,
      vibe: 'Waist deep lagoon, the easiest place in Europe to learn' },
    { id: 'trettu', name: 'Punta Trettu', country: 'Sardinia', flag: '🇮🇹', water: 'flat',
      windLow: 12, windHigh: 24, reliability: 0.76, gusty: 0.25, flightHrs: 2.8, transferMin: 50,
      base4d: 530, warm: true, crowd: 'low', school: true,
      vibe: 'Flat, shallow and uncrowded, a hidden freestyle gem' },
    { id: 'leucate', name: 'Leucate', country: 'France', flag: '🇫🇷', water: 'mixed',
      windLow: 18, windHigh: 32, reliability: 0.81, gusty: 0.5, flightHrs: 2.1, transferMin: 30,
      base4d: 470, warm: false, crowd: 'medium', school: true,
      vibe: 'Tramontane power close to home, strong and gusty' },
    { id: 'alvor', name: 'Alvor', country: 'Portugal', flag: '🇵🇹', water: 'flat',
      windLow: 14, windHigh: 22, reliability: 0.74, gusty: 0.3, flightHrs: 2.8, transferMin: 45,
      base4d: 500, warm: true, crowd: 'medium', school: true,
      vibe: 'Estuary flats on the Algarve, easy logistics, good food' },
    { id: 'elgouna', name: 'El Gouna', country: 'Egypt', flag: '🇪🇬', water: 'flat',
      windLow: 15, windHigh: 24, reliability: 0.9, gusty: 0.15, flightHrs: 5.3, transferMin: 20,
      base4d: 690, warm: true, crowd: 'medium', school: true,
      vibe: 'Red Sea lagoons, warm water all year, resort comfort' }
  ];

  // Deterministic pseudo randomness so the demo is stable between reloads
  function hash01(seed) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }

  // Next 4 weekends (Fri to Mon)
  function weekends() {
    const out = [];
    const now = new Date();
    const d = new Date(now);
    d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7)); // next Friday
    const fmt = { day: 'numeric', month: 'short' };
    for (let i = 0; i < 4; i++) {
      const fri = new Date(d); fri.setDate(d.getDate() + i * 7);
      const mon = new Date(fri); mon.setDate(fri.getDate() + 3);
      out.push({
        idx: i,
        label: `Fri ${fri.toLocaleDateString('en-GB', fmt)} to Mon ${mon.toLocaleDateString('en-GB', fmt)}`,
        short: fri.toLocaleDateString('en-GB', fmt)
      });
    }
    return out;
  }

  // Simulated forecast for a spot on a given weekend
  function forecast(spot, wIdx) {
    const r1 = hash01(spot.id + ':wind:' + wIdx);
    const r2 = hash01(spot.id + ':conf:' + wIdx);
    const r3 = hash01(spot.id + ':days:' + wIdx);
    const mid = (spot.windLow + spot.windHigh) / 2;
    const span = (spot.windHigh - spot.windLow) / 2;
    // Reliability pulls the draw towards the spot's sweet spot
    const windAvg = Math.round(mid + (r1 * 2 - 1) * span * (1.25 - spot.reliability));
    const conf = Math.round((0.55 + 0.4 * (spot.reliability * 0.6 + r2 * 0.4)) * 100) / 100;
    const goodDays = Math.max(0, Math.min(4, Math.round(4 * (spot.reliability * 0.55 + r3 * 0.45))));
    const gustFactor = Math.round((spot.gusty * (0.7 + r2 * 0.6)) * 100) / 100;
    return { windAvg, conf, goodDays, gustFactor };
  }

  // Price for the package given answers
  function price(spot, a) {
    const nights = a.len === 'short' ? 2 : a.len === 'long' ? 6 : 3;
    const flightVar = hash01(spot.id + ':px') * 90 - 30;
    let p = spot.base4d * (0.55 + nights * 0.13) + flightVar;
    if (a.gear === 'rent') p += nights * 38;
    if (a.level === 'learn') p += nights * 45; // lessons
    return Math.round(p / 2) * 2;
  }

  // User wind band in knots
  function windBand(a) {
    if (a.mode === 'expert') return [a.windMin, a.windMax];
    return { light: [12, 17], medium: [16, 23], strong: [21, 30], any: [14, 26] }[a.windBand] || [14, 26];
  }

  // The Dream Score. Returns null if a safety gate trips.
  function score(spot, a, wIdx) {
    const fc = forecast(spot, wIdx);
    const [lo, hi] = windBand(a);

    // Forecasts beyond the rider's level remove the trip from results entirely
    if ((a.level === 'first' || a.level === 'learn') && (fc.windAvg > 27 || fc.gustFactor > 0.42)) {
      const why = fc.windAvg > 27 ? `the window averages ${fc.windAvg} knots` : 'the wind is heavily gusty in this window';
      return { gated: true, spot, fc, reason: `Removed for your level: ${why}, more than a newer rider should be under.` };
    }

    // Conditions: wind inside the band, water style match, usable days
    const midBand = (lo + hi) / 2;
    const windFit = Math.max(0, 1 - Math.abs(fc.windAvg - midBand) / (hi - lo));
    const styleMatch = a.style === 'any' ? 0.85
      : (a.style === 'waves' ? (spot.water === 'waves' ? 1 : spot.water === 'mixed' ? 0.75 : 0.45)
      : (spot.water === 'flat' ? 1 : spot.water === 'mixed' ? 0.8 : 0.55));
    const cond = 0.1 + 0.9 * (windFit * 0.5 + (fc.goodDays / 4) * 0.35 + styleMatch * 0.15);

    // Skill fit: gusts and waves punish newer riders, bore experts less
    const learner = a.level === 'first' || a.level === 'learn';
    const fit = learner
      ? 0.95 - fc.gustFactor * 0.9 - (spot.water === 'waves' ? 0.25 : 0) + (spot.school ? 0.08 : 0)
      : 0.9 - fc.gustFactor * 0.25 + (a.style === 'bigair' && fc.windAvg > 24 ? 0.1 : 0);

    // Travel: flight hours against tolerance, transfer length
    const travel = Math.max(0.2, 1 - Math.max(0, spot.flightHrs - a.maxFlight) * 0.35 - spot.transferMin / 400);

    // Value: package price against budget
    const p = price(spot, a);
    const value = a.budget === 0 ? 0.8 : Math.max(0.15, Math.min(1, 1 - (p - a.budget * 0.72) / (a.budget * 0.7)));
    if (a.budget > 0 && p > a.budget) {
      return { gated: false, over: true, spot, fc, p };
    }

    // Vibe: crowd pressure and warmth
    const vibe = (spot.crowd === 'low' ? 0.95 : spot.crowd === 'medium' ? 0.85 : 0.72) + (spot.warm ? 0.05 : -0.05);

    const clamp = x => Math.max(0.05, Math.min(1, x));
    const parts = {
      conditions: clamp(cond), confidence: clamp(fc.conf), fit: clamp(fit),
      travel: clamp(travel), value: clamp(value), vibe: clamp(vibe)
    };
    const total = Math.round(100 * Math.pow(parts.conditions, 0.5) * Math.pow(parts.confidence, 0.15)
      * Math.pow(parts.fit, 0.25) * Math.pow(parts.travel, 0.15) * Math.pow(parts.value, 0.15) * Math.pow(parts.vibe, 0.08));

    return { gated: false, over: false, spot, fc, p, parts, total, wIdx };
  }

  // Rank every spot for the chosen weekend (or the best of all four)
  function search(a) {
    const wk = weekends();
    const results = [];
    const gated = [];
    for (const spot of SPOTS) {
      const tries = a.weekend === 'any' ? [0, 1, 2, 3] : [a.weekend];
      let best = null;
      for (const w of tries) {
        const s = score(spot, a, w);
        if (s.gated) { if (!best) best = s; continue; }
        if (s.over) { if (!best || best.gated) best = s; continue; }
        if (!best || best.gated || best.over || s.total > best.total) best = s;
      }
      if (best.gated) gated.push(best);
      else if (!best.over) results.push(best);
    }
    results.sort((x, y) => y.total - x.total);
    return { results, gated, weekends: wk };
  }

  return { SPOTS, weekends, forecast, price, score, search, windBand };
})();

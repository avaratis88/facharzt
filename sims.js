/* Simulatoren. Eigene Modelle, keine Abbildungen aus Büchern. Jede Formel steht mit Quelle unter der Grafik. */
(function (root) {
  'use strict';
  const de = (x, n = 0) => x.toFixed(n).replace('.', ',').replace('-', '−');
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  /* Zeichenfläche 360 × 250 */
  function plot({ x, y, xl, yl, xt, yt, h = 250, l = 56, r = 14, t = 16, b = 46 }) {
    const W = 360, X = v => l + (v - x[0]) / (x[1] - x[0]) * (W - l - r), Y = v => h - b - (v - y[0]) / (y[1] - y[0]) * (h - t - b);
    let s = '';
    for (const v of yt) s += `<line class="gr" x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="tk" x="${l - 7}" y="${Y(v) + 4.5}" text-anchor="end">${de(v)}</text>`;
    for (const v of xt) s += `<line class="gr" x1="${X(v)}" x2="${X(v)}" y1="${t}" y2="${h - b}"/><text class="tk" x="${X(v)}" y="${h - b + 17}" text-anchor="middle">${de(v, v % 1 ? 1 : 0)}</text>`;
    s += `<text class="ax" x="${(l + W - r) / 2}" y="${h - 7}" text-anchor="middle">${xl}</text><text class="ax" transform="rotate(-90 13 ${(t + h - b) / 2})" x="13" y="${(t + h - b) / 2}" text-anchor="middle">${yl}</text>`;
    const line = (f, c, n = 120, a = x[0], e = x[1]) => { let d = ''; for (let i = 0; i <= n; i++) { const u = a + (e - a) * i / n, v = f(u); if (!isFinite(v)) continue; d += (d ? 'L' : 'M') + X(u).toFixed(1) + ' ' + Y(cl(v, y[0], y[1])).toFixed(1); } return `<path class="${c}" d="${d}"/>`; };
    const dot = (u, v, c = 'pt') => `<circle class="${c}" cx="${X(cl(u, ...x))}" cy="${Y(cl(v, ...y))}" r="6.5"/>`;
    const txt = (u, v, s, c = 'lb', a = 'start', dx = 0, dy = 0) => `<text class="${c}" x="${X(u) + dx}" y="${Y(v) + dy}" text-anchor="${a}">${s}</text>`;
    const wrap = (body, alt) => `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${alt}">${s}${body}</svg>`;
    return { X, Y, line, dot, txt, wrap, W, h, l, r, t, b };
  }

  /* 1 O2-Bindung */
  const o2 = {
    ph: s => s.k ? s.ph - 0.008 * (s.co2 - 40) : s.ph,
    f: s => Math.pow(10, 0.024 * (37 - s.T) + 0.40 * (o2.ph(s) - 7.4) + 0.06 * (Math.log10(40) - Math.log10(s.co2))),
    sat: (p, f = 1) => { const v = Math.max(p * f, 0.01); return 100 / (1 + 23400 / (v * v * v + 150 * v)); },
    p50: s => 26.86 / o2.f(s)
  };
  /* 2 Säure-Basen */
  const sb = {
    ph: s => 6.1 + Math.log10(s.b / (0.03 * s.c)),
    urteil(s) {
      const p = sb.ph(s), c = s.c, b = s.b, o = [], db = b - 24, dc = c - 40;
      if (p >= 7.35 && p <= 7.45 && c >= 35 && c <= 45 && b >= 22 && b <= 26) return ['Normalbefund', 'pH, pCO2 und Bikarbonat liegen im Referenzbereich.'];
      const near = (x, y, t) => Math.abs(x - y) <= t;
      if (b < 22 && p < 7.4 && near(c, 1.5 * b + 8, 2.5)) o.push('metabolische Azidose mit passender respiratorischer Kompensation');
      if (b < 22 && c >= 35 && c <= 45 && !o.length) o.push('metabolische Azidose ohne Kompensation (akut oder beatmet)');
      if (b > 26 && p > 7.4 && c > 40 && near(c, 40 + 0.7 * db, 5)) o.push('metabolische Alkalose mit passender respiratorischer Kompensation');
      if (b > 26 && c >= 35 && c <= 45 && !o.length) o.push('metabolische Alkalose ohne wesentliche Kompensation');
      if (c > 45 && p < 7.4) { if (near(b, 24 + dc / 10, 2)) o.push('akute respiratorische Azidose'); if (near(b, 24 + 0.35 * dc, 2.5)) o.push('chronische respiratorische Azidose mit renaler Kompensation'); }
      if (c < 35 && p > 7.4) { if (near(b, 24 + 0.2 * dc, 2)) o.push('akute respiratorische Alkalose'); if (near(b, 24 + 0.45 * dc, 2.5)) o.push('chronische respiratorische Alkalose mit renaler Kompensation'); }
      if (!o.length) {
        if (c > 45 && b < 22) return ['Kombinierte Azidose', 'Respiratorisch und metabolisch ziehen in dieselbe Richtung.'];
        if (c < 35 && b > 26) return ['Kombinierte Alkalose', 'Respiratorisch und metabolisch ziehen in dieselbe Richtung.'];
        return ['Passt zu keiner einfachen Störung', 'Die Kompensation ist zu stark, zu schwach oder es liegt eine gemischte Störung vor.'];
      }
      return [p < 7.35 ? 'Azidose' : p > 7.45 ? 'Alkalose' : 'pH im Normbereich', 'Vereinbar mit: ' + o.join(' oder ') + '.'];
    }
  };
  /* 3 Frank-Starling, schematisch */
  const fs = {
    sv: (e, s) => Math.min(0.8 * e, 110 * s.k / 100 * Math.pow(100 / s.a, 0.6) * (1 - Math.exp(-(Math.max(e, 30) - 30) / 77))),
    d: s => { const a = fs.sv(s.e, s); return 100 * (fs.sv(s.e + 20, s) - a) / a; }
  };
  /* 4 Kapnografie, akute Änderung */
  const ka = {
    pa: s => cl(0.863 * s.v / (s.f * (s.vt - 150) * 0.95 / 1000), 8, 130),
    et: s => { const Te = 60 / s.f * 0.62, tau = 0.05 + s.o / 100 * 0.9; return s.oe ? 0 : Math.max(s.re, ka.pa(s) * (1 - (0.05 + 0.9 * (1 - s.q / 100))) * (1 - Math.exp(-Te / tau))); },
    y(t, s) {
      const T = 60 / s.f, i = Math.floor(t / T), u = t - i * T, Ti = T * 0.38, Te = T - Ti, tau = 0.05 + s.o / 100 * 0.9;
      const top = ka.pa(s) * (1 - (0.05 + 0.9 * (1 - s.q / 100)));
      if (s.oe) { const p = 12 * Math.pow(0.45, i); return u < Te ? p * Math.sin(Math.PI * u / Te) : 0; }
      if (u < Te) {
        let v = s.re + (top - s.re) * (1 - Math.exp(-u / tau)) * (0.96 + 0.04 * u / Te);
        if (s.n && u > Te * 0.6 && u < Te * 0.85) v -= (v - s.re) * 0.5 * Math.sin(Math.PI * (u - Te * 0.6) / (Te * 0.25));
        return Math.max(0, v);
      }
      return s.re + (Math.max(top * (1 - Math.exp(-Te / tau)), s.re) - s.re) * Math.exp(-(u - Te) / 0.06);
    }
  };
  const KN = { f: 14, vt: 500, v: 200, o: 0, q: 100, re: 0, n: 0, oe: 0 };
  const KP = [
    ['Normal', {}, 'Steiler Anstieg, flaches Plateau, Rückkehr auf null.'],
    ['Bronchospasmus', { o: 75 }, 'Haifischflosse: Alveolen entleeren sich ungleich schnell, das Plateau fehlt. Der etCO2 unterschätzt den paCO2.'],
    ['Rückatmung', { re: 9 }, 'Die Grundlinie erreicht null nicht mehr, z. B. Atemkalk erschöpft oder Ventil defekt.'],
    ['Eigenatmung', { n: 1 }, 'Einkerbung im Plateau: Der Patient atmet gegen die Beatmung, z. B. bei nachlassender Relaxierung.'],
    ['Hypoventilation', { f: 8 }, 'Form normal, Kurve höher und seltener.'],
    ['Hyperventilation', { f: 24 }, 'Form normal, Kurve niedriger und häufiger.'],
    ['Perfusion bricht ein', { q: 40 }, 'Plötzlich niedriger etCO2 bei gleicher Beatmung: Lungenembolie, Low Output, Kreislaufstillstand.'],
    ['Hypermetabolismus', { v: 480 }, 'Steigender etCO2 trotz unveränderter Beatmung: an maligne Hyperthermie denken.'],
    ['Ösophagus', { oe: 1 }, 'Allenfalls wenige kleine, abnehmende Ausschläge, dann Nulllinie.']
  ];
  /* 5 TOF, schematisch */
  const tof = {
    tw(s) {
      const x = s.x / 100;
      if (s.b === 1) { const h = cl((x - .2) / .8, 0, 1); return [h, h * .99, h * .98, h * .97]; }
      const t1 = cl((x - .25) / .4, 0, 1), st = [.25, .34, .43, .52], q = cl((x - .52) / .48, 0, 1);
      return st.map((a, i) => i === 0 ? t1 : x <= a ? 0 : t1 * cl(((x - a) / (1 - a)) * (1 + .35 * (1 - q)) , 0, 1));
    },
    ptc: s => s.b === 1 ? null : s.x >= 25 ? 15 : Math.max(0, Math.floor((s.x - 5) / 20 * 14)),
    r(s) { const t = tof.tw(s); return t[3] > 0 ? t[3] / t[0] : 0; },
    n: s => tof.tw(s).filter(v => v > .02).length,
    stufe(s) {
      const n = tof.n(s), r = tof.r(s), p = tof.ptc(s);
      if (s.b === 1) return n ? ['Phase-I-Block', 'Alle vier Antworten sind gleich niedrig, der Quotient bleibt nahe 1. Kein Fading, keine posttetanische Potenzierung. Ein Cholinesterasehemmer würde den Block verlängern.'] : ['Vollständiger Depolarisationsblock', 'Keine Antwort. Abwarten, der Abbau läuft über die Pseudocholinesterase.'];
      if (!n && !p) return ['Vollständiger Block', 'Keine Antwort auf TOF und keine posttetanische Antwort.'];
      if (!n) return ['Tiefer Block', 'TOF 0, aber posttetanische Antworten. Sugammadex kann einen Rocuroniumblock aus dieser Tiefe aufheben, Neostigmin nicht.'];
      if (n < 4) return ['Moderater Block', 'Eine bis drei Antworten. Für Neostigmin ist es noch zu früh.'];
      if (r < .4) return ['Flacher Block', 'Vier Antworten mit Fading. Die ESAIC empfiehlt Neostigmin erst ab einem TOF-Quotienten über 0,2.'];
      if (r < .9) return ['Minimaler Block', 'Fading ist jetzt weder sicht- noch tastbar. Den Restblock zeigt nur die quantitative Messung.'];
      return ['Ausreichende Erholung', 'TOF-Quotient mindestens 0,9 am M. adductor pollicis. Das ist die Schwelle vor der Extubation.'];
    }
  };
  /* 6 MAC */
  const G = [['Sevofluran', 1.8, 4], ['Isofluran', 1.17, 3], ['Desfluran', 6.6, 14]];
  const mac = { at: (a, g) => G[g][1] * Math.pow(10, -0.00269 * (a - 40)), n2o: a => 104 * Math.pow(10, -0.00269 * (a - 40)), sum: s => s.et / 100 * G[s.g][2] / mac.at(s.a, s.g) + s.n / mac.n2o(s.a) };
  /* 7 Hirndurchblutung, schematisch */
  const cb = {
    cpp: s => s.m - s.i,
    f(p, s) { const L = 50 + (s.h ? 25 : 0), U = 150 + (s.h ? 25 : 0); p = Math.max(p, 0); const r = s.z ? p / 85 : p < L ? p / L : p > U ? 1 + (p - U) / 60 : 1; return 50 * r * cb.co2(s); },
    co2: s => cl(1 + 0.03 * (s.c - 40), .4, 2.2)
  };

  /* 8 Klappenfehler: linkes Herz als zeitabhängige Elastanz, Vorhof, Aorta mit Windkessel */
  const KF = ['Aortenstenose', 'Aorteninsuffizienz', 'Mitralstenose', 'Mitralinsuffizienz'];
  const kl = {
    mem: {},
    lauf(s) {
      const id = [s.k, s.g, s.f, s.r, s.v].join(); if (kl.mem[id]) return kl.mem[id];
      const x = s.g / 100, k = s.k, mix = (a, b) => a + (b - a) * x, inv = (a, b) => 1 / Math.sqrt((1 - x) / (a * a) + x / (b * b));
      const Aa = k === 0 ? inv(4, .7) : 4, Am = k === 2 ? inv(5, .75) : 5, La = k === 1 ? .32 * x : 0, Lm = k === 3 ? .4 * x : 0;
      const gross = k === 1 ? mix(1, 1.6) : k === 3 ? mix(1, 1.3) : 1, steif = k === 0 ? mix(1, 1.35) : 1;
      const Ees = (k === 0 ? mix(2.3, 2.7) : 2.3) / (k === 1 ? mix(1, 1.45) : k === 3 ? mix(1, 1.05) : 1), V0 = 8 * gross, B = .0265 * steif / gross, A = .45, C = 1.5, R = 1.05 * s.r / 100, gef = k === 3 ? mix(1, 1.8) : k === 2 ? mix(1, 1.4) : 1;
      const Pq = 21 * s.v / 100 * (k === 2 ? mix(1, 1.45) : k === 0 ? mix(1, 1.2) : k === 3 ? mix(1, 1.25) : k === 1 ? mix(1, 1.1) : 1), T = 60 / s.f, Ts = .16 + .17 * Math.sqrt(T), dt = .0004;
      const fl = (a, d) => 44.3 * a * d / Math.sqrt(Math.abs(d) + .5), e = u => u < Ts ? .5 - .5 * Math.cos(Math.PI * u / Ts) : u < Ts * 1.45 ? .5 + .5 * Math.cos(Math.PI * (u - Ts) / (Ts * .45)) : 0, av = T - .13;
      let V = 120 * gross, L = 60 * gef, P = 90, o, n = Math.round(T / dt), schl = Math.max(14, Math.ceil(12 / T));
      for (let b = 0; b < schl; b++) {
        o = { p: [], vmax: 0, vmin: 1e9, pmax: 0, sys: 0, dia: 1e9, map: 0, lap: 0, vor: 0, rueck: 0, grad: 0, gn: 0 };
        for (let i = 0; i < n; i++) {
          const u = i * dt, a = e(u), pv = a * Ees * (V - V0) + (1 - a) * A * (Math.exp(B * (V - V0)) - 1), w = u > av ? Math.sin(Math.PI * (u - av) / .13) : 0, pl = .16 / gef * (L - 8) + w * .09 * L / gef;
          const d = pv - P, qa = d > 0 ? fl(Aa, d) : fl(La, d), m = pl - pv, qm = m > 0 ? fl(Am, m) : fl(Lm, m), qp = (Pq - pl) / .14, qs = (P - 5) / R;
          V += (qm - qa) * dt; L += (qp - qm) * dt; P += (qa - qs) / C * dt;
          if (V > o.vmax) o.vmax = V; if (V < o.vmin) o.vmin = V; if (pv > o.pmax) o.pmax = pv; if (P > o.sys) o.sys = P; if (P < o.dia) o.dia = P;
          o.map += P / n; o.lap += pl / n; o.vor += qs * dt; if (k === 1 && qa < 0) o.rueck -= qa * dt; if (k === 3 && qm < 0) o.rueck -= qm * dt;
          if (i === 0) o.edp = pv; if (d > 0 && qa > 20) { o.grad += d; o.gn++; } if (i % 12 === 0) o.p.push([V, pv]);
        }
      }
      o.grad = o.gn ? o.grad / o.gn : 0; o.hzv = o.vor * s.f / 1000; o.rf = o.rueck / (o.rueck + o.vor); return kl.mem[id] = o;
    }
  };

  /* 9 Anflutung volatiler Anästhetika: zwei Kompartimente, schematisch */
  const GA = [['Desfluran', .45, 14], ['Sevofluran', .65, 4], ['Isofluran', 1.4, 3], ['Halothan', 2.4, 2], ['Lachgas', .47, 100]];
  const an = {
    f(t, s) { /* t in min, liefert FA/FI */
      const l = GA[s.g][1], Va = s.v / 1000, Q = s.q / 10, FRC = 2.5, Vg = 40 * l;
      let A = 0, V = 0; const dt = .002;
      for (let u = 0; u < t; u += dt) {
        const auf = Q * l * (A - V);
        A += ((Va * (1 - A) - auf) / FRC) * dt; V += (auf / Vg) * dt;
        if (A > 1) A = 1; if (A < 0) A = 0;
      }
      return A;
    },
    zeit(s, ziel) { let t = 0; const dt = .05; while (t < 30 && an.f(t, s) < ziel) t += dt; return t; }
  };
  /* 10 Arterielle Druckmessung: Schlauch-Druckwandler als gedämpfter Schwinger */
  const dr = {
    welle(u) { return u < .07 ? Math.sin(Math.PI / 2 * u / .07) : u < .13 ? 1 - .1 * (u - .07) / .06 : u < .3 ? .9 - .58 * (u - .13) / .17 : u < .33 ? .32 - .1 * (u - .3) / .03 : u < .36 ? .22 + .13 * (u - .33) / .03 : .35 * Math.exp(-(u - .36) * 2.6) - .02; },
    ko: null,
    harm() { if (dr.ko) return dr.ko; const N = 256, k = []; for (let n = 0; n <= 10; n++) { let a = 0, b = 0; for (let i = 0; i < N; i++) { const u = i / N, v = dr.welle(u); a += v * Math.cos(2 * Math.PI * n * u) * 2 / N; b += v * Math.sin(2 * Math.PI * n * u) * 2 / N; } k.push([n ? a : a / 2, n ? b : 0]); } return dr.ko = k; },
    p(u, s, echt) {
      const k = dr.harm(), f = s.f / 60; let v = k[0][0];
      for (let n = 1; n <= 10; n++) { let [a, b] = k[n], ph = 0, g = 1; if (!echt) { const r = n * f / s.fn; g = 1 / Math.sqrt((1 - r * r) ** 2 + (2 * s.d / 100 * r) ** 2); ph = Math.atan2(2 * s.d / 100 * r, 1 - r * r); } const w = 2 * Math.PI * n * u; v += g * (a * Math.cos(w - ph) + b * Math.sin(w - ph)); }
      return s.dia + v * (s.sys - s.dia);
    },
    werte(s, echt) { let hi = -1e9, lo = 1e9, m = 0; const N = 400; for (let i = 0; i < N; i++) { const v = dr.p(i / N, s, echt); if (v > hi) hi = v; if (v < lo) lo = v; m += v / N; } return [hi, lo, m]; }
  };

  /* 11 Strömung: laminar nach Hagen-Poiseuille, turbulent Q proportional zur Wurzel aus dem Druck */
  const st = {
    g(s) { const d = s.r / 10000, r = d / 2, l = s.l / 100, et = s.e / 1000, dp = s.p * 133.3, A = Math.PI * r * r;
      const vt = 2100 * et / (s.d * d), pt = 8 * et * l * vt / (r * r);
      let v = dp * r * r / (8 * et * l), lam = true;
      if (dp > pt) { v = vt * Math.sqrt(dp / pt); lam = false; }
      return { v, Re: s.d * v * d / et, q: v * A * 6e7, lam, pt: pt / 133.3 };
    },
    q: s => st.g(s).q, rey: s => st.g(s).Re
  };

  /* Pulsoxymeter: s Sättigung des funktionsfähigen Hb, c CO-Hb, m Met-Hb, alles in %. CO-Hb zählt wie O2-Hb (Barker 1987); Met-Hb zieht linear bis 35 % auf 85 %, danach Plateau (Barker 1989) */
  const pu = {
    o: s => s.s * (100 - s.c - s.m) / 100,
    zeigt(s) { const b = s.m >= 100 ? 100 : 100 * (pu.o(s) + s.c) / (100 - s.m), w = Math.min(s.m / 35, 1); return b * (1 - .6 * w) + 45 * w; },
    r: v => (-16.25 + Math.sqrt(16.25 ** 2 + 25 * (107.5 - v))) / 12.5   // Umkehrung von SpO2 = 107,5 − 16,25 R − 6,25 R², Kurve durch 0,4/100, 1/85 und 2/50
  };
  const PP = [['Gesund', {}], ['Hypoxie', { s: 80 }], ['CO-Vergiftung', { c: 40 }], ['Met-Hb, Prilocain', { m: 20 }], ['Schweres Met-Hb', { m: 40, s: 90 }]];

  root.SIMS = [
    { id: 'stroem', t: 'Laminare und turbulente Strömung', sub: 'Hagen-Poiseuille, Reynolds-Zahl und der Radius hoch vier', re: 'laminare|turbulente|Hagen-Poiseuille|Reynolds|Strömung von Flüssigkeiten', rn: 'Blutfluss der Leber',
      init: { r: 10, l: 20, p: 60, e: 4, d: 1000 },
      sl: [['r', 'Innendurchmesser', 4, 40, 1, 1, 'mm', s => de(s.r / 10, 1) + ' mm'], ['l', 'Länge', 5, 120, 5, 0, 'cm'], ['p', 'Druckdifferenz', 10, 300, 10, 0, 'mmHg'], ['e', 'Viskosität', 1, 60, 1, 1, 'mPa·s', s => de(s.e, 1) + ' mPa·s']],
      draw(s) {
        const top = (v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.ceil(v / p * 2) / 2 * p; })(Math.max(20, st.q({ ...s, p: 300 })));
        const g = plot({ x: [0, 300], y: [0, top], xl: 'Druckdifferenz in mmHg', yl: 'Fluss in ml/min', xt: [0, 100, 200, 300], yt: [0, top / 4, top / 2, top * 3 / 4, top] }), Q = st.q(s);
        return g.wrap(g.line(d => st.q({ ...s, p: Math.max(1, d) }), 'cu', 80) + g.dot(s.p, Q), 'Fluss über der Druckdifferenz, ' + de(Q) + ' ml/min');
      },
      out: s => [['Fluss', de(st.q(s)) + ' ml/min'], ['Geschwindigkeit', de(st.g(s).v, 1) + ' m/s'], ['Reynolds-Zahl', de(st.rey(s))]],
      say(s) {
        const Re = st.rey(s), t = [Re > 2100 ? 'Turbulent: Oberhalb einer Reynolds-Zahl von etwa 2100 schlägt die Strömung um. Mehr Druck bringt jetzt weniger zusätzlichen Fluss: Er steigt nur noch etwa mit der Wurzel aus der Druckdifferenz.' : Re > 1500 ? 'Noch laminar, aber nahe am Umschlag.' : 'Laminar: Der Fluss folgt Hagen-Poiseuille, also proportional zur Druckdifferenz und zum Radius hoch vier, umgekehrt proportional zu Länge und Viskosität.'];
        if (s.e >= 10) t.push('Hohe Viskosität bremst den Fluss und hält die Strömung laminar; Blut liegt bei etwa 4 mPa·s, Wasser bei 1.');
        if (s.r >= 25) t.push('Großes Lumen: Beim Volumenzugang zählt vor allem der Durchmesser, nicht die Länge.');
        if (s.l >= 80) t.push('Langer Schlauch: Der Fluss sinkt proportional zur Länge, also weit weniger stark als mit dem Durchmesser.');
        return t.join(' ');
      },
      ta: [['Verdopple den Durchmesser von 1,0 auf 2,0 mm bei sonst gleichen Werten und sieh nach, wie stark der Fluss steigt.', s => s.r === 20 && s.l === 20 && s.p === 60 && s.e === 4], ['Erzeuge eine turbulente Strömung (Reynolds über 2100): dünnflüssig, weites Lumen, hoher Druck.', s => st.rey(s) > 2100], ['Halbiere den Fluss allein über die Länge: von 20 auf 40 cm, sonst alles wie am Anfang.', s => s.l === 40 && s.r === 10 && s.p === 60 && s.e === 4]],
      src: 'Hagen-Poiseuille Q = Δp · π · r⁴ / (8 · η · l) für laminare Strömung, Umschlag ab Reynolds etwa 2100 (Wikipedia Hagen–Poiseuille equation; Buch). Oberhalb davon rechnet das Modell schematisch mit Q proportional zur Wurzel aus der Druckdifferenz. Dichte fest 1000 kg/m³, Zugänge sind nicht genau abgebildet.' },
    { id: 'anflut', t: 'Anflutung volatiler Anästhetika', sub: 'Löslichkeit, Ventilation und HZV bestimmen FA/FI', re: 'Blut-Gas-Verteilungskoeffizient|Anfluten|Anflutung|Abfluten|zweiter Gaseffekt|Konzentrationseffekt',
      init: { g: 1, v: 5000, q: 50 }, seg: ['g', GA.map(g => g[0])],
      sl: [['v', 'Alveoläre Ventilation', 2000, 9000, 250, 0, 'ml/min'], ['q', 'HZV', 20, 100, 5, 1, 'l/min', s => de(s.q / 10, 1) + ' l/min']],
      draw(s) {
        const g = plot({ x: [0, 20], y: [0, 100], xl: 'Minuten', yl: 'FA/FI in %', xt: [0, 5, 10, 15, 20], yt: [0, 25, 50, 75, 100] }), n = { ...s, v: 5000, q: 50 };
        return g.wrap((s.v !== 5000 || s.q !== 50 ? g.line(t => 100 * an.f(t, n), 'ref', 60) : '') + g.line(t => 100 * an.f(t, s), 'cu', 60) + g.dot(5, 100 * an.f(5, s)), 'Anflutungskurve ' + GA[s.g][0]);
      },
      out: s => [['Blut-Gas-Koeffizient', de(GA[s.g][1], 2)], ['FA/FI nach 5 min', de(100 * an.f(5, s)) + ' %'], ['bis FA/FI 0,5', de(an.zeit(s, .5), 1) + ' min']],
      say(s) {
        const l = GA[s.g][1], t = [l < .7 ? 'Wenig löslich: Das Blut nimmt kaum etwas auf, der alveoläre Partialdruck steigt schnell.' : l < 1.5 ? 'Mittlere Löslichkeit: Die Anflutung dauert spürbar länger.' : 'Gut löslich: Das Blut saugt das Gas weg, die alveoläre Konzentration bleibt lange niedrig. Ein- und Ausleitung sind langsam.'];
        if (s.v > 5500) t.push('Mehr Ventilation füllt die FRC schneller nach: schnellere Anflutung, bei gut löslichen Gasen besonders deutlich.');
        if (s.v < 4500) t.push('Weniger Ventilation bremst die Anflutung.');
        if (s.q > 55) t.push('Hohes HZV trägt mehr Gas ab: langsamere Anflutung.');
        if (s.q < 45) t.push('Niedriges HZV, etwa im Schock, lässt den alveolären Partialdruck schneller steigen. Die Narkose vertieft sich rascher als erwartet.');
        return t.join(' ');
      },
      ta: [['Zeige, dass Halothan auch bei hoher Ventilation langsamer anflutet als Desfluran bei normaler (FA/FI nach 5 min).', s => s.g === 3 && s.v >= 8000 && an.f(5, s) < an.f(5, { g: 0, v: 5000, q: 50 })], ['Bring Sevofluran mit niedrigem HZV in 5 Minuten über FA/FI 0,8.', s => s.g === 1 && s.q <= 30 && s.v === 5000 && an.f(5, s) > .8], ['Finde heraus, wie stark das HZV bei Isofluran wirkt: FA/FI nach 5 Minuten um mindestens 0,1 verändern, nur über das HZV.', s => s.g === 2 && s.v === 5000 && Math.abs(an.f(5, s) - an.f(5, { ...s, q: 50 })) >= .1]],
      src: 'Vereinfachtes Zwei-Kompartiment-Modell (Lunge mit FRC 2,5 l, ein Gewebekompartiment) mit frei gewählten Zahlen; es zeigt die Richtung, nicht exakte Zeiten. Blut-Gas-Koeffizienten: Desfluran 0,45, Lachgas 0,47, Sevofluran 0,65, Isofluran 1,4, Halothan 2,4 (Wikipedia Blood–gas partition coefficient; Xenon 0,14, Methoxyfluran 12). Konzentrations- und zweiter Gaseffekt sind nicht abgebildet.' },

    { id: 'arterie', t: 'Arterielle Druckmessung', sub: 'Resonanz und Dämpfung des Schlauchsystems', re: 'Resonanzfrequenz|Dämpfung|Schlauch-?/?Druckwandler|arteriellen Drucks? benutzt',
      init: { fn: 20, d: 60, f: 70, sys: 120, dia: 70 }, 
      sl: [['fn', 'Resonanzfrequenz', 4, 40, 1, 0, 'Hz'], ['d', 'Dämpfung', 5, 120, 5, 2, '', s => de(s.d / 100, 2)], ['f', 'Herzfrequenz', 40, 160, 5, 0, '/min']],
      draw(s) {
        const g = plot({ x: [0, 2], y: [0, 200], xl: 'Herzschläge', yl: 'Druck in mmHg', xt: [0, 1, 2], yt: [0, 50, 100, 150, 200] });
        return g.wrap(g.line(u => dr.p(u, s, true), 'ref', 400) + g.line(u => dr.p(u, s, false), 'cu', 400), 'Arterielle Druckkurve, gemessen und echt');
      },
      out(s) { const [hi, lo] = dr.werte(s), [h2, l2, m2] = dr.werte(s, true); return [['Gemessen', de(hi) + '/' + de(lo)], ['Echt', de(h2) + '/' + de(l2)], ['MAP', de(dr.werte(s)[2]) + ' mmHg']]; },
      say(s) {
        const [hi, lo] = dr.werte(s), [h2, l2] = dr.werte(s, true), d = s.d / 100, t = [];
        t.push(d < .4 ? 'Zu wenig gedämpft: Die Kurve schwingt über, der systolische Wert wird zu hoch und zeigt Nachschwinger.' : d > .8 ? 'Überdämpft: Die Kurve ist rund und träge, systolisch zu niedrig, diastolisch zu hoch. Ursache sind Luftblasen, ein Thrombus, ein Knick oder ein zu weicher Schlauch.' : 'Dämpfung im brauchbaren Bereich, etwa 0,6 bis 0,7.');
        if (s.fn < 12) t.push('Die Resonanzfrequenz liegt zu nahe an den Oberwellen der Druckkurve (langer, weicher Schlauch, Luftblasen): Das System schwingt mit.');
        else if (s.fn >= 24) t.push('Hohe Resonanzfrequenz: kurzer, steifer Schlauch mit engem Lumen und ohne Luftblasen.');
        t.push('Der Mitteldruck bleibt fast richtig, Fehler trifft vor allem Systole und Diastole: ' + de(hi - h2) + ' und ' + de(lo - l2) + ' mmHg.');
        return t.join(' ');
      },
      ta: [['Erzeuge ein Überschwingen: systolisch mindestens 15 mmHg zu hoch.', s => dr.werte(s)[0] - dr.werte(s, true)[0] >= 15], ['Dämpfe so stark, dass die Systole mindestens 10 mmHg zu niedrig gemessen wird.', s => dr.werte(s, true)[0] - dr.werte(s)[0] >= 10], ['Zeige, dass der Mitteldruck dabei fast stimmt: Abweichung unter 3 mmHg, während systolisch mindestens 10 mmHg danebenliegt.', s => Math.abs(dr.werte(s)[2] - dr.werte(s, true)[2]) < 3 && Math.abs(dr.werte(s)[0] - dr.werte(s, true)[0]) >= 10]],
      src: 'Das Messsystem ist als gedämpfter Schwinger zweiter Ordnung gerechnet, die Druckkurve aus zehn Oberwellen eines schematischen Pulses. Anforderungen und optimale Dämpfung um 0,6 bis 0,7: Gardner, Anesthesiology 1981 (PMID 7469106). Gestrichelt: echter Druck.' },
    { id: 'kl', t: 'Klappenfehler', sub: 'Druck-Volumen-Schleife bei Stenose und Insuffizienz', re: 'Aorten(klappen)?stenose|Aorten(klappen)?insuffizienz|Mitral(klappen)?stenose|Mitral(klappen)?insuffizienz',
      init: { k: 0, g: 80, f: 70, r: 100, v: 100 }, seg: ['k', ['AS', 'AI', 'MS', 'MI']],
      sl: [['g', 'Schweregrad', 0, 100, 10, 0, '%'], ['f', 'Herzfrequenz', 40, 140, 5, 0, '/min'], ['r', 'Peripherer Widerstand', 50, 160, 10, 0, '%'], ['v', 'Füllung (Volumen)', 60, 140, 10, 0, '%']],
      draw(s) {
        const n = kl.lauf({ k: s.k, g: 0, f: 70, r: 100, v: 100 }), o = kl.lauf(s), g = plot({ x: [0, 280], y: [0, 240], xl: 'LV-Volumen in ml', yl: 'LV-Druck in mmHg', xt: [0, 50, 100, 150, 200, 250], yt: [0, 60, 120, 180, 240] });
        const z = (p, c) => `<path class="${c}" d="M${p.map(([a, b]) => g.X(a).toFixed(1) + ' ' + g.Y(Math.min(240, Math.max(0, b))).toFixed(1)).join('L')}Z"/>`;
        return g.wrap(z(n.p, 'ref') + z(o.p, 'cu'), `Druck-Volumen-Schleife, ${KF[s.k]}`);
      },
      out(s) { const o = kl.lauf(s); return [['Blutdruck', de(o.sys) + '/' + de(o.dia)], ['HZV vorwärts', de(o.hzv, 1) + ' l/min'], ['LVEDP', de(o.edp) + ' mmHg'], ['LAP (PCWP)', de(o.lap) + ' mmHg']]; },
      say(s) {
        const o = kl.lauf(s), t = [KF[s.k] + ': ' + (s.g < 20 ? 'kaum Klappenfehler, die Schleife liegt fast auf der gestrichelten Vergleichsschleife.' : ['Die Schleife wird hoch und schmaler, der Ventrikel arbeitet gegen einen Gradienten von im Mittel ' + de(o.grad) + ' mmHg.', 'Die Schleife rückt nach rechts und wird breit. Echte isovolumetrische Phasen fehlen, weil Blut aus der Aorta zurückfließt (' + de(100 * o.rf) + ' %).', 'Die Schleife wird klein: Der Ventrikel füllt sich schlecht, davor staut es sich. Der PCWP zeigt den Vorhof, nicht den Ventrikel.', 'Die Schleife wird breit, aber ' + de(100 * o.rf) + ' % des Schlagvolumens fließen in den Vorhof. Die isovolumetrische Anspannung fehlt.'][s.k])];
        if (s.g >= 50) {
          if (s.k === 0) { if (s.r < 90) t.push('Weniger Widerstand senkt den Blutdruck, der Gradient bleibt: Die Koronarperfusion ist gefährdet.'); if (s.f > 95) t.push('Tachykardie verkürzt Füllung und Koronarperfusion.'); if (s.f < 55) t.push('Das Schlagvolumen ist kaum steigerbar, Bradykardie kostet HZV.'); }
          if (s.k === 1) { if (s.f < 60) t.push('Lange Diastole: Es fließt mehr zurück.'); if (s.r > 110) t.push('Mehr Widerstand treibt Blut zurück in den Ventrikel.'); if (s.r < 90) t.push('Weniger Widerstand fördert den Vorwärtsfluss.'); }
          if (s.k === 2) { if (s.f > 90) t.push('Tachykardie verkürzt die Diastole: Der Vorhofdruck steigt, die Füllung sinkt.'); if (s.r < 90) t.push('Weniger Widerstand senkt vor allem den Blutdruck, das HZV gewinnt wenig.'); }
          if (s.k === 3) { if (s.r > 110) t.push('Mehr Widerstand: Das Blut nimmt den leichteren Weg in den Vorhof.'); if (s.r < 90) t.push('Weniger Widerstand lenkt mehr Blut in die Aorta.'); }
        }
        return t.join(' ');
      },
      ta: [['Schwere MS (mindestens 80 %): Zeige allein über die Herzfrequenz, wie das HZV um mindestens 10 % fällt und der Vorhofdruck steigt.', s => s.k === 2 && s.g >= 80 && s.f > 70 && s.r === 100 && s.v === 100 && kl.lauf(s).hzv <= .9 * kl.lauf({ ...s, f: 70 }).hzv && kl.lauf(s).lap > kl.lauf({ ...s, f: 70 }).lap], ['Schwere AI (mindestens 80 %): Steigere das Vorwärts-HZV um mindestens 20 %, ohne die Füllung zu ändern.', s => s.k === 1 && s.g >= 80 && s.v === 100 && kl.lauf(s).hzv >= 1.2 * kl.lauf({ ...s, f: 70, r: 100 }).hzv], ['Schwere AS (mindestens 80 %): Zeige, warum Vasodilatatoren gefährlich sind (diastolischer Druck unter 50 mmHg bei 70/min).', s => s.k === 0 && s.g >= 80 && s.f === 70 && s.r < 100 && kl.lauf(s).dia < 50]],
      src: 'Vereinfachtes Modell des linken Herzens (zeitabhängige Elastanz, Windkessel, Klappenfluss nach Gorlin) mit frei gewählten Werten für chronische, kompensierte Fehler. Ohne Reflexe, Koronarfluss und Vorhofflimmern. Formen verglichen mit Pressure–volume loop analysis (Wikipedia) und ecgwaves.com, Narkoseziele mit PMC5613597. Gestrichelt: gesundes Herz.' },

    { id: 'o2', t: 'O2-Bindungskurve', sub: 'pH, pCO2 und Temperatur verschieben die Kurve', re: '(^|[^C])O2-Bindungskurve|2,3-D', rk: '(^|[^C])O2-Bindungskurve|2,3-D',
      init: { ph: 7.4, co2: 40, T: 37, p: 40, k: 1 },
      sl: [['ph', 'pH (metabolisch)', 7.0, 7.7, .02, 2], ['co2', 'pCO2', 20, 90, 1, 0, 'mmHg'], ['T', 'Temperatur', 28, 41, .5, 1, '°C'], ['p', 'Ablesen bei pO2', 10, 110, 1, 0, 'mmHg']],
      tg: [['k', 'pCO2 verändert den pH mit (akut, 0,08 je 10 mmHg)']],
      draw(s) {
        const g = plot({ x: [0, 110], y: [0, 100], xl: 'pO₂ in mmHg', yl: 'Sättigung in %', xt: [0, 20, 40, 60, 80, 100], yt: [0, 25, 50, 75, 100] }), f = o2.f(s), v = o2.sat(s.p, f), P = o2.p50(s);
        return g.wrap(g.line(p => o2.sat(p), 'ref') + g.line(p => o2.sat(p, f), 'cu') + `<path class="hl" d="M${g.X(s.p)} ${g.Y(0)}V${g.Y(v)}H${g.X(0)}"/>` + g.dot(s.p, v) + (P < 105 ? `<path class="p5" d="M${g.X(P)} ${g.Y(0)}V${g.Y(50)}"/>` + g.txt(P, 6, 'P50', 'lb', s.p > P && s.p < P + 14 ? 'end' : 'start', s.p > P && s.p < P + 14 ? -6 : 6) : ''), 'O2-Bindungskurve, P50 ' + de(P) + ' mmHg');
      },
      out: s => [['P50', de(o2.p50(s), 1) + ' mmHg'], ['Sättigung bei pO2 ' + s.p, de(o2.sat(s.p, o2.f(s))) + ' %'], ['Wirksamer pH', de(o2.ph(s), 2)]],
      say(s) { const d = o2.p50(s) - 26.86; const a = o2.sat(95, o2.f(s)) - o2.sat(40, o2.f(s)), n = o2.sat(95) - o2.sat(40); return Math.abs(d) < .7 ? 'Normale Lage: Die Kurve deckt die gestrichelte Vergleichskurve genau ab.' : (d > 0 ? 'Rechtsverschiebung: Hämoglobin gibt O2 leichter ab.' : 'Linksverschiebung: Hämoglobin hält O2 fester.') + ` Zwischen pO2 95 und 40 mmHg werden ${de(a)} statt ${de(n)} Sättigungsprozente frei.`; },
      ta: [['Bring den P50 allein über den pCO2 auf mindestens 32 mmHg.', s => o2.p50(s) >= 32 && s.ph === 7.4 && s.T === 37], ['Kühle auf 32 °C oder darunter und gleiche die Linksverschiebung über den pH wieder aus (P50 26 bis 28).', s => s.T <= 32 && Math.abs(o2.p50(s) - 27) <= 1], ['Finde eine Lage, in der bei pO2 60 mmHg weniger als 85 % gesättigt sind.', s => s.p === 60 && o2.sat(60, o2.f(s)) < 85]],
      src: 'Kurve nach Severinghaus (J Appl Physiol 1979), Verschiebung nach Kelman (J Appl Physiol 1966): pO2 × 10^[0,024 (37 − T) + 0,40 (pH − 7,40) + 0,06 (log 40 − log pCO2)]. 2,3-DPG ist nicht im Modell. Ein Anstieg verschiebt nach rechts.' },

    { id: 'sb', t: 'Säure-Basen-Haushalt', sub: 'pCO2 gegen Bikarbonat, mit Kompensation', re: 'Säure-Basen-Haush(?!alt-R)|metabolische (Azidose|Alkalose)|respiratorische (Azidose|Alkalose)|Henderson', rn: 'Hyperthermie',
      init: { c: 40, b: 24 }, sl: [['c', 'pCO2', 15, 100, 1, 0, 'mmHg'], ['b', 'Bikarbonat', 5, 48, 1, 0, 'mmol/l']],
      draw(s) {
        const g = plot({ x: [6.9, 7.7], y: [0, 50], xl: 'pH', yl: 'Bikarbonat in mmol/l', xt: [6.9, 7.1, 7.3, 7.5, 7.7], yt: [0, 10, 20, 30, 40, 50] }), H = c => p => { const v = 0.03 * c * Math.pow(10, p - 6.1); return v > 50 ? NaN : v; };
        const lab = c => { const p = Math.min(7.69, 6.1 + Math.log10(48 / (0.03 * c))); return g.txt(p, Math.min(48, H(c)(p)), c, 'tk', 'end', -5, 2); };
        return g.wrap(`<rect class="zo" x="${g.X(7.35)}" y="${g.Y(26)}" width="${g.X(7.45) - g.X(7.35)}" height="${g.Y(22) - g.Y(26)}"/>` + [20, 40, 60, 80].map(c => g.line(H(c), 'ref') + lab(c)).join('') + g.line(H(s.c), 'cu') + g.dot(sb.ph(s), s.b), 'pH-Bikarbonat-Diagramm, pH ' + de(sb.ph(s), 2));
      },
      out: s => [['pH', de(sb.ph(s), 2)], ['pCO2', s.c + ' mmHg'], ['HCO3', s.b + ' mmol/l']],
      say: s => sb.urteil(s).join('. ').replace('..', '.'),
      ta: [['Stelle eine diabetische Ketoazidose mit Bikarbonat 10 und passender Kompensation ein.', s => s.b === 10 && Math.abs(s.c - 23) <= 2], ['Stelle eine akute Hypoventilation mit pCO2 70 ein.', s => s.c === 70 && Math.abs(s.b - 27) <= 2], ['Mach daraus eine chronische Hyperkapnie: pCO2 70 bei fast normalem pH.', s => s.c === 70 && Math.abs(s.b - 34.5) <= 2.5]],
      src: 'Henderson-Hasselbalch: pH = 6,1 + log (HCO3 / (0,03 × pCO2)). Gestrichelt: Linien gleichen pCO2. Kompensation: Winters-Formel (pCO2 = 1,5 × HCO3 + 8 ± 2) und gängige Faustregeln. Die Beurteilung ersetzt weder Anionenlücke noch Klinik.' },

    { id: 'fs', t: 'Frank-Starling-Kurve', sub: 'Vorlast, Kontraktilität und Nachlast', re: 'Frank-Starling|Vorlast|Preload|Schlagvolumen|Nachlast|Kontraktilität', rn: 'O2-Bedarf|hibernation|Koronarperfusion|Dantrolen',
      init: { e: 130, k: 100, a: 100 }, sl: [['e', 'Vorlast (EDV)', 60, 260, 5, 0, 'ml'], ['k', 'Kontraktilität', 30, 160, 5, 0, '%'], ['a', 'Nachlast', 60, 180, 5, 0, '%']],
      draw(s) {
        const g = plot({ x: [40, 280], y: [0, 160], xl: 'Enddiastolisches Volumen in ml', yl: 'Schlagvolumen in ml', xt: [50, 100, 150, 200, 250], yt: [0, 40, 80, 120, 160] }), n = { k: 100, a: 100 }, v = fs.sv(s.e, s), w = fs.sv(s.e + 20, s);
        return g.wrap(g.line(e => fs.sv(e, n), 'ref') + g.line(e => fs.sv(e, s), 'cu') + `<path class="st" d="M${g.X(s.e)} ${g.Y(v)}H${g.X(s.e + 20)}V${g.Y(w)}"/>` + g.dot(s.e, v), 'Frank-Starling-Kurve, Schlagvolumen ' + de(v) + ' ml');
      },
      out: s => [['Schlagvolumen', de(fs.sv(s.e, s)) + ' ml'], ['Ejektionsfraktion', de(100 * fs.sv(s.e, s) / s.e) + ' %'], ['+20 ml Vorlast', '+' + de(fs.d(s)) + ' % SV']],
      say(s) { const d = fs.d(s); return d >= 10 ? 'Steiler Teil der Kurve: Mehr Vorlast bringt deutlich mehr Schlagvolumen. Das Herz ist volumenreagibel.' : d >= 5 ? 'Übergang zum Plateau: Volumen bringt nur noch wenig.' : 'Plateau: Volumen erhöht hier vor allem den Füllungsdruck. Mehr Schlagvolumen kommt jetzt über Kontraktilität oder weniger Nachlast.'; },
      ta: [['Bring ein schwaches Herz (Kontraktilität 50 %) ohne Volumengabe über 45 ml Schlagvolumen. Vorlast höchstens 130 ml.', s => s.k === 50 && s.e <= 130 && fs.sv(s.e, s) > 45], ['Finde bei normaler Kontraktilität und Nachlast den Punkt, ab dem +20 ml weniger als 5 % bringen.', s => s.k === 100 && s.a === 100 && fs.d(s) < 5 && fs.d(s) > 3.5], ['Erzeuge eine Ejektionsfraktion unter 30 %.', s => fs.sv(s.e, s) / s.e < .3]],
      src: 'Schematisches Modell mit frei gewählten Zahlen, die Form zählt. Ein absteigender Schenkel ist bewusst nicht gezeichnet: Am intakten Herzen ist er umstritten.' },

    { id: 'ka', t: 'Kapnografie', sub: 'Kurvenformen erkennen und erklären', re: 'Kapnogra|Kapnometr|etCO2|endtidal|CO2-Nachweis|exspiratorische CO2', rk: 'pECO2|endtidale',
      init: { ...KN }, pre: KP, quiz: true,
      sl: [['f', 'Atemfrequenz', 6, 30, 1, 0, '/min'], ['vt', 'Tidalvolumen', 300, 800, 10, 0, 'ml'], ['v', 'CO2-Produktion', 100, 600, 10, 0, 'ml/min'], ['o', 'Obstruktion', 0, 100, 5, 0, '%'], ['q', 'Lungenperfusion', 5, 100, 5, 0, '%'], ['re', 'Rückatmung (Grundlinie)', 0, 20, 1, 0, 'mmHg']],
      draw(s) { const m = ka.pa(s) > 78 ? 130 : 80, g = plot({ x: [0, 15], y: [0, m], xl: 'Zeit in s', yl: 'CO₂ in mmHg', xt: [0, 5, 10, 15], yt: m > 80 ? [0, 40, 80, 120] : [0, 20, 40, 60, 80] }); return g.wrap(`<rect class="zo" x="${g.l}" y="${g.Y(45)}" width="${g.W - g.l - g.r}" height="${g.Y(35) - g.Y(45)}"/>` + g.line(t => ka.y(t, s), 'cu', 700), 'Kapnogramm'); },
      out: s => [['etCO2', de(ka.et(s)) + ' mmHg'], ['paCO2', s.oe ? 'nicht ablesbar' : de(ka.pa(s)) + ' mmHg'], ['Differenz', s.oe ? '–' : de(ka.pa(s) - ka.et(s)) + ' mmHg']],
      say(s) { const p = KP.find(p => Object.keys(KN).every(k => ({ ...KN, ...p[1] })[k] === s[k])); if (p) return p[2]; const o = []; if (s.oe) return KP[8][2]; if (s.o >= 30) o.push('Schräger Anstieg durch Obstruktion.'); if (s.re >= 3) o.push('Angehobene Grundlinie durch Rückatmung.'); if (s.q <= 70) o.push('Mehr alveolärer Totraum, dadurch größere Differenz zwischen paCO2 und etCO2.'); const e = ka.pa(s); o.push(e > 45 ? 'Die alveoläre Ventilation reicht für die CO2-Produktion nicht aus.' : e < 35 ? 'Hyperventilation im Verhältnis zur CO2-Produktion.' : 'Ventilation und CO2-Produktion passen zusammen.'); return o.join(' '); },
      ta: [['Gleiche eine CO2-Produktion von 400 ml/min über die Beatmung aus (paCO2 35 bis 45).', s => s.v === 400 && ka.pa(s) >= 35 && ka.pa(s) <= 45], ['Erzeuge einen etCO2 unter 20 mmHg bei normalem paCO2.', s => !s.oe && ka.et(s) < 20 && ka.pa(s) >= 35 && ka.pa(s) <= 45]],
      src: 'paCO2 = 0,863 × V̇CO2 / alveoläre Ventilation (anatomischer Totraum 150 ml, 5 % alveolärer Totraum). Die Kurvenform ist schematisch. Beim Perfusionseinbruch zeigt das Modell die ersten Minuten, der paCO2 steigt erst danach. Farbiges Band: 35 bis 45 mmHg.' },

    { id: 'tof', t: 'Train of four', sub: 'Blocktiefe, Fading und Antagonisierung', re: 'train.of.four|\\bTOF\\b|Fading|Relaxometrie|Nervenstimulator|Phase-II|Depolarisationsblock|Restblock', rk: 'Nichtdepolarisationsblock|Phase-I|Nervenstimulator',
      init: { x: 60, b: 0 }, seg: ['b', ['Nichtdepolarisierend', 'Succinylcholin']],
      sl: [['x', 'Erholung', 0, 100, 1, 0, '%']],
      draw(s) {
        const t = tof.tw(s), W = 360, h = 220, b = 176, m = 140; let o = `<line class="gr" x1="30" x2="330" y1="${b}" y2="${b}"/><line class="ref" x1="30" x2="330" y1="${b - m}" y2="${b - m}"/><text class="tk" x="30" y="${b - m - 7}">Ausgangswert vor Relaxierung</text>`;
        t.forEach((v, i) => { const x = 62 + i * 70; o += `<rect class="ba" x="${x - 12}" y="${b - m * v}" width="24" height="${Math.max(0, m * v)}" rx="4"/>` + (v < .02 ? `<text class="lb" x="${x}" y="${b - 8}" text-anchor="middle">–</text>` : '') + `<text class="ax" x="${x}" y="${b + 20}" text-anchor="middle">T${i + 1}</text>`; });
        return `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="Vier Reizantworten">${o}</svg>`;
      },
      out: s => [['Antworten', tof.n(s) + ' von 4'], ['TOF-Quotient', tof.n(s) === 4 ? de(tof.r(s), 2) : 'nicht messbar'], ['Posttetanic Count', s.b ? 'entfällt' : tof.ptc(s) >= 15 ? '≥ 15' : String(tof.ptc(s))]],
      say: s => tof.stufe(s).join(': '),
      ta: [['Stelle einen tiefen Block ein, aus dem Sugammadex noch antagonisieren kann.', s => !s.b && tof.stufe(s)[0] === 'Tiefer Block'], ['Finde den gefährlichen Bereich: kein sichtbares Fading, aber noch Restblock.', s => !s.b && tof.stufe(s)[0] === 'Minimaler Block'], ['Zeige den Unterschied: alle vier Antworten auf etwa der halben Höhe.', s => s.b === 1 && Math.abs(tof.tw(s)[0] - .5) < .08]],
      src: 'Schematisch, der Regler bildet keine Zeit und keine Rezeptorbesetzung ab. Schwellen und Antagonisierung: ESAIC-Leitlinie (Fuchs-Buder, Eur J Anaesthesiol 2023; 40: 82–94), ASA-Leitlinie (Thilen, Anesthesiology 2023; 138: 13–41).' },

    { id: 'mac', t: 'MAC und Alter', sub: 'Volatiles Anästhetikum plus Lachgas', re: '\\bMAC\\b|minimale alveoläre', rn: 'Naloxon|Berghöhe',
      init: { a: 40, g: 0, et: 45, n: 0 }, seg: ['g', G.map(g => g[0])],
      sl: [['a', 'Alter', 1, 95, 1, 0, 'Jahre'], ['et', 'Endtidal', 0, 100, 1, 0, '', s => de(s.et / 100 * G[s.g][2], 2) + ' Vol.-%'], ['n', 'Lachgas endtidal', 0, 70, 5, 0, 'Vol.-%']],
      draw(s) { const m = G[s.g][2], g = plot({ x: [0, 95], y: [0, m], xl: 'Alter in Jahren', yl: 'Vol.-% endtidal', xt: [0, 20, 40, 60, 80], yt: m > 10 ? [0, 4, 8, 12] : m > 3 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3] }), q = 1 - s.n / 104; return g.wrap((s.n ? g.line(a => mac.at(a, s.g), 'ref', 90, 1) : '') + g.line(a => Math.max(0, mac.at(a, s.g) * (1 - s.n / mac.n2o(a))), 'cu', 90, 1) + g.dot(s.a, s.et / 100 * m), 'MAC in Abhängigkeit vom Alter'); },
      out: s => [['1 MAC in diesem Alter', de(mac.at(s.a, s.g), 2) + ' Vol.-%'], ['Eingestellt', de(mac.sum(s), 2) + ' MAC']],
      say(s) { const v = mac.sum(s); return (v < .3 ? 'Unter 0,3 MAC: Aufwachen ist wahrscheinlich (MACawake liegt bei Volatilen um ein Drittel MAC).' : v < .7 ? 'Unter 0,7 MAC: Ohne weiteres Hypnotikum steigt das Awareness-Risiko.' : v <= 1.3 ? 'Um 1 MAC: Die Hälfte der Patienten bewegt sich auf den Hautschnitt, sofern nichts anderes wirkt. Bei 1,3 MAC sind es etwa 5 %.' : 'Über 1,3 MAC: Vasodilatation und Hypotension rücken in den Vordergrund.') + (s.n ? ' Lachgas addiert sich, die durchgezogene Linie zeigt den verbleibenden Bedarf.' : ''); },
      ta: [['Stelle für 80 Jahre genau 1,0 MAC Sevofluran ohne Lachgas ein (±0,05).', s => s.a === 80 && s.g === 0 && !s.n && Math.abs(mac.sum(s) - 1) <= .05], ['Halte 1,0 MAC im gleichen Alter mit 50 % Lachgas.', s => s.a === 80 && s.n === 50 && Math.abs(mac.sum(s) - 1) <= .05]],
      src: 'Mapleson (Br J Anaesth 1996; 76: 179–85): MAC = MAC40 × 10^[−0,00269 (Alter − 40)], gültig ab 1 Jahr. MAC40: Sevofluran 1,80, Isofluran 1,17, Desfluran 6,6, Lachgas 104 Vol.-%. Hinweise zur Narkosetiefe sind Lehrbuchwissen, keine Dosierungsempfehlung.' },

    { id: 'cb', t: 'Hirndurchblutung', sub: 'Autoregulation, CPP und paCO2', re: 'Autoregulation|Hirndurchblutung|zerebrale[nr]? (Perfusion|Blutfluss|Durchblutung)|\\bCPP\\b|\\bICP\\b|Hirndruck|zerebrovaskul|\\bCBF\\b',
      init: { m: 90, i: 10, c: 40, h: 0, z: 0 }, sl: [['m', 'Mittlerer arterieller Druck', 30, 200, 5, 0, 'mmHg'], ['i', 'Hirndruck (ICP)', 0, 60, 1, 0, 'mmHg'], ['c', 'paCO2', 20, 80, 1, 0, 'mmHg']],
      tg: [['h', 'Chronische Hypertonie (Kurve nach rechts verschoben)'], ['z', 'Autoregulation aufgehoben (z. B. SHT)']],
      draw(s) { const g = plot({ x: [0, 200], y: [0, 120], xl: 'Zerebraler Perfusionsdruck in mmHg', yl: 'CBF in ml/100 g/min', xt: [0, 50, 100, 150, 200], yt: [0, 20, 50, 80, 110] }), n = { c: 40 }, p = cb.cpp(s); return g.wrap(`<rect class="zr" x="${g.l}" y="${g.Y(20)}" width="${g.W - g.l - g.r}" height="${g.Y(0) - g.Y(20)}"/>` + g.line(p => cb.f(p, n), 'ref', 200) + g.line(p => cb.f(p, s), 'cu', 200) + g.dot(p, cb.f(p, s)) + g.txt(196, 5, 'Ischämie droht', 'tk', 'end'), 'Autoregulation der Hirndurchblutung'); },
      out: s => [['CPP', de(cb.cpp(s)) + ' mmHg'], ['CBF', de(cb.f(cb.cpp(s), s)) + ' ml/100 g/min']],
      say(s) { const p = cb.cpp(s), f = cb.f(p, s), o = []; if (s.z) o.push('Ohne Autoregulation folgt die Durchblutung passiv dem Druck.'); else if (p < (s.h ? 75 : 50)) o.push('Unterhalb der unteren Grenze: Die Gefäße sind maximal weit, die Durchblutung fällt mit dem Druck.'); else if (p > (s.h ? 175 : 150)) o.push('Oberhalb der oberen Grenze: Durchbruch der Autoregulation, Ödem- und Blutungsgefahr.'); else o.push('Im Autoregulationsbereich bleibt die Durchblutung druckunabhängig.'); if (s.c < 35) o.push('Hypokapnie verengt die Gefäße: weniger Blutvolumen, weniger ICP, aber Ischämiegefahr.'); if (s.c > 45) o.push('Hyperkapnie erweitert die Gefäße und kann den ICP erhöhen.'); if (f < 20) o.push('CBF unter 20: kritischer Bereich.'); return o.join(' '); },
      ta: [['ICP 30: Wie hoch muss der MAP mindestens sein, damit der CPP 60 erreicht?', s => s.i === 30 && cb.cpp(s) === 60], ['Zeige, warum ein MAP von 70 beim Hypertoniker zu niedrig sein kann (ICP 10).', s => s.h && s.m === 70 && s.i === 10], ['Senke die Durchblutung nur über den paCO2 auf höchstens 30.', s => s.c < 40 && !s.z && cb.cpp(s) >= 75 && cb.f(cb.cpp(s), s) <= 30]],
      src: 'Schematisch nach dem klassischen Lassen-Konzept (Plateau 50 bis 150 mmHg). Die Grenzen schwanken individuell stark, neuere Arbeiten sehen die untere eher höher. CO2-Reaktivität mit 3 % je mmHg angesetzt.' },

    { id: 'puls', t: 'Pulsoxymeter', sub: 'Anzeige und echte Sättigung bei CO-Hb und Met-Hb', re: 'Puls-?ox[iy]', rk: 'Puls-?ox[iy]', rn: 'Mindestforderungen|pO2 einer Blutprobe',
      init: { s: 98, c: 0, m: 0 }, pre: PP, sl: [['s', 'Sättigung des funktionsfähigen Hb', 50, 100, 1, 0, '%'], ['c', 'CO-Hb', 0, 60, 1, 0, '%'], ['m', 'Met-Hb', 0, 40, 1, 0, '%']],
      draw(s) {
        const v = pu.zeigt(s), o = pu.o(s), R = pu.r(v), d = Math.abs(v - o) >= 5;
        const w = (y, a, c) => { let p = ''; for (let x = 16; x <= 196; x += 2) { const u = ((x - 16) % 60) / 60; p += `${p ? 'L' : 'M'}${x} ${(y - a * (Math.exp(-(((u - .24) / .11) ** 2)) + .42 * Math.exp(-(((u - .52) / .13) ** 2)))).toFixed(1)}`; } return `<path class="${c}" d="${p}"/>`; };
        const teil = [['O₂-Hb', o, 'to'], ['Desoxy-Hb', 100 - s.c - s.m - o, 'td'], ['CO-Hb', s.c, 'tc'], ['Met-Hb', s.m, 'tm']]; let x = 12, q = '';
        for (const [, p, c] of teil) { const b = p / 100 * 336; if (b > .5) q += `<rect class="${c}" x="${x.toFixed(1)}" y="186" width="${Math.max(1, b - 2).toFixed(1)}" height="30" rx="4"/>`; x += b; }
        const leg = teil.map(([n, p, c], i) => { const X = i % 2 ? 188 : 12, Y = 238 + (i > 1 ? 24 : 0); return `<rect class="${c}" x="${X}" y="${Y - 11}" width="13" height="13" rx="3"/><text class="lt" x="${X + 20}" y="${Y}">${n} ${de(p)} %</text>`; }).join('');
        return `<svg viewBox="0 0 360 272" role="img" aria-label="Pulsoxymeter zeigt ${de(v)} Prozent, echter Anteil O2-Hämoglobin ${de(o)} Prozent">` +
          `<text class="tk" x="16" y="20">Rot, 660 nm</text>${w(84, 22 * R, 'wr')}<text class="tk" x="16" y="106">Infrarot, 940 nm</text>${w(150, 22, 'wi')}` +
          `<rect class="mo" x="212" y="8" width="136" height="70" rx="10"/><text class="mt" x="226" y="28">Anzeige SpO₂</text><text class="mz" x="226" y="66">${de(v)} %</text>` +
          `<rect class="ec${d ? ' ab' : ''}" x="212" y="86" width="136" height="70" rx="10"/><text class="tk" x="226" y="106">Echtes O₂-Hb</text><text class="ez" x="226" y="144">${de(o)} %</text>` +
          `<text class="tk" x="12" y="178">Hämoglobin im arteriellen Blut</text>${q}${leg}</svg>`;
      },
      out: s => [['Quotient R', de(pu.r(pu.zeigt(s)), 2)], ['Anzeige zu hoch um', de(Math.max(0, pu.zeigt(s) - pu.o(s))) + ' Punkte']],
      say(s) {
        const o = [], v = pu.zeigt(s), e = pu.o(s);
        if (s.c >= 5) o.push(`CO-Hb wird wie O2-Hb gezählt. Das Gerät zeigt ${de(v)} %, tatsächlich tragen nur ${de(e)} % des Hämoglobins Sauerstoff.`);
        if (s.m >= 35) o.push('Met-Hb absorbiert Rot und Infrarot ähnlich stark. Die Anzeige bleibt in der Nähe von 85 % hängen und reagiert kaum noch auf die echte Sättigung.');
        else if (s.m >= 5) o.push('Met-Hb zieht R Richtung 1 und die Anzeige Richtung 85 %. Sie sinkt, aber weniger als das echte O2-Hb.');
        if (!o.length) o.push(s.s >= 95 ? 'Ohne Dyshämoglobine stimmen Anzeige und echter Wert überein. Das rote Signal ist klein, weil O2-Hb kaum Rot absorbiert.' : s.s >= 70 ? 'Mehr Desoxy-Hb absorbiert mehr Rot: Das rote Signal wächst, R steigt, die Anzeige fällt zu Recht.' : 'Unter etwa 70 % ist ein echtes Gerät ungenau, das Modell rechnet hier nur weiter.');
        return o.join(' ');
      },
      ta: [['CO-Vergiftung: Erzeuge eine Anzeige von mindestens 95 % bei weniger als 60 % echtem O2-Hb.', s => s.m === 0 && pu.zeigt(s) >= 95 && pu.o(s) < 60], ['Zeige das Met-Hb-Plateau: Anzeige 80 bis 86 % bei weniger als 60 % echtem O2-Hb, ohne CO.', s => s.c === 0 && pu.zeigt(s) >= 80 && pu.zeigt(s) <= 86 && pu.o(s) < 60], ['Bring R ohne Dyshämoglobin auf 1. Welche Sättigung gehört dazu?', s => !s.c && !s.m && Math.abs(pu.r(pu.zeigt(s)) - 1) < .03]],
      src: 'Näherung, kein Gerätealgorithmus. CO-Hb: Anzeige etwa O2-Hb + CO-Hb (Barker und Tremper 1987, doi 10.1097/00000542-198705000-00014, Hunde). Met-Hb: Abfall bis zum Plateau von 84 bis 86 % ab etwa 35 % (Barker 1989, doi 10.1097/00000542-198901000-00021, Hunde), dazwischen linear angenommen. R: 0,4 entspricht 100 %, 1 entspricht 85 %, 2 entspricht 50 % (LITFL Part One). Beides zusammen und die Form der Pulswellen sind Annahmen.' }
  ];
  root.SimModel = { pu, o2, sb, fs, ka, tof, mac, cb, kl, an, dr, st, KN, KP };
  if (typeof module !== 'undefined') module.exports = { SIMS: root.SIMS, ...root.SimModel };
})(typeof window !== 'undefined' ? window : globalThis);

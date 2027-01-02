/* node tests/test.js – nur erfundene Beispieldaten, keine Buchinhalte */
const assert = require('assert'); global.Core = require('../core.js'); const C = Core, Y = require('../sync.js'), M = require('../sims.js');
let n = 0; const t = (name, f) => Promise.resolve().then(f).then(() => { n++; }, e => { console.error('FEHLER', name, '\n', e.message); process.exitCode = 1; });
const TXT = `#FACHARZT 1
Stand: 2026-01-01
Quelle: Beispiel
=KAPITEL 1 | Obst
=ABSCHNITT 1.1 | Kernobst
?1 [S. 4] Äpfel
a+ wachsen am Baum
  > Ja.
  1. eins
  2. zwei
b- sind blau
  > Nein.
  ! [A!] Es gibt blaue || Atlas
c+ x
  > .
d+ x
  > .
e- x
  > .
=KAPITEL 2 | Gemüse
=ABSCHNITT 2.0 | Gemüse
?2 [S. 9] Kohl
a+ x
  > .
b+ x
  > .
c+ x
  > .
  + [B] Weil das so ist.
d+ x
  > .
e+ x
  > .
#STUDIE 9.1 | Titel
n: n = 3
zit: A (1999) B
fazit: F
#PAAR p | A | B
>> Merke
@ Apfel
Farbe | rot | gelb`;
const D = C.parse(TXT), H = 20000;
(async () => {
  await t('Einlesen', () => { assert.equal(D.q.length, 2); assert.equal(D.q[0].p, 4); assert.equal(D.byId['1a'].c, 'Ja.\n1. eins\n2. zwei'); assert.equal(D.byId['1b'].r, false); assert.deepEqual(C.notiz(D.byId['1b'].h), { st: 'A', x: true, wohl: false, alt: false, t: 'Es gibt blaue', q: 'Atlas' }); assert.deepEqual(C.notiz(D.byId['2c'].v), { st: 'B', x: false, wohl: false, alt: false, t: 'Weil das so ist.', q: '' }); assert.equal(D.byId['2d'].v, ''); assert.equal(D.st[0].fazit, 'F'); assert.deepEqual(D.pa[0].z, [['Farbe', 'rot', 'gelb']]); assert.throws(() => C.parse('hallo')); });
  await t('Wiedervorlage', () => {
    const S = C.leer(); let r = C.grade(S, 'a', true, true, { today: H }); assert.equal(r.due, H + 7);
    r = C.grade(S, 'a', true, true, { today: H + 7 }); assert.equal(r.due, H + 23);
    r = C.grade(S, 'a', true, true, { today: H + 8 }); assert.equal(r.due, H + 23, 'vorzeitig verschiebt nichts');
    r = C.grade(S, 'a', false, true, { today: H + 23 }); assert.equal(r.g, 'X'); assert.equal(r.due, H + 24);
    r = C.grade(S, 'a', true, true, { today: H + 23, rep: true }); assert.equal(r.g, 'X'); assert.ok(r.due <= H + 25);
    r = C.grade(S, 'a', true, true, { today: H + 25 }); assert.equal(r.g, 'S');
    r = C.grade(S, 'b', true, false, { today: H }); assert.equal(r.due, H + 2);
    for (let i = 0; i < 20; i++) r = C.grade(S, 'c', true, true, { today: H + i * 400 }); assert.equal(r.l, C.IV.length - 1);
  });
  await t('Serie mit freiem Tag', () => { const S = C.leer(); for (const d of [0, 1, 3, 4, 7]) C.count(S, 'g', H - d, true, true); assert.equal(C.streak(S, H), 4); assert.equal(C.streak(S, H + 1), 4); assert.equal(C.streak(S, H + 3), 0); });
  await t('Zusammenführen', () => {
    const A = C.leer(), B = C.leer(); C.grade(A, '1a', true, true, { now: 1e12, today: H }); C.grade(B, '1a', false, true, { now: 2e12, today: H }); C.grade(B, '1b', true, true, { now: 1e12, today: H }); C.count(A, 'x', H, true); C.count(B, 'y', H, false); A.h.k = { t: 1, q: 'z' }; B.h.k = { t: 2, q: 'z', del: 1 };
    const m = C.merge(A, B); assert.equal(m.s['1a'].g, 'X'); assert.ok(m.s['1b']); assert.equal(Object.keys(m.d[C.dayKey(H)]).length, 2); assert.equal(m.h.k.del, 1);
    assert.equal(C.stable(m), C.stable(C.merge(B, A))); assert.equal(C.stable(m), C.stable(C.merge(m, A)));
  });
  await t('Sicher Gewusstes kommt nur auf Wunsch', () => {
    const S = C.leer(); C.grade(S, '1a', true, true, { today: H }); assert.ok(C.fertig(S.s['1a'])); assert.equal(C.dueList(D, S, H + 500).length, 0); assert.ok(!C.plan(D, S, H + 500).some(a => a.id === '1a')); assert.deepEqual(C.sicherList(D, S).map(a => a.id), ['1a']);
    C.grade(S, '1b', true, false, { today: H }); assert.ok(!C.fertig(S.s['1b'])); assert.equal(C.dueList(D, S, H + 2).length, 1);
    C.grade(S, '1c', false, false, { today: H }); C.grade(S, '1c', true, true, { today: H, rep: true }); assert.ok(!C.fertig(S.s['1c']), 'Zweiter Anlauf zählt nicht');
    C.grade(S, '1c', true, true, { today: H + 1 }); assert.ok(C.fertig(S.s['1c'])); C.grade(S, '1a', false, true, { today: H + 9 }); assert.ok(!C.fertig(S.s['1a']));
  });
  await t('Fragenauswahl', () => { const q = n => ({ n, a: ['a', 'b'].map(x => ({ id: n + x })) }), D = { q: [1, 2, 3, 4, 5, 6, 7, 8].map(q) }, S = C.leer(), N = s => { const w = C.nummern(D, s); return w.t + '|' + w.x.join(); }, ids = l => l.map(x => x.id).join();
    for (const [e, s] of [['1-3, 5, 8', '|'], ['1 bis 3, 5 und 8', '|'], ['8;5 3–1', '|'], ['Fragen 1 - 3,5,,8,', '|'], ['1-3 2 5 8', '|']]) assert.equal(N(e), '1-3, 5, 8' + s, e);
    assert.equal(N('6-20, 99, abc'), '6-8|6-20,99,abc'); assert.equal(N(''), '|'); assert.equal(N('3-'), '|3-'); assert.equal(N('4, 5'), '4, 5|');
    C.grade(S, '2a', true, true, { today: 10 }); C.grade(S, '3a', false, true, { today: 10 }); const vor = JSON.stringify(S); assert.equal(ids(C.auswahl(D, S, 10, '3, 2').alle), '2a,2b,3a,3b'); assert.equal(ids(C.auswahl(D, S, 10, '2-3').neu), '2b,3b'); assert.equal(ids(C.auswahl(D, S, 40, '2-3').offen), '2b,3a,3b'); assert.equal(JSON.stringify(S), vor); });
  await t('Simulator-Stichwörter treffen nicht mitten im Wort', () => { const m = (M.SIMS || global.SIMS), h = s => m.filter(x => [x.re, x.rk].some(r => r && new RegExp(r, 'i').test(s))).map(x => x.id); for (const w of ['Sauerstoff', 'Wasserstoffionen', 'Stoffwechsel', 'Kapnoperitoneum', 'positiver endexspiratorischer Druck', 'CO2-Bindungskurve']) assert.deepEqual(h(w), [], w); assert.deepEqual(h('TOF-Ratio'), ['tof']); assert.deepEqual(h('die O2-Bindungskurve'), ['o2']); });
  await t('Schaubilder', () => {
    const B = require('../bilder.js'); for (const b of B.BILDER) { const s = B.zeichne(b.id, []), im = new Set([...s.matchAll(/data-e="([^"]*)"/g)].flatMap(x => x[1].split(' '))); assert.ok(b.s[b.start], b.id); assert.ok(b.q, b.id); assert.ok(!/NaN|undefined/.test(s), b.id); assert.deepEqual([...im].sort(), Object.keys(b.s).sort(), b.id); assert.ok(/class="e [^"]*an"/.test(s), b.id); }
    const d = C.parse(TXT + '\n#BILDER\n1a pyruvat pdh,ldh\n2 pyruvat\n'); assert.deepEqual(d.bi['1a'], { b: 'pyruvat', k: ['pdh', 'ldh'] }); assert.equal(d.bi['2'].b, 'pyruvat');
  });
  await t('Sicher? Vormerkung und Ergebnis', () => {
    const d = C.parse(TXT + '\n#BILDER\n1a pyruvat\n#PRUEF\n1a 2027-01-02T16:30 [A] Geprüft || Quelle\n  zweite Zeile\n#WORT\nKern | [B] x\n'); assert.equal(d.pr['1a'].t, Date.UTC(2027, 0, 2, 16, 30)); assert.match(d.pr['1a'].h, /^\[A\] Geprüft/); assert.equal(Object.keys(d.pr).length, 1); assert.equal(d.sw.kern.w, 'Kern'); { const e = C.parse(TXT + '\n#WORT\nDies hier @338a: Chlorid | [B] Text || Q\n').sw[C.norm('Dies hier')]; assert.deepEqual([e.w, e.a, e.ti, e.t], ['Dies hier', '338a', 'Chlorid', '[B] Text || Q']); } assert.equal(d.bi['1a'].b, 'pyruvat');
    const A = C.leer(), B = C.leer(); A.p['1a'] = { z: 5, t: 5 }; B.p['1a'] = { z: 5, t: 9, g: 1 }; assert.equal(C.merge(A, B).p['1a'].g, 1); const alt = C.leer(); delete alt.p; assert.deepEqual(C.merge(alt, A).p, A.p);
    assert.deepEqual([C.notiz('[A!?] T').wohl, C.notiz('[A!~?] T').alt, C.notiz('[A!] T').wohl, C.notiz('[C] T').wohl, C.notiz('T').t], [true, true, false, true, 'T']);
  });
  await t('Korrigierte Aussagen zählen nach heutigem Stand', () => { assert.deepEqual([C.soll({ r: true, h: '[A!] x' }), C.soll({ r: false, h: '[B!~?] x' }), C.soll({ r: true, h: '[A] x' }), C.soll({ r: false, h: '' })], [false, true, true, false]); });
  await t('Rundenplan', () => { const S = C.leer(); assert.equal(C.plan(D, S, H).length, 10); C.grade(S, '2a', false, true, { today: H - 1 }); C.grade(S, '2b', false, false, { today: H - 5 }); assert.deepEqual(C.plan(D, S, H).map(a => a.id).filter(x => x === '2a' || x === '2b'), ['2a', '2b']); assert.ok(!S.s[C.plan(D, S, H)[0].id], 'Neues zuerst'); S.c.buch = { v: 1, t: 1 }; assert.ok(!C.plan(D, S, H).some(a => a.q.n === 1)); assert.equal(C.plan(D, S, H, { qs: [D.q[0]] }).length, 5); });
  await t('Text', () => { assert.equal(C.chem('paCO2, HCO3, O2-Gabe, α2, H2-Blocker, O25'), 'paCO₂, HCO₃, O₂-Gabe, α₂, H2-Blocker, O25'); const s = 'CO2 H2CO3 N2O β1'; assert.equal(C.chem(s).length, s.length); });
  await t('Abgleich zweier Geräte mit Konflikt', async () => {
    const f = {}; let k = 0, w = 0; const ad = stoer => ({ list: async () => Object.fromEntries(Object.entries(f).map(([n, x]) => [n, x.sha])), read: async n => f[n].t, write: async (n, t2, sha) => { if (stoer) { stoer(); stoer = null; } if ((f[n] || {}).sha !== sha) { const e = new Error(); e.status = 409; throw e; } w++; f[n] = { t: t2, sha: 's' + ++k }; } });
    f[Y.INHALT] = { t: TXT, sha: 'i1' };
    const G = () => { const g = { S: C.leer(), i: null }; g.o = { get: () => g.S, set: z => g.S = z, inhaltSha: () => g.i, setInhalt: async (x, s) => { C.parse(x); g.i = s; } }; return g; };
    const a = G(), b = G(); C.grade(a.S, '1a', true, true, { now: 5 }); assert.equal((await Y.abgleich(ad(), a.o)).neu, true); C.grade(b.S, '2a', true, true, { now: 6 });
    const c = C.leer(); C.grade(c, '1c', true, true, { now: 7 });
    await Y.abgleich(ad(() => { f[Y.STAND] = { t: JSON.stringify(C.merge(JSON.parse(f[Y.STAND].t), c)), sha: 's' + ++k }; }), b.o);
    await Y.abgleich(ad(), a.o); assert.deepEqual(Object.keys(a.S.s).sort(), ['1a', '1c', '2a']); assert.equal(C.stable(a.S), C.stable(b.S)); const v = w; assert.equal((await Y.abgleich(ad(), a.o)).neu, false); assert.equal(w, v, 'ohne Änderung kein Schreiben');
  });
  await t('Modelle', () => {
    const o = M.SIMS.find(x => x.id === 'o2').init, near = (x, y, d) => assert.ok(Math.abs(x - y) <= d, x + ' statt ' + y);
    near(M.o2.p50(o), 26.9, .1); near(M.o2.sat(M.o2.p50(o)), 50, .5); near(M.o2.sat(40), 75, 1); near(M.o2.sat(60), 90, 1.5); assert.ok(M.o2.p50({ ...o, ph: 7.2 }) > 27 && M.o2.p50({ ...o, T: 30 }) < 26 && M.o2.p50({ ...o, co2: 60 }) > 27);
    near(M.sb.ph({ c: 40, b: 24 }), 7.4, .01); near(M.mac.at(40, 0), 1.8, .001); near(M.mac.at(80, 0), 1.4, .02); near(M.ka.pa(M.KN), 37, 1);
    for (let x = 0; x < 100; x++) { const p = M.tof.tw({ x, b: 0 }), q = M.tof.tw({ x: x + 1, b: 0 }); for (let i = 0; i < 4; i++) { assert.ok(q[i] >= p[i] - 1e-9); if (i) assert.ok(p[i] <= p[i - 1] + 1e-9); } }
    { const P = M.SimModel ? M.SimModel.pu : M.pu, z = (s, c, m) => P.zeigt({ s, c, m }); near(z(100, 0, 0), 100, .01); near(z(70, 0, 0), 70, .01); near(z(100, 70, 0), 100, .01); near(z(100, 0, 35), 85, .01); near(z(100, 0, 40), 85, .01); near(P.r(100), .4, .01); near(P.r(85), 1, .01); near(P.r(50), 2, .01); for (let s = 50; s <= 100; s += 10) for (let c = 0; c <= 60; c += 20) for (let m = 0; m <= 40; m += 10) assert.ok(z(s, c, m) >= P.o({ s, c, m }) - .01 && z(s, c, m) <= 100.01, [s, c, m].join()); }
    for (const s of M.SIMS) assert.ok(!/NaN|undefined/.test(s.draw(s.init) + s.say(s.init) + s.out(s.init)), s.id);
    for (const [k, g] of [[0, 90], [1, 90], [2, 90], [3, 90]]) { const n = M.kl.lauf({ k, g: 0, f: 70, r: 100, v: 100 }), x = M.kl.lauf({ k, g, f: 70, r: 100, v: 100 }); assert.ok(x.hzv > 2 && x.hzv < 9 && x.sys > 60 && x.sys < 220 && x.lap > 4, k + ' ' + JSON.stringify([x.hzv, x.sys, x.lap]));
      if (k === 0) assert.ok(x.pmax > n.pmax + 30 && x.lap > n.lap); if (k === 1) assert.ok(x.vmax > n.vmax + 40 && x.dia < n.dia - 10); if (k === 2) assert.ok(x.vmax < n.vmax && x.lap > n.lap + 5); if (k === 3) assert.ok(x.vmax > n.vmax + 30 && x.lap > n.lap + 3 && x.rf > .3); }
  });
  console.log(n + ' Tests bestanden');
})();

/* Schaubilder. Eigene Zeichnungen, nicht aus einem Buch. Jeder Schritt hat einen Schlüssel: Er lässt sich hervorheben und antippen.
   Welche Aussage welches Bild mit welchem Schritt zeigt, steht fest in der Inhaltsdatei (#BILDER), nicht über Stichwörter. */
(function (root) {
  'use strict';
  const W = 360, LH = 17;
  const g = (k, s, c = '') => `<g class="e ${c}"${k ? ` data-e="${k}"` : ''}>${s}</g>`;
  /* Kasten um (x, y). c: b Stoff, z Ziel/Wirkung, m Medikament, k Krankheit, f nur Text */
  const box = (k, x, y, w, t, c = 'b') => { const l = [].concat(t), h = l.length * LH + 13; return g(k, `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="8"/>` + l.map((s, i) => `<text x="${x}" y="${y - (l.length - 1) * LH / 2 + i * LH + 5}" text-anchor="middle">${s}</text>`).join(''), c); };
  /* Pfeil über Punkte. o.zu: hemmt (Querstrich), o.beide: beide Richtungen, o.d: gestrichelt */
  function arr(k, p, o = {}) {
    const kopf = (a, b) => { const w = Math.atan2(b[1] - a[1], b[0] - a[0]), P = (r, d) => [b[0] + r * Math.cos(w + d), b[1] + r * Math.sin(w + d)].map(v => v.toFixed(1)).join(' '); return o.zu ? `<path class="q" d="M${P(7, Math.PI / 2)}L${P(7, -Math.PI / 2)}"/>` : `<path class="sp" d="M${b.join(' ')}L${P(-10, .42)}L${P(-10, -.42)}Z"/>`; };
    const n = p.length, kurz = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] - (b[0] - a[0]) / L * 6, b[1] - (b[1] - a[1]) / L * 6]; }, q = p.slice();
    if (!o.zu) q[n - 1] = kurz(p[n - 2], p[n - 1]); if (o.beide) q[0] = kurz(p[1], p[0]);
    return g(k, `<path class="li${o.d ? ' ge' : ''}" d="M${q.map(v => v.join(' ')).join('L')}"/>` + kopf(p[n - 2], p[n - 1]) + (o.beide ? kopf(p[1], p[0]) : ''), 'a' + (o.zu ? ' h' : '') + (o.c ? ' ' + o.c : ''));
  }
  const txt = (k, x, y, t, a = 'start', c = '') => g(k, [].concat(t).map((s, i) => `<text x="${x}" y="${y + i * 16}" text-anchor="${a}">${s}</text>`).join(''), 'f ' + c);
  const feld = (x, y, w, h, t) => `<rect class="feld0" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text class="ft" x="${x + 10}" y="${y + 18}">${t}</text>`;

  const BILDER = [
    { id: 'pyruvat', t: 'Pyruvat und Laktat', sub: 'Glykolyse, LDH, PDH, Citratzyklus und Cori-Zyklus', h: 470, start: 'pyruvat',
      svg: () => feld(4, 4, 352, 256, 'Zytosol') + feld(4, 268, 214, 198, 'Mitochondrium') +
        box('glukose', 112, 48, 96, 'Glukose') +
        arr('glykolyse', [[112, 64], [112, 146]]) + txt('glykolyse', 122, 106, ['Glykolyse', '+ 2 ATP, + 2 NADH']) +
        box('pyruvat', 112, 162, 104, '2 Pyruvat') +
        arr('ldh', [[166, 162], [252, 162]], { beide: true }) + txt('ldh', 209, 150, 'LDH', 'middle') + txt('ldh', 209, 184, ['NADH ⇄', 'NAD⁺'], 'middle') +
        box('laktat', 300, 162, 92, '2 Laktat', 'z') +
        arr('cori', [[300, 146], [300, 48], [162, 48]]) + txt('cori', 292, 68, ['Leber, Niere:', 'Glukoneogenese'], 'end') + txt('cori', 292, 100, '− 6 ATP', 'end') +
        arr('pdh', [[112, 178], [112, 336]]) + box('pdh', 112, 306, 172, ['PDH, braucht Thiamin'], 'f') +
        arr('anaerob', [[318, 178], [318, 216]]) + txt('anaerob', 346, 234, ['ohne O₂ oder ohne', 'Mitochondrien: Ende'], 'end') +
        box('acetyl', 112, 352, 104, 'Acetyl-CoA') + arr('citrat', [[112, 368], [112, 396]]) + box('citrat', 112, 420, 186, ['Citratzyklus und', 'Atmungskette (O₂)']) +
        arr('atp', [[206, 420], [234, 420]]) + box('atp', 294, 420, 118, ['CO₂ + H₂O', 'ca. 30–32 ATP'], 'z'),
      s: {
        glukose: ['Glukose', 'Ausgangspunkt. Die Glykolyse läuft im Zytosol und braucht keinen Sauerstoff.'],
        glykolyse: ['Glykolyse', 'Aus 1 Glukose werden 2 Pyruvat, netto 2 ATP und 2 NADH. Das gilt mit und ohne O₂.'],
        pyruvat: ['Pyruvat', 'Knotenpunkt. Mit O₂ geht es über Acetyl-CoA in den Citratzyklus, ohne O₂ wird es zu Laktat.'],
        ldh: ['LDH', 'Die Laktatdehydrogenase arbeitet in beide Richtungen. Zum Laktat hin entsteht wieder NAD⁺, ohne das die Glykolyse stehen bliebe.'],
        laktat: ['Laktat', 'Endprodukt der anaeroben Glykolyse. Es entsteht auch beim Gesunden, z. B. in Erythrozyten. Der Spiegel steigt, wenn mehr entsteht oder weniger abgebaut wird.'],
        anaerob: ['Ohne O₂', 'Ohne O₂ endet der Weg beim Laktat, mit nur 2 ATP je Glukose. Erythrozyten haben keine Mitochondrien und gehen immer diesen Weg.'],
        pdh: ['PDH', 'Die Pyruvatdehydrogenase macht aus Pyruvat Acetyl-CoA. Ohne ihren Kofaktor Thiamin (Vitamin B1) staut sich Pyruvat und wird trotz O₂ zu Laktat.'],
        acetyl: ['Acetyl-CoA', 'Eintritt in den Citratzyklus. Der Schritt vom Pyruvat hierher ist nicht umkehrbar.'],
        citrat: ['Citratzyklus', 'Nur mit O₂ läuft die Atmungskette, die das meiste ATP liefert.'],
        atp: ['ATP-Bilanz', 'Mit O₂ entstehen etwa 30 bis 32 ATP je Glukose, ohne O₂ nur 2. Ältere Bücher rechnen mit 36 bis 38 ATP.'],
        cori: ['Cori-Zyklus', 'Leber und Niere bauen Laktat über Pyruvat wieder zu Glukose auf. Das kostet 6 ATP je Glukose. Fällt dieser Weg aus, steigt das Laktat.']
      },
      q: 'NIH StatPearls: Anaerobic Glycolysis (NBK546695), Gluconeogenesis (NBK544346); zu Thiamin PMC10731935. ATP-Bilanz: rechnerisches Maximum rund 33 (PMID 28270511), 30 bis 32 und die 6 ATP im Cori-Zyklus: Fachwissen.' }
  ];
  const by = Object.fromEntries(BILDER.map(b => [b.id, b]));
  /* Zeichnung mit hervorgehobenem Schritt */
  function zeichne(id, k) { const b = by[id], an = k && k.length ? k : [b.start], s = b.svg().replace(/<g class="e ([^"]*)" data-e="([^"]*)"/g, (m, c, e) => e.split(' ').some(x => an.includes(x)) ? `<g class="e ${c} an" data-e="${e}"` : m); return `<svg viewBox="0 0 ${W} ${b.h}" role="img" aria-label="Schaubild ${b.t}">${s}</svg>`; }
  root.BILDER = BILDER; root.Bild = { by, zeichne };
  if (typeof module !== 'undefined') module.exports = { BILDER, by, zeichne };
})(typeof window !== 'undefined' ? window : globalThis);

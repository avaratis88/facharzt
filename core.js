/* Kernlogik ohne Oberfläche: Einlesen der Inhalts-txt, Wiedervorlage, Zusammenführen. Läuft auch in Node (tests/). */
(function (root) {
  'use strict';
  const DAY = 864e5;
  const pad = n => String(n).padStart(2, '0');
  const dayNum = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
  const dayKey = n => { const d = new Date(n * DAY); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); };

  /* ---------- Inhalts-txt ---------- */
  function parse(txt) {
    const L = String(txt).replace(/^\uFEFF/, '').split(/\r?\n/);
    if (!/^#FACHARZT/.test(L[0] || '')) throw new Error('Das ist keine Inhaltsdatei der Facharzt-App. Die erste Zeile muss mit #FACHARZT beginnen.');
    const D = { stand: '', quelle: '', kap: [], abs: [], q: [], st: [], pa: [], byId: {}, bi: {}, sw: {}, pr: {} };
    let q = null, a = null, last = null, st = null, pa = null, bi = false, sw = false, pr = false, m;
    for (let i = 1; i < L.length; i++) {
      const l = L[i];
      if (!l.trim()) continue;
      if ((m = l.match(/^Stand:\s*(.*)/))) { D.stand = m[1]; continue; }
      if ((m = l.match(/^Quelle:\s*(.*)/))) { D.quelle = m[1]; continue; }
      if ((m = l.match(/^=KAPITEL\s+(\S+)\s*\|\s*(.*)/))) { D.kap.push({ id: m[1], t: m[2] }); q = a = null; continue; }
      if ((m = l.match(/^=ABSCHNITT\s+(\S+)\s*\|\s*(.*)/))) { D.abs.push({ id: m[1], t: m[2], k: m[1].split('.')[0], q: [] }); q = a = null; continue; }
      if ((m = l.match(/^#STUDIE\s+(\S+)\s*\|\s*(.*)/))) { st = { id: m[1], t: m[2], n: '', zit: '', txt: '', fazit: '' }; D.st.push(st); q = a = pa = null; continue; }
      if ((m = l.match(/^#PAAR\s+(\S+)\s*\|\s*(.*?)\s*\|\s*(.*)/))) { pa = { id: m[1], a: m[2], b: m[3], merk: '', re: '', z: [] }; D.pa.push(pa); q = a = st = null; continue; }
      if (/^#WORT/.test(l)) { sw = true; bi = pr = false; q = a = st = pa = last = null; continue; }            // Erklärungen zu gemerkten Stichwörtern: „Wort | Text || Quelle“, mit Karte und Überschrift „Wort @338a: Titel | …“
      if (sw && (m = l.match(/^([^|#][^|]*)\|\s*(.*)$/))) { const k = m[1].trim().match(/^(.*?)(?:\s+@(\d+[a-e])(?::\s*(.+))?)?$/), w = k[1]; D.sw[norm(w)] = { w, t: m[2].trim(), a: k[2] || '', ti: k[3] || '' }; last = [D.sw[norm(w)], 't']; continue; }
      if (/^#PRUEF/.test(l)) { pr = true; bi = sw = false; q = a = st = pa = last = null; continue; }            // Ergebnisse zu „Sicher?“: „318c 2027-01-02T16:30 [A] Text || Quelle“
      if (pr && (m = l.match(/^(\d+[a-e])\s+(\d{4}-\d\d-\d\d(?:T\d\d:\d\d)?)\s+(.+)$/))) { D.pr[m[1]] = { t: Date.parse(m[2].length > 10 ? m[2] + 'Z' : m[2]), h: m[3].trim() }; last = [D.pr[m[1]], 'h']; continue; }
      if (/^#BILDER/.test(l)) { bi = true; sw = pr = false; q = a = st = pa = last = null; continue; }                       // feste Zuordnung: „10a pyruvat anaerob,laktat“ oder „10 pyruvat“ für die ganze Frage
      if (bi && (m = l.match(/^(\d+[a-e]?)\s+(\S+)(?:\s+(\S+))?\s*$/))) { D.bi[m[1]] = { b: m[2], k: m[3] ? m[3].split(',') : [] }; continue; }
      if (/^#/.test(l)) { bi = sw = pr = false; q = a = st = pa = null; continue; }
      if ((m = l.match(/^\?(\d+)\s+(?:\[S\. (\d+)\]\s+)?(.*)/))) {
        q = { n: +m[1], p: +m[2] || 0, t: m[3], a: [], s: D.abs.length - 1 }; a = null; st = pa = null; last = [q, 't'];
        D.q.push(q); if (D.abs.length) D.abs[D.abs.length - 1].q.push(q); continue;
      }
      if (q && (m = l.match(/^([a-e])([+-])\s+(.*)/))) { a = { id: q.n + m[1], k: m[1], r: m[2] === '+', t: m[3], c: '', h: '', v: '', q }; q.a.push(a); D.byId[a.id] = a; last = [a, 't']; continue; }
      if (a && (m = l.match(/^\s+>\s?(.*)/))) { a.c = m[1]; last = [a, 'c']; continue; }
      if (a && (m = l.match(/^\s+!\s?(.*)/))) { a.h = m[1]; last = [a, 'h']; continue; }   // redaktioneller Hinweis
      if (a && (m = l.match(/^\s+\+\s?(.*)/))) { a.v = m[1]; last = [a, 'v']; continue; }   // Vertiefung: das Warum, nicht aus dem Buch
      if (st && (m = l.match(/^(n|zit|txt|fazit):\s*(.*)/))) { st[m[1]] = m[2]; last = [st, m[1]]; continue; }
      if (pa && (m = l.match(/^>>\s*(.*)/))) { pa.merk = m[1]; continue; }
      if (pa && (m = l.match(/^@\s*(.*)/))) { pa.re = m[1]; continue; }
      if (pa && l.includes('|')) { const p = l.split('|').map(x => x.trim()); if (p.length === 3) pa.z.push(p); continue; }
      if (last && /^\s/.test(l)) last[0][last[1]] += '\n' + l.trim();
    }
    if (!D.q.length) throw new Error('In der Datei stehen keine Fragen.');
    return D;
  }

  /* ---------- Lernstand ---------- */
  const IV = [1, 2, 4, 7, 16, 35, 80, 160];         // Abstand in Tagen je Stufe
  const leer = () => ({ v: 1, s: {}, m: {}, h: {}, d: {}, x: {}, c: {}, w: {}, p: {} });

  /* g: S sicher richtig, g geraten richtig, x geraten falsch, X sicher falsch */
  function grade(S, id, ok, sure, o = {}) {
    const now = o.now || Date.now(), today = o.today != null ? o.today : dayNum(new Date(now));
    const old = S.s[id], r = old ? { ...old } : { l: 0, n: 0, f: 0 };
    if (!ok) { r.l = 0; r.f++; }
    else if (o.rep) r.l = Math.max(1, Math.min(r.l, 1));               // Wiederholung in derselben Runde zählt nicht als Fortschritt
    else if (sure) r.l = old ? (old.due <= today || old.l < 2 ? Math.min(Math.max(old.l + 1, 2), IV.length - 1) : old.l) : 3;
    else r.l = old ? Math.max(1, Math.min(old.l, 2)) : 1;
    r.n++; r.t = Math.max(now, old ? old.t + 1 : 0); r.g = ok ? (sure ? 'S' : 'g') : (sure ? 'X' : 'x');
    if (o.rep && ok && old && old.g === 'X') r.g = 'X';                // bleibt bis zum nächsten Termin als riskant markiert
    r.due = !(ok && sure && old && old.due > today && old.l >= 2 && !o.rep) ? today + IV[r.l] : old.due;
    S.s[id] = r; return r;
  }
  /* Sicher und richtig gewusst. Wiederholung in derselben Runde (Stufe 1) zählt nicht. Kommt nicht mehr von selbst dran. */
  const fertig = r => !!r && r.g === 'S' && r.l >= 2;
  /* 0 neu, 1 wacklig, 2 im Aufbau, 3 sicher gewusst */
  const mastery = r => !r ? 0 : fertig(r) ? 3 : r.l === 0 ? 1 : 2;

  function count(S, dev, today, ok, round) {
    const k = dayKey(today), d = S.d[k] || (S.d[k] = {}), e = d[dev] || (d[dev] = { n: 0, r: 0, k: 0 });
    if (round) e.k++; else { e.n++; if (ok) e.r++; }
  }
  const dayActive = (S, n) => { const d = S.d[dayKey(n)]; if (!d) return false; let c = 0, k = 0; for (const e of Object.values(d)) { c += e.n; k += e.k; } return k > 0 || c >= 10; };
  /* Ein einzelner freier Tag (Dienst) unterbricht die Serie nicht. */
  function streak(S, today) {
    let n = 0, gap = 0, d = today;
    if (!dayActive(S, d)) d--;
    for (; gap < 2; d--) { if (dayActive(S, d)) { n++; gap = 0; } else gap++; }
    return n;
  }

  /* Zwei Stände je Eintrag zusammenführen: der neuere Eintrag gewinnt, nichts geht als Ganzes verloren. */
  function merge(a, b) {
    const o = leer();
    for (const k of ['s', 'm', 'h', 'x', 'c', 'w', 'p']) {
      const A = a[k] || {}, B = b[k] || {};
      for (const i of new Set([...Object.keys(A), ...Object.keys(B)])) {
        const x = A[i], y = B[i];
        o[k][i] = !x ? y : !y ? x : (y.t > x.t || (y.t === x.t && JSON.stringify(y) > JSON.stringify(x))) ? y : x;
      }
    }
    for (const src of [a.d || {}, b.d || {}]) for (const t in src) for (const dev in src[t]) {
      const e = src[t][dev], z = (o.d[t] || (o.d[t] = {}))[dev];
      o.d[t][dev] = z ? { n: Math.max(z.n, e.n), r: Math.max(z.r, e.r), k: Math.max(z.k, e.k) } : e;
    }
    return o;
  }
  const stable = v => v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}' : JSON.stringify(v);

  /* ---------- Reihenfolge einer Runde ---------- */
  function shuffle(a, rnd = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const dueList = (D, S, today, qs = D.q) => { const o = []; for (const q of qs) for (const a of q.a) { const r = S.s[a.id]; if (r && !fertig(r) && r.due <= today) o.push(a); } return o.sort((x, y) => (S.s[y.id].g === 'X') - (S.s[x.id].g === 'X') || S.s[x.id].due - S.s[y.id].due); };
  /* Sicher Gewusstes, nur auf Wunsch: am längsten Überfälliges zuerst */
  /* Fragenauswahl „1-25, 40, 57“, auch „1 bis 25“, „40 und 57“ oder mit Leerzeichen. x = was sich nicht deuten lässt oder nicht im Buch steht, t = zusammengefasste Schreibweise */
  function nummern(D, text) {
    const da = new Set(D.q.map(q => q.n)), n = new Set(), x = [];
    for (const k of String(text).toLowerCase().replace(/\b(fragen?|nr\.?)(?=[\s\d])/g, ' ').replace(/\s*(?:\bbis\b|[-–—−])\s*/g, '-').replace(/\bund\b/g, ',').split(/[\s,;.+]+/).filter(Boolean)) {
      const m = k.match(/^(\d{1,4})(?:-(\d{1,4}))?$/); if (!m) { x.push(k); continue; }
      let a = +m[1], b = m[2] ? +m[2] : a; if (a > b) [a, b] = [b, a]; let tr = 0; for (let i = a; i <= b; i++) if (da.has(i)) { n.add(i); tr++; }
      if (!tr || !da.has(a) || !da.has(b)) x.push(k);
    }
    const l = [...n].sort((a, b) => a - b), t = []; for (let i = 0; i < l.length; i++) { const a = l[i]; while (l[i + 1] === l[i] + 1) i++; t.push(l[i] === a ? a : l[i] === a + 1 ? a + ', ' + l[i] : a + '-' + l[i]); }
    return { n: l, x, t: t.join(', ') };
  }
  /* Alle Aussagen der gewählten Fragen und davon die offenen (neu oder fällig, nicht sicher gewusst), in Buchreihenfolge */
  function auswahl(D, S, today, text) { const w = nummern(D, text), set = new Set(w.n), alle = D.q.filter(q => set.has(q.n)).flatMap(q => q.a); return { ...w, alle, neu: alle.filter(x => !S.s[x.id]), offen: alle.filter(x => { const r = S.s[x.id]; return !r || (!fertig(r) && r.due <= today); }) }; }
  const sicherList = (D, S) => D.q.flatMap(q => q.a).filter(a => fertig(S.s[a.id])).sort((x, y) => S.s[x.id].due - S.s[y.id].due);
  /* Ziel ist ein voller Durchgang: Neues zuerst, Falsches und Geratenes dazwischen; neue Fragen bleiben als Block von Aussagen zusammen, Kapitel wechseln sich ab. */
  function plan(D, S, today, o = {}) {
    const qs = o.qs || D.q, due = dueList(D, S, today, qs), max = o.max || 80, rnd = o.rnd || Math.random;
    const skip = o.qs ? 0 : (S.c.buch ? S.c.buch.v : 0);              // bis hierhin im Buch gelernt: nicht als neu anbieten
    const neu = qs.filter(q => q.n > skip).map(q => q.a.filter(a => !S.s[a.id])).filter(x => x.length);
    let blocks = neu;
    if (!o.qs) {
      const by = {}; for (const b of shuffle(neu, rnd)) (by[D.abs[b[0].q.s].k] = by[D.abs[b[0].q.s].k] || []).push(b);
      const ks = shuffle(Object.keys(by), rnd); blocks = [];
      while (blocks.length * 5 < max && ks.some(k => by[k].length)) for (const k of ks) if (by[k].length) blocks.push(by[k].shift());
    }
    const out = []; let i = 0, j = 0;
    while (out.length < max && (i < due.length || j < blocks.length)) {
      if (j < blocks.length) out.push(...blocks[j++]);
      for (let c = 0; c < 4 && i < due.length; c++) out.push(due[i++]);
    }
    return out;
  }

  /* ---------- Text ---------- */
  // Tiefgestellte Ziffern; die Textlänge bleibt gleich, damit Markierungen passen.
  const chem = t => String(t).replace(/H2CO3/g, 'H₂CO₃').replace(/HCO3/g, 'HCO₃').replace(/H2O/g, 'H₂O').replace(/N2O/g, 'N₂O').replace(/(C?O)2(?!\d)/g, '$1₂').replace(/([αβδκμ])([123])(?!\d)/g, (m, a, b) => a + '₁₂₃'[b - 1]);
  const norm = s => String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/₂/g, '2').replace(/₃/g, '3').replace(/₁/g, '1');

  /* Notiz: „[A!] Text || Quelle“. Buchstabe = Belegstufe, ! = Buchlösung vermutlich falsch, ~ = überholt, ? = Korrektur nur wahrscheinlich */
  function notiz(h) { const m = String(h || '').match(/^\[([A-Z])(!?)(~?)(\??)\]\s*([\s\S]*?)(?:\s*\|\|\s*([\s\S]*))?$/); return h ? (m ? { st: m[1], x: !!m[2], alt: !!m[3], wohl: !!m[4] || m[1] === 'C', t: m[5], q: m[6] || '' } : { st: '', x: false, alt: false, wohl: false, t: h, q: '' }) : null; }

  /* Was als richtig gewertet wird: bei korrigierter Buchlösung (! oder ~) der heutige Stand, sonst das Buch. */
  const korrigiert = a => { const n = notiz(a.h); return !!n && (n.x || n.alt); };
  const soll = a => korrigiert(a) ? !a.r : a.r;

  root.Core = { korrigiert, soll, notiz, parse, grade, mastery, fertig, nummern, auswahl, sicherList, count, dayActive, streak, merge, stable, leer, plan, dueList, shuffle, dayNum, dayKey, chem, norm, IV };
  if (typeof module !== 'undefined') module.exports = root.Core;
})(typeof window !== 'undefined' ? window : globalThis);

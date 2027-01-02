(function () {
  'use strict';
  const C = Core, $ = s => document.querySelector(s), app = $('#app'), lern = $('#lern'), blatt = $('#blatt');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = s => esc(C.chem(s));
  const heute = () => C.dayNum();

  /* Schlagwörter im Fragenstamm fett: seltene Fachbegriffe, nie die Antwortaussagen.
     Häufigkeit über alle Stämme; was oft vorkommt (Aussagen, Patient …), bleibt normal. */
  const STOPP = new Set('Aussagen,Aussage,Angaben,Antworten,Folgende,Folgendes,Folgender,Welche,Welcher,Welches,Punkte,Ursachen,Faktoren,Maßnahmen,Möglichkeiten,Patient,Patienten,Patientin,Jahre,Jahren,Stunden,Minuten,Prozent,Regel,Praxis,Bezug,Zusammenhang,Eigenschaften,Merkmale,Vorgehen,Therapie,Anästhesie,Narkose,Operation,Befund,Befunde,Werte,Zeichen,Gründe,Grundlagen,Wirkung,Wirkungen,Vorliegen,Auftreten,Verwendung,Anwendung,Einsatz,Durchführung,Beurteilung,Durch,Bei,Beim,Über,Unter,Nach,Eine,Einer,Eines,Ein,Der,Die,Das,Für,Zur,Zum,Vom,Mit,Ohne,Wann,Warum,Wenn,Trotz,Gegen,Seit,Während,Dabei,Dadurch,Diese,Dieser,Dieses,Andere,Sowohl,Beide,Alle,Jede,Jeder,Auch,Nicht,Immer,Falls,Anschließend,Bezüglich,Hinsichtlich,Welchen,Welchem,Einen,Einem,Dies,Dieses,Diesen,Kein,Keine,Folgenden,Pharmaka,Substanzen,Laborwerte,Symptome,Veränderungen,Beziehungen,Untersuchungsverfahren,Menschen,Zellen,Gesunden'.split(','));
  const KEINADJ = new Set('einer,eines,einem,einen,diese,diesen,dieser,dieses,jeder,jedem,jeden,jedes,welche,welchen,welcher,welches,folgende,folgenden,folgender,seiner,seinen,ihrer,ihren,keine,keinen,keiner,keines,solche,solchen,solcher,deren,dessen,andere,anderen,anderer,weitere,weiteren,sowie,oder,sowohl,unter,ueber,über,gegen,ohne,wegen,während,nach,beim,durch,gilt,treffen,trifft,sind,werden,wird,haben,nennen,zeigen'.split(','));
  let haeuf = null;
  const haeufig = () => haeuf || (haeuf = D.q.reduce((f, q) => { for (const w of C.chem(q.t).match(/[A-ZÄÖÜ][A-Za-zÄÖÜäöüß0-9₀-₉-]{3,}/g) || []) f[w] = (f[w] || 0) + 1; return f; }, {}));
  const WORT = /([a-zäöüß]{4,}(?:e|en|er|es|em)\s+)?([A-ZÄÖÜ][A-Za-zÄÖÜäöüß0-9₀-₉-]{3,}(?:\s+[A-ZÄÖÜ][A-Za-zÄÖÜäöüß0-9₀-₉-]{3,})?)/g;
  function ST(roh) {
    const t = C.chem(roh); if (!D) return esc(t);
    const f = haeufig(); let o = '', i = 0, n = 0, m; WORT.lastIndex = 0;
    while ((m = WORT.exec(t)) && n < 2) {
      const teile = m[2].split(/\s+/), adj = (m[1] || '').trim();
      if (adj && KEINADJ.has(adj.toLowerCase())) { WORT.lastIndex = m.index + (m[1] || '').length; continue; }
      if (teile.length > 1 && !adj && STOPP.has(teile[0])) { WORT.lastIndex = m.index + teile[0].length; continue; }   // „Eine Hypophosphatämie“: nur das erste Wort überspringen
      if (teile.some(w => STOPP.has(w) || (f[w] || 0) > 9)) continue;
      o += esc(t.slice(i, m.index)) + '<b class="schlag">' + esc(m[0].trim()) + '</b>';
      i = m.index + m[0].replace(/\s+$/, '').length; n++;
    }
    return o + esc(t.slice(i));
  }
  const I = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${{
    heute: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4M8.5 15l2.4 2.4 4.6-4.6"/>', karte: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    visuell: '<path d="M3.5 3.5v17h17"/><path d="M6.5 17c5 0 4-10.500 8-10.500h6"/>', stern: '<path d="M6.500 3.500h11v17l-5.500-4.200-5.500 4.200z"/>', pruef: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.600 1.800M9.500 2.800h5"/>',
    zu: '<path d="M6 6l12 12M18 6L6 18"/>', rad: '<path d="M4 7h9M17.500 7H20M4 17h2.500M11 17h9"/><circle cx="15" cy="7" r="2.300"/><circle cx="8.700" cy="17" r="2.300"/>', ja: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', nein: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>', pf: '<path d="M9 5.500l6.500 6.500L9 18.500"/>', frag: '<circle cx="12" cy="12" r="8.800"/><path d="M9.400 9.400a2.700 2.700 0 1 1 3.300 2.800v1.600"/><circle cx="12.100" cy="16.800" r="0.300"/>'
  }[n]}</svg>`;

  /* ---------- Speicher ---------- */
  const ls = { get(k, d) { try { const v = localStorage.getItem('fa-' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('fa-' + k, JSON.stringify(v)); } catch { toast('Speicher voll. Der Lernstand konnte nicht gesichert werden.'); } }, del(k) { localStorage.removeItem('fa-' + k); } };
  const idb = (m, fn) => new Promise((ok, no) => { const r = indexedDB.open('facharzt', 1); r.onupgradeneeded = () => r.result.createObjectStore('i'); r.onerror = () => no(r.error); r.onsuccess = () => { const db = r.result, t = db.transaction('i', m), q = fn(t.objectStore('i')); t.oncomplete = () => { db.close(); ok(q && q.result); }; t.onerror = () => { db.close(); no(t.error); }; }; });
  let D = null, S = C.merge(C.leer(), ls.get('stand', {}));
  const dev = ls.get('geraet') || (() => { const d = Math.random().toString(36).slice(2, 8); ls.set('geraet', d); return d; })();
  let tab = 'heute', vis = 'sim', timerSync = 0;
  const save = () => { ls.set('stand', S); clearTimeout(timerSync); if (ls.get('sync')) timerSync = setTimeout(syncNow, 20000); };
  let tt; const toast = s => { const t = $('#toast'); t.textContent = s; t.classList.add('an'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('an'), 3200); };

  async function setInhalt(txt, sha = null) { const d = C.parse(txt); await idb('readwrite', o => o.put(txt, 'txt')); ls.set('inhaltsha', sha); D = d; }

  let laeuft = null, syncText = '';
  function syncNow(laut) {
    const c = ls.get('sync'); if (!c) return Promise.resolve();
    if (laeuft) return laeuft;
    clearTimeout(timerSync);
    return laeuft = Sync.abgleich(Sync.GitHub(c), { get: () => S, set: z => { S = z; ls.set('stand', S); }, inhaltSha: () => ls.get('inhaltsha'), setInhalt })
      .then(r => { syncText = 'Zuletzt abgeglichen um ' + new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr'; if (laut === true) toast('Abgeglichen'); if (r.neu) toast('Neue Inhalte geladen'); if (lern.hidden && blatt.hidden) render(); })
      .catch(e => { syncText = Sync.fehler(e); if (laut === true || e.status) toast(syncText); const x = $('#syst'); if (x) x.textContent = syncText; })
      .finally(() => { laeuft = null; });
  }

  /* ---------- Gemeinsame Bausteine ---------- */
  const buchBis = () => S.c.buch ? S.c.buch.v : 0;
  const gemerkt = id => !!(S.m[id] && S.m[id].on);
  const merke = id => { S.m[id] = { on: !gemerkt(id), t: Date.now() }; save(); toast(gemerkt(id) ? 'Gemerkt' : 'Nicht mehr gemerkt'); };
  const stern = (id, was) => `<button class="rund stern" data-stern="${id}" aria-pressed="${gemerkt(id)}" aria-label="${was} merken">${I('stern')}</button>`;
  function zelle(q) { let m = 0, n = 0, X = false; for (const a of q.a) { const r = S.s[a.id]; if (r) { n++; m += C.mastery(r); if (r.g === 'X') X = true; } } const v = !n ? 0 : m / q.a.length; return { c: (!n ? (q.n <= buchBis() ? 'buch' : '') : v === 3 ? 's3' : v >= 1.4 ? 's2' : 's1') + (X ? ' X' : '') }; }
  const marken = aid => Object.entries(S.h).filter(([, h]) => h.a === aid && !h.del).map(([k, h]) => ({ k, ...h }));
  /* Kommentar mit Markierungen. Die Stelle wird über den Text gesucht, damit sie Korrekturen der Inhalte übersteht. */
  function markHtml(aid, feld, roh) {
    const t = C.chem(roh), rs = [];
    for (const h of marken(aid)) { if ((h.f || 'c') !== feld) continue; let s = t.slice(h.s, h.e) === h.q ? h.s : t.indexOf(h.q); if (s >= 0) rs.push([s, s + h.q.length, h.k]); }
    rs.sort((x, y) => x[0] - y[0]); let o = '', p = 0;
    for (const [s, e, k] of rs) { if (e <= p) continue; const s2 = Math.max(s, p); o += esc(t.slice(p, s2)) + `<mark data-mk="${esc(k)}">${esc(t.slice(s2, e))}</mark>`; p = e; }
    return o + esc(t.slice(p));
  }
  const feldText = (a, f) => f === 'v' ? (C.notiz(a.v) || {}).t : f === 'n' ? (C.notiz(a.h) || {}).t : a.c;
  function komm(a) { return `<div class="komm" data-a="${a.id}" data-f="c">${markHtml(a.id, 'c', a.c)}</div>`; }
  /* Der Buchtext trägt auf jeder Karte eine eigene Überschrift, damit er nie mit meinen Ergänzungen verwechselt wird. */
  const buchBlock = a => `<div class="buchtext"><b>Das steht im Buch</b>${komm(a)}</div>`;
  const quellen = q => (/https:/.test(q) ? 'Quelle: ' : '') + q.split(/;\s+/).map(s => { const m = s.match(/^(.*?),?\s*(https:\/\/\S+)$/); return m ? `<a target="_blank" rel="noopener" href="${esc(m[2])}">${T(m[1] || m[2])}</a>` : T(s); }).join('; ');
  const STUFE = { A: 'An Quelle geprüft', K: 'An deinem Leitlinienkompendium geprüft', B: 'Fachwissen, nicht an Quelle geprüft', C: 'Vermutung' };
  /* Jede eigene Ergänzung endet mit Quelle und Belegstufe. */
  const beleg = (n, zus = '') => `${n.q ? `<small>${quellen(n.q)}</small>` : ''}<small>${STUFE[n.st] || 'Ergänzung dieser App'}, nicht aus dem Buch${zus}</small>`;
  const korrigiert = C.korrigiert, soll = C.soll;
  /* Korrigiert die Notiz die Buchlösung, heißt der Block „Das gilt“ und steht vor dem Buchtext. Eine bloße Ergänzung bleibt eine Notiz. */
  const note = a => { const n = C.notiz(a.h); if (!n) return ''; const korr = korrigiert(a);
    return `<div class="hinw${korr ? ' korr' : ''}"><b>${!korr ? 'Notiz zum Buchtext' : 'Das gilt' + (n.alt ? ' heute' : '') + (n.wohl ? ' vermutlich' : '')}</b><span class="komm" data-a="${a.id}" data-f="n">${markHtml(a.id, 'n', n.t)}</span>${n.alt ? ' In der Prüfung kann noch die Antwort aus dem Buch erwartet werden.' : ''}${beleg(n)}</div>`; };
  const tiefer = a => { const n = C.notiz(a.v); return n ? `<div class="tief"><b>Warum</b><span class="komm" data-a="${a.id}" data-f="v">${markHtml(a.id, 'v', n.t)}</span>${beleg(n)}</div>` : ''; };
  /* Erklärung zu einem gemerkten Wort. Nennt sie eine Karte (e.a), gilt sie nur dort: „Dies“ an einer anderen Karte meint etwas anderes. */
  const erklaert = (q, aid) => { const e = D.sw[C.norm(q)]; return e && !(aid && e.a && aid !== e.a) ? e : null; };
  const wortBlock = a => wliste().map(([, x]) => [x, erklaert(x.q, x.a)]).filter(([x, e]) => e && (x.a || e.a) === a.id).map(([, e]) => { const n = C.notiz(e.t); return `<div class="tief"><b>${esc(e.ti || kurz(e.w))}</b>${T(n.t)}${beleg(n, '. Dein Stichwort.')}</div>`; }).join('');
  /* „Sicher?“: Jeff merkt eine Aussage zum Nachprüfen vor (S.p), das Ergebnis kommt mit der Inhaltsdatei (D.pr). z = vorgemerkt am, g = Ergebnis gesehen. */
  const zweifel = id => { const p = S.p[id]; return p && !p.del ? p : null; };
  const ergebnisDa = id => { const p = zweifel(id), e = D.pr[id]; return !!e && (!p || e.t >= p.z); };
  const offenP = id => !!zweifel(id) && !ergebnisDa(id);
  const pliste = () => Object.keys(S.p).filter(id => zweifel(id) && D.byId[id]).sort((a, b) => S.p[b].z - S.p[a].z);
  const neuP = () => pliste().filter(id => ergebnisDa(id) && !S.p[id].g).length;
  const gesehen = ids => { let n = 0; for (const id of ids) if (zweifel(id) && ergebnisDa(id) && !S.p[id].g) { S.p[id] = { ...S.p[id], g: 1, t: Date.now() }; n++; } if (n) save(); };
  const tag = t => new Date(t).toLocaleDateString('de-DE');
  const sicherKn = a => `<button class="kn text" data-zweifel="${a.id}" aria-pressed="${offenP(a.id)}">Sicher?</button>`;
  const pruefBlock = a => { const e = D.pr[a.id]; if (!e) return ''; const n = C.notiz(e.h); return `<div class="tief pruefe"><b>Nachgeprüft</b>${T(n.t)}${beleg(n, `. Nachgeprüft am ${tag(e.t)}.`)}</div>`; };
  /* Feste Reihenfolge: Nachgeprüftes zuerst. Korrigiert die Notiz das Buch, steht sie mit dem Warum vor dem Buchtext, sonst danach. */
  const erklBlock = a => pruefBlock(a) + (korrigiert(a) ? note(a) + tiefer(a) + buchBlock(a) + siehe(a) : buchBlock(a) + siehe(a) + note(a) + tiefer(a));
  const rx = {}; const hat = (re, s) => re && (rx[re] || (rx[re] = new RegExp(re, 'i'))).test(s);
  // Zuordnung: erst die Frage, dann die Aussage; der Kommentar nur über die engeren Stichwörter rk. rn schließt aus.
  const passend = a => { const f = a.q.t, s = f + ' ' + a.t, sim = SIMS.filter(x => !hat(x.rn, s)); return { sim: sim.find(x => hat(x.re, f)) || sim.find(x => hat(x.re, s)) || sim.find(x => hat(x.rk, a.c)), pa: D.pa.find(x => hat(x.re, f)) || D.pa.find(x => hat(x.re, s)) }; };
  const helfer = (a, mitBild) => { const p = passend(a), z = mitBild && bildVon(a); return (z ? `<button class="kn" data-schau="${z.b}" data-k="${esc(z.k.join(' '))}">${I('visuell')} Schaubild: ${T(Bild.by[z.b].t)}</button>` : '') + (p.sim && (mitBild || !bildVon(a) || (Bild.by[bildVon(a).b].sim || [])[0] !== p.sim.id) ? `<button class="kn" data-sim="${p.sim.id}">${I('visuell')} ${T(p.sim.t)}</button>` : '') + (p.pa ? `<button class="kn" data-paar="${p.pa.id}">${T(p.pa.a)} oder ${T(p.pa.b)}?</button>` : ''); };
  const absVon = q => D.abs[q.s];
  // „Siehe Antwort a“ steht im Buch neben a, hier nicht: Text dazuholen
  const siehe = a => { const m = (a.c || '').match(/^Siehe Antwort ([a-e])\b/), b = m && a.q.a.find(x => x.k === m[1]); return b ? `<div class="siehe"><small>Antwort ${b.k}: ${T(b.t)}</small>${komm(b)}</div>` : ''; };
  const andere = a => `<details class="klapp andere"><summary>Die anderen ${a.q.a.length - 1} Antworten mit Erklärung</summary>${a.q.a.filter(x => x !== a).map(x => `<div class="aus"><div class="t"><b>${x.k}</b><p lang="de">${T(x.t)}</p>${stern(x.id, 'Aussage')}</div><div class="erkl">${wf(x)}${erklBlock(x)}${wortBlock(x)}<div class="werk">${sicherKn(x)}</div></div></div>`).join('')}</details>`;
  // Schaubild zur Aussage, fest zugeordnet in der Inhaltsdatei
  const bildVon = a => { const z = D.bi[a.id] || D.bi[a.q.n]; return z && Bild.by[z.b] ? z : null; };
  const bildInnen = (id, k) => { const b = Bild.by[id], x = b.s[k[0]] || b.s[b.start]; return `<p class="btext" role="status"><b>${T(x[0])}.</b> ${T(x[1])}</p>`; };
  const bild = (id, k = []) => { const b = Bild.by[id], n = k.filter(x => b.s[x]), an = n.length ? n : [b.start]; const z = Bild.zeichne(id, an), l = (/class="e m/.test(z) ? ' Rot gefüllt: Medikament.' : '') + (/class="e k/.test(z) ? ' Rot gestrichelt: Krankheit oder Störung.' : ''); return `<figure class="bild" data-bild="${id}" data-an="${esc(an.join(' '))}">${z}${bildInnen(id, an)}${b.sim ? `<button class="kn blau breit" data-sim="${b.sim[0]}">${I('visuell')} ${T(b.sim[1])}</button>` : ''}<small>Schaubild: ${T(b.t)}. Kästen und Pfeile antippen.${l} Eigene Zeichnung (KI), geprüft an: ${T(b.q)}</small></figure>`; };
  const w01 = r => r ? 'richtig' : 'falsch';
  const beides = a => { const n = C.notiz(a.h); return `Laut Buch: ${w01(a.r)}. ${n.alt ? 'Nach heutigem Stand' : 'Nach Prüfung'}${n.wohl ? ' vermutlich' : ''}: ${w01(!a.r)}.`; };
  const wf = a => korrigiert(a) ? `<span class="wf">${beides(a)}</span>` : `<span class="wf ${a.r ? 'r' : 'f'}">${a.r ? 'Richtig.' : 'Falsch.'}</span>`;

  /* ---------- Bereiche ---------- */
  const NAV = [['heute', 'Heute'], ['karte', 'Kapitel'], ['visuell', 'Visuell'], ['stern', 'Gemerkt'], ['pruef', 'Prüfung']];
  function render() {
    $('#nav').hidden = !D;
    if (!D) return start();
    $('#nav').innerHTML = NAV.map(([k, t]) => `<button data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}>${I(k)}${t}</button>`).join('');
    ({ heute: vHeute, karte: vKarte, visuell: vVisuell, stern: vStern, pruef: vPruef })[tab]();
  }
  function start() {
    app.innerHTML = `<h1>Inhalte laden</h1><p style="margin-top:14px">Die App ist noch leer. Wähle einmal die Datei <b>facharzt-inhalte.txt</b>. Sie bleibt auf diesem Gerät.</p>
      <button class="etikett" data-datei>Datei auswählen</button><h2>Oder aus deinem privaten Daten-Repo</h2><p>Damit sind Inhalte und Lernstand auf allen Geräten gleich.</p>${syncForm()}`;
  }
  const syncForm = () => { const c = ls.get('sync') || {}, o = location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : ''; return `<label class="f">Daten-Repo<input class="feld" id="srepo" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="name/repo" value="${esc(c.repo || (o ? o + '/facharzt-daten' : ''))}"></label><label class="f">Zugangsschlüssel<input class="feld" id="stok" type="password" autocomplete="off" placeholder="github_pat_…" value=""></label><p class="leise" style="margin-top:8px">Der Schlüssel bleibt auf diesem Gerät und geht nur an GitHub. <a target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new?name=Facharzt-App&expires_in=366&contents=write">Schlüssel bei GitHub erstellen</a></p><button class="kn blau breit" data-syncan>Verbinden</button><p class="leise" id="syst" role="status">${esc(syncText)}</p>`; };

  function vHeute() {
    const h = heute(), due = C.dueList(D, S, h), X = D.q.flatMap(q => q.a).filter(a => S.s[a.id] && S.s[a.id].g === 'X'), se = C.streak(S, h), bb = buchBis();
    const neu = D.q.reduce((n, q) => n + (q.n > bb ? q.a.filter(a => !S.s[a.id]).length : 0), 0), mo = h - (new Date().getDay() + 6) % 7;
    const heuteN = Object.values(S.d[C.dayKey(h)] || {}).reduce((n, e) => n + e.n, 0), sicher = C.sicherList(D, S).length, alle = D.q.length * 5;
    const nq = D.q.find(q => q.n > bb && q.a.some(a => !S.s[a.id]));
    app.innerHTML = `<div class="kopf"><h1>${se > 1 ? se + ' Lerntage in Folge' : se === 1 ? 'Erster Lerntag' : 'Heute anfangen'}</h1><button class="rund" data-ein aria-label="Einstellungen">${I('rad')}</button></div>
      <div class="woche" aria-label="Lerntage dieser Woche">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((t, i) => `<div class="${C.dayActive(S, mo + i) ? 'an ' : ''}${mo + i === h ? 'heute' : ''}"><i>${C.dayActive(S, mo + i) ? '✓' : ''}</i>${t}</div>`).join('')}</div>
      <button class="etikett" data-runde>5-Minuten-Runde<small>${neu ? 'Neue Aussagen, Kapitel gemischt' + (due.length ? ', dazu ' + due.length + ' zur Wiederholung' : '') : due.length ? due.length + (due.length === 1 ? ' Aussage' : ' Aussagen') + ' zur Wiederholung' : 'Heute ist nichts fällig'}</small></button>
      <div style="margin-top:22px">
      ${nq ? `<button class="zeile" data-weiter><span><b>${bb ? 'Weiter im Buch' : 'Der Reihe nach lernen'}</b><small>ab Frage ${nq.n}, Seite ${nq.p}, ${T(absVon(nq).t)}</small></span>${I('pf', 'pfeil')}</button>` : ''}
      <button class="zeile" data-fwahl><span><b>Fragen auswählen</b><small>${wahlLetzt() ? 'Zuletzt ' + esc(kurz(wahlLetzt())) : 'Bereiche und einzelne, z. B. 1-25, 40, 57'}</small></span>${I('pf', 'pfeil')}</button>
      ${X.length ? `<button class="zeile" data-risk><span><b>Sicher, aber falsch</b><small>Hier täuscht dich dein Gefühl</small></span><span class="zahl" style="flex:none">${X.length}</span>${I('pf', 'pfeil')}</button>` : ''}
      ${sicher ? `<button class="zeile" data-sicher><span><b>Sicher Gewusstes wiederholen</b><small>Nur wenn du willst, kommt sonst nicht mehr dran</small></span><span class="zahl" style="flex:none">${sicher}</span>${I('pf', 'pfeil')}</button>` : ''}
      ${sicher >= alle ? `<button class="zeile" data-bilanz><span><b>Auswertung</b><small>Jetzt lohnt sie sich: Stärken und Schwächen nach Thema</small></span>${I('pf', 'pfeil')}</button>` : ''}
      <button class="zeile" data-buch><span><b>Buchseite eintragen</b><small>${bb ? 'Im Buch gelernt bis Frage ' + bb + ' (Seite ' + D.q.find(q => q.n === bb).p + ')' : 'Schon im Buch gelernt? Ab deiner Seite weitermachen'}</small></span>${I('pf', 'pfeil')}</button></div>
      <h2>${sicher >= alle ? 'Durchgang geschafft' : 'Erster Durchgang'}</h2><p style="margin:0 0 8px">${sicher} von ${alle} Aussagen sicher gewusst</p><div class="lauf" style="margin-bottom:16px"><i style="width:${100 * sicher / alle}%"></i></div>
      <button class="mini" data-tab="karte" aria-label="Kapitel öffnen">${D.q.map(q => `<i class="${zelle(q).c}"></i>`).join('')}</button>
      <p class="leise" style="margin-top:10px">${heuteN ? 'Heute beantwortet: ' + heuteN + '. ' : ''}Ein einzelner freier Tag unterbricht die Serie nicht.</p>`;
  }

  let such = '';
  function vKarte() {
    app.innerHTML = `<div class="kopf"><h1>Kapitel</h1></div><input class="feld" id="such" type="search" placeholder="Fragen durchsuchen" aria-label="Fragen durchsuchen" value="${esc(such)}"><div id="erg"></div>`;
    ergebnis();
  }
  function ergebnis() {
    const e = $('#erg'), w = C.norm(such).split(/\s+/).filter(x => x.length > 1);
    if (w.length) {
      const o = []; for (const q of D.q) { const all = C.norm(q.t + ' ' + q.a.map(a => a.t + ' ' + a.c).join(' ')); if (w.every(x => all.includes(x))) o.push(q); }
      e.innerHTML = `<p class="leise" style="margin:14px 0">${o.length} ${o.length === 1 ? 'Frage' : 'Fragen'}</p>` + o.slice(0, 60).map(frZeile).join('') + (o.length > 60 ? '<p class="leise">Weitere Treffer ausgeblendet. Suche eingrenzen.</p>' : ''); return;
    }
    const L = (c, t) => `<span><i class="z ${c}"></i>${t}</span>`;
    e.innerHTML = `<div class="legende">${L('', 'neu')}${buchBis() ? L('buch', 'im Buch gelernt') : ''}${L('s1', 'wacklig')}${L('s2', 'im Aufbau')}${L('s3', 'alle sicher gewusst')}${L('X', 'sicher, aber falsch')}</div>` + D.kap.map(k => {
      const ab = D.abs.filter(a => a.k === k.id), qs = ab.flatMap(a => a.q);
      return `<div class="kap"><h2>${k.id}  ${T(k.t)}${ab.length > 1 ? `<small class="leise" style="display:block;font-weight:400">${kst(qs)}</small>` : ''}</h2><button class="kn" data-kap="${k.id}">Lernen</button></div>` + ab.map(a => `<section class="absatz">${ab.length > 1 ? `<header><div><h3>${T(a.t)}</h3><span class="leise">${stat(a.q)}</span></div><button class="kn text" data-abs="${a.id}">Lernen</button></header>` : `<p class="leise">${stat(qs)}</p>`}<div class="netz">${a.q.map(q => `<button class="z ${zelle(q).c}" data-q="${q.n}" aria-label="Frage ${q.n}">${q.n}</button>`).join('')}</div></section>`).join('');
    }).join('') + (D.st.length ? `<div class="kap"><h2>9  Klinische Studien</h2></div>${D.st.map(s => `<button class="zeile" data-studie="${s.id}"><span><b>${T(s.t)}</b><small>${esc(s.zit.split(/\(\d{4}\)/)[0].split(',')[0])}, ${(s.zit.match(/\((\d{4})\)/) || [])[1] || ''}</small></span>${I('pf', 'pfeil')}</button>`).join('')}` : '');
  }
  const kst = qs => `${qs.reduce((s, q) => s + q.a.filter(a => C.fertig(S.s[a.id])).length, 0)} von ${qs.length * 5} Aussagen sicher`;
  const stat = qs => { const n = qs.length * 5, b = qs.reduce((s, q) => s + q.a.filter(a => S.s[a.id]).length, 0), k = qs.reduce((s, q) => s + q.a.filter(a => C.mastery(S.s[a.id]) === 3).length, 0); return `${qs.length} Fragen, ${b ? `${k} von ${n} Aussagen sicher` : buchBis() >= qs[qs.length - 1].n ? 'im Buch gelernt' : 'noch neu'}`; };
  const auZeile = a => `<button class="zeile" data-q="${a.q.n}"><span><b>${T(a.t)}</b><small>${T(a.q.t)}, Seite ${a.q.p}</small></span>${I('pf', 'pfeil')}</button>`;
  const frZeile = q => `<button class="zeile" data-q="${q.n}"><span><b>${T(q.t)}</b><small>Frage ${q.n}, Seite ${q.p}, ${T(absVon(q).t)}</small></span>${I('pf', 'pfeil')}</button>`;

  function vVisuell() {
    app.innerHTML = `<div class="kopf"><h1>Visuell</h1></div><div class="seg"><button data-vis="sim" aria-pressed="${vis === 'sim'}">Simulatoren</button><button data-vis="bild" aria-pressed="${vis === 'bild'}">Schaubilder</button><button data-vis="paar" aria-pressed="${vis === 'paar'}">Paare</button></div>` +
      (vis === 'bild' ? BILDER.map(b => `<button class="zeile" data-schau="${b.id}"><span><b>${T(b.t)}</b><small>${T(b.sub)}</small></span>${I('pf', 'pfeil')}</button>`).join('') + '<p class="quelle">Eigene Zeichnungen (KI), nicht aus dem Buch. Die Quellen stehen unter jedem Bild.</p>' : vis === 'sim' ? SIMS.map(s => `<button class="zeile" data-sim="${s.id}"><span><b>${T(s.t)}</b><small>${T(s.sub)}</small></span><span class="leise" style="flex:none">${s.ta.filter((_, i) => S.c['a-' + s.id + i]).length}/${s.ta.length}</span>${I('pf', 'pfeil')}</button>`).join('') + '<p class="quelle">Eigene Modelle dieser App, nicht aus dem Buch. Die Zahl rechts zeigt gelöste Aufgaben.</p>'
        : (D.pa.length ? `<button class="etikett" data-pquiz style="margin-bottom:18px">Zuordnen üben<small>10 Merkmale aus allen Paaren</small></button>` + D.pa.map(p => `<button class="zeile" data-paar="${p.id}"><span><b>${T(p.a)}</b><small>oder ${T(p.b)}</small></span>${I('pf', 'pfeil')}</button>`).join('') + '<p class="quelle">Mit KI aus Lehrbuchwissen erstellt, nicht aus dem Buch und nicht fachlich gegengelesen.</p>' : '<p>In deiner Inhaltsdatei sind keine Paare.</p>'));
  }

  let sf = 'alle';
  function vStern() {
    const hs = Object.entries(S.h).filter(([, h]) => !h.del && D.byId[h.a]).sort((a, b) => b[1].t - a[1].t), as = Object.keys(S.m).filter(k => gemerkt(k) && D.byId[k]).map(k => D.byId[k]), qs = Object.keys(S.m).filter(k => gemerkt(k) && /^\d+$/.test(k)).map(k => D.q.find(q => q.n === +k)).filter(Boolean);
    const ws = wliste(), ps = pliste(), rest = hs.length + as.length + qs.length, neu = neuP();
    const n = rest + ws.length + ps.length, z = k => sf === 'alle' || sf === k;
    app.innerHTML = `<div class="kopf"><h1>Gemerkt</h1></div>` + (n ? `<div class="seg sechs">${[['alle', 'Alle'], ['h', 'Stellen'], ['a', 'Aussagen'], ['q', 'Fragen'], ['w', 'Unklar'], ['p', 'Prüfen']].map(([k, t]) => `<button data-sf="${k}" aria-pressed="${sf === k}">${t}</button>`).join('')}</div>
      ${rest ? '<button class="kn blau breit" data-sternlern style="margin-bottom:18px">Gemerktes lernen</button>' : ''}${neuErkl() ? `<button class="etikett" data-sf="w" style="margin-bottom:18px">${neuErkl()} neue ${neuErkl() === 1 ? 'Erklärung' : 'Erklärungen'}<small>zu deinen offenen Wörtern</small></button>` : ''}${neu ? `<button class="etikett" data-sf="p" style="margin-bottom:18px">${neu} ${neu === 1 ? 'Aussage' : 'Aussagen'} nachgeprüft<small>die du mit „Sicher?“ vorgemerkt hast</small></button>` : ''}` +
      (z('p') && ps.length ? `<h2 class="offen">Zum Nachprüfen</h2><p class="leise" style="margin-top:0">${(o => o ? `${o} ${o === 1 ? 'Aussage wartet' : 'Aussagen warten'}. Sag Claude im Chat Bescheid, dann wird recherchiert. Die Antwort steht danach hier und an der Karte.` : 'Alles nachgeprüft.')(ps.filter(offenP).length)}</p>` + ps.map(id => { const a = D.byId[id], da = ergebnisDa(id); return `<div class="zeile offen" style="cursor:default"><span><b>${T(a.t)}</b><small>${T(a.q.t)}</small><small>Frage ${a.q.n}${a.k}, vorgemerkt am ${tag(S.p[id].z)}, ${da ? (S.p[id].g ? 'nachgeprüft' : '<b>neu nachgeprüft</b>') : 'noch offen'}</small></span><button class="kn text" data-zkarte="${id}">Karte</button><button class="kn text" data-zlos="${id}">Weg</button></div>${da ? pruefBlock(a) : ''}`; }).join('') : '') +
      (z('w') && ws.length ? `<h2 class="offen">Nicht verstanden</h2><p class="leise" style="margin-top:0">Wörter und Stellen, die dir unklar waren. Sag Claude im Chat Bescheid, dann kommt eine Erklärung dazu; sie steht danach hier und an der Karte.</p>` + ws.map(([k, x]) => { const e = erklaert(x.q, x.a), zu = x.a || (e && e.a); return `<div class="zeile offen" style="cursor:default"><span><b>${I('frag')} ${esc(kurz(x.q))}</b><small>${e ? (x.g ? 'Erklärt' : '<b>Neu erklärt</b>') : 'Noch ohne Erklärung'} · gemerkt am ${tag(+k)}${zu && D.byId[zu] ? ', Frage ' + D.byId[zu].q.n : ''}${e && e.ti ? '<br>' + esc(e.ti) : ''}</small></span><button class="kn text" data-hinw="${esc(x.q)}"${x.a ? ` data-hinwa="${esc(x.a)}"` : ''}>${e ? 'Lesen' : 'Treffer'}</button><button class="kn text" data-wlos="${k}">Weg</button></div>`; }).join('') : '') +
      (z('alle') && rest && ws.length + ps.length ? '<h2>Nur gemerkt</h2>' : '') +
      (z('h') ? hs.map(([, h]) => { const a = D.byId[h.a]; return `<button class="zeile" data-q="${a.q.n}"><span><span class="komm"><mark>${esc(h.q)}</mark></span><small>${T(a.q.t)}, Seite ${a.q.p}</small></span>${I('pf', 'pfeil')}</button>`; }).join('') : '') +
      (z('a') ? as.map(auZeile).join('') : '') + (z('q') ? qs.map(frZeile).join('') : '')
      : `<p>Hier sammelt sich, was du dir merkst.</p><ul><li>Lesezeichen antippen: ganze Frage oder einzelne Aussage merken.</li><li>Text im Kommentar auswählen, dann „Textstelle markieren“.</li><li>Eine Markierung antippen, um sie zu entfernen.</li><li>Text auswählen, dann „Hinweise“: zeigt, was schon dazu da ist, und legt das Wort unter „Nicht verstanden“ ab.</li><li>„Sicher?“ an einer Aussage: merkt sie zum Nachprüfen vor.</li></ul>`);
    if (sf === 'p') gesehen(ps);
  }

  /* ---------- Lernrunde ---------- */
  let R = null, uhr = 0;
  function runde(titel, liste, o = {}) {
    if (!liste.length) return toast('Hier ist gerade nichts zu lernen.');
    R = { titel, q: liste.slice(), i: 0, log: [], hist: [], blick: null, gez: false, min: o.min || 0, rest: (o.min || 0) * 60, wdh: {}, z: 'frage', t0: Date.now() };
    lern.hidden = false; document.body.style.overflow = 'hidden'; karte();
    clearInterval(uhr); if (R.min) uhr = setInterval(() => { if (document.hidden || !R || R.z === 'ende' || R.blick != null) return; R.rest = Math.max(0, R.rest - 1); const z = $('#zeit'), l = $('#lauf'); if (z) z.textContent = mmss(R.rest); if (l) l.style.width = 100 * (1 - R.rest / (R.min * 60)) + '%'; }, 1000);
  }
  const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const rahmen = (mitte, unten, kopf) => { lern.innerHTML = `<div class="innen"><div class="oben">${kopf}</div><div class="karte">${mitte}</div><div class="unten">${unten}</div></div>`; lern.scrollTop = 0; };
  // Rückblick: nur ansehen, die Wertung bleibt. davor = Zahl der Karten vor der aktuellen
  const davor = () => R.hist.length - (R.z === 'antwort' ? 1 : 0);
  const rueck = () => davor() > 0 ? `<button class="rund" data-blick="-1" aria-label="Vorige Karte ansehen"><span class="umk">${I('pf')}</span></button>` : '';
  function blick(schritt) {
    const n = davor(), i = (R.blick == null ? n : R.blick) + schritt; if (i < 0) return;
    if (i >= n) { R.blick = null; return R.z === 'ende' ? ende() : R.z === 'antwort' ? zeigAntwort(R.hist[n]) : karte(); }
    R.blick = i; const x = R.hist[i];
    rahmen(antwortText(x, `Deine Antwort: ${x.v[0] === '1' ? 'richtig' : 'falsch'}, ${x.sure ? 'sicher' : 'geraten'}.`) + `<div class="werk">${helfer(x.a)}</div><div class="werk">${stern(x.a.id, 'Aussage')}<button class="kn text" data-q="${x.a.q.n}">Ganze Frage</button>${sicherKn(x.a)}</div>${andere(x.a)}`,
      `<div class="reihe" style="margin:0"><button class="kn" data-blick="-1" ${i ? '' : 'disabled'}>Zurück</button><button class="kn blau" data-blick="1">${i === n - 1 ? 'Weiterlernen' : 'Weiter'}</button></div>`,
      `<div class="kopf"><button class="rund" data-ende aria-label="Runde beenden">${I('zu')}</button><span>Rückblick, Karte ${i + 1} von ${n}</span><span style="flex:none;width:44px"></span></div>`);
  }
  const rkopf = () => `<div class="kopf"><button class="rund" data-ende aria-label="Runde beenden">${I('zu')}</button>${rueck()}<span>${T(R.titel)}</span><span class="zeit" id="zeit" style="flex:none">${R.min ? mmss(R.rest) : (R.i + 1) + '/' + R.q.length}</span></div><div class="lauf"><i id="lauf" style="width:${R.min ? 100 * (1 - R.rest / (R.min * 60)) : 100 * R.i / R.q.length}%"></i></div>`;
  function karte() {
    const a = R.q[R.i], w = R.wdh[a.id];
    R.z = 'frage';
    rahmen(`<p class="stamm">${ST(a.q.t)}</p><p class="aussage" lang="de">${T(a.t)}</p>${w ? '<p class="leise" style="margin-top:14px">Zweiter Anlauf</p>' : ''}`,
      `<div class="pad"><button data-ant="1s">Richtig<small>sicher</small></button><button data-ant="0s">Falsch<small>sicher</small></button><button class="ger" data-ant="1g">Richtig<small>geraten</small></button><button class="ger" data-ant="0g">Falsch<small>geraten</small></button></div>`, rkopf());
  }
  function antwort(v) {
    const a = R.q[R.i], ok = (v[0] === '1') === soll(a), sure = v[1] === 's', h = heute();
    R.vor = { s: S.s[a.id], d: JSON.stringify(S.d), q: R.q.slice(), w: { ...R.wdh } };
    const rep = !!R.wdh[a.id], r = C.grade(S, a.id, ok, sure, { rep }); C.count(S, dev, h, ok);
    const x = { a, ok, sure, rep, v }; R.log.push(x); R.hist.push(x);
    const nochmal = !ok && (R.wdh[a.id] || 0) < 2 && !(R.min && R.rest <= 0);      // nur so lange die Runde noch läuft
    if (!ok && (R.wdh[a.id] || 0) < 2) { R.wdh[a.id] = (R.wdh[a.id] || 0) + 1; R.q.splice(Math.min(R.q.length, R.i + (sure ? 4 : 7)), 0, a); }
    save(); R.z = 'antwort';
    const tage = r.due - h, wann = C.fertig(r) ? 'Sicher gewusst, kommt nicht mehr von selbst.' : !ok ? (nochmal ? 'Kommt gleich noch einmal und morgen wieder.' : 'Kommt morgen wieder.') : tage === 1 ? 'Kommt morgen wieder.' : `Kommt in ${tage} Tagen wieder.`;
    x.wann = wann; zeigAntwort(x);
  }
  function urteil({ a, ok, sure }, klein) {
    const korr = korrigiert(a), text = `${ok ? (sure ? 'Stimmt.' : 'Richtig geraten.') : (sure ? 'Sicher, aber falsch.' : 'Daneben.')} ${korr ? (ok ? '' : 'Deine Antwort passt nur zum Buch.') + '<br>' + beides(a) : `Die Aussage ist ${w01(a.r)}.`}`;
    return `<div class="urteil ${ok ? 'gut' : 'weg'}" role="status">${I(ok ? 'ja' : 'nein')}<div>${text}<small>${klein}</small></div></div>`;
  }
  const antwortText = (x, klein) => { const a = x.a, z = bildVon(a); return `<p class="stamm">${ST(a.q.t)}</p><p class="aussage" lang="de" style="font-size:21px">${T(a.t)}</p>${urteil(x, klein)}${erklBlock(a)}${wortBlock(a)}${z ? bild(z.b, z.k) : ''}`; };
  function zeigAntwort(x) {
    const a = x.a;
    rahmen(`${antwortText(x, x.wann)}
      <div class="werk">${helfer(a)}</div><div class="werk">${stern(a.id, 'Aussage')}<button class="kn text" data-q="${a.q.n}">Ganze Frage</button><button class="kn text" data-hinwq="${a.q.n}">Hinweise</button>${sicherKn(a)}<button class="kn text" data-zurueck>Vertippt</button></div>${andere(a)}`,
      `<button class="kn blau breit" data-next style="min-height:56px;font-size:20px">Weiter</button>`, rkopf());
    $('[data-next]').focus({ preventScroll: true });
  }
  function next() { R.i++; if (R.i >= R.q.length || (R.min && R.rest <= 0)) return ende(); karte(); }
  function ende() {
    if (!R || !R.log.length) return schliessen();
    R.z = 'ende'; R.blick = null; const e = R.log.filter(x => !x.rep), ok = e.filter(x => x.ok).length, w = [...new Map(e.filter(x => !x.ok).map(x => [x.a.id, x])).values()], h = heute();
    if (!R.gez) { R.gez = true; if (R.min && R.rest <= 0 || R.i >= R.q.length) C.count(S, dev, h, true, true); save(); syncNow(); }
    const mor = D.q.reduce((n, q) => n + q.a.filter(a => S.s[a.id] && !C.fertig(S.s[a.id]) && S.s[a.id].due <= h + 1).length, 0), se = C.streak(S, h);
    rahmen(`<p class="gross">${ok} von ${e.length}</p><p>beim ersten Anlauf richtig</p><div class="spur" aria-hidden="true">${e.map(x => `<i class="${x.ok ? '' : 'f'}">${x.ok ? '✓' : '✕'}</i>`).join('')}</div>
      <p>${se > 0 ? (se === 1 ? 'Der erste Lerntag steht.' : `${se} Lerntage in Folge.`) + ' ' : ''}${mor ? `Bis morgen sind ${mor} ${mor === 1 ? 'Aussage' : 'Aussagen'} zur Wiederholung dran.` : 'Morgen ist nichts fällig.'}</p>
      ${w.length ? '<h2>Noch offen</h2>' + w.map(x => `<button class="zeile" data-q="${x.a.q.n}"><span><b>${T(x.a.t)}</b><small>${x.sure ? 'Sicher, aber falsch. ' : ''}${T(x.a.q.t)}</small></span>${I('pf', 'pfeil')}</button>`).join('') : ''}`,
      `<div class="reihe" style="margin:0">${R.i < R.q.length ? '<button class="kn" data-mehr>Ohne Uhr weiter</button>' : ''}<button class="kn blau" data-fertig>Fertig</button></div>`, `<div class="kopf"><span style="text-align:left;font-weight:700;color:var(--tinte)">${T(R.titel)}</span>${rueck()}</div>`);
  }
  function schliessen() { clearInterval(uhr); R = null; lern.hidden = true; lern.innerHTML = ''; document.body.style.overflow = ''; render(); }

  const lernSet = (t, qs) => { const l = C.plan(D, S, heute(), { qs, max: 100 }); if (l.length) return runde(t, l); const w = qs.flatMap(q => q.a).filter(a => !C.fertig(S.s[a.id])); if (w.length) return runde(t, C.shuffle(w)); runde(t + ', Wiederholung', C.shuffle(qs.flatMap(q => q.a)).slice(0, 40)); };

  /* ---------- Blätter ---------- */
  let ruf = null;
  const auf = (h, r) => { blatt.innerHTML = `<div class="innen"><div class="oben"><div class="kopf"><span></span><button class="rund" data-blattzu aria-label="Schließen">${I('zu')}</button></div></div><div class="karte" style="padding-top:0">${h}</div></div>`; blatt.hidden = false; blatt.scrollTop = 0; ruf = r || null; document.body.style.overflow = 'hidden'; $('[data-blattzu]').focus({ preventScroll: true }); };
  const zu = () => { blatt.hidden = true; blatt.innerHTML = ''; mk.hidden = true; ruf = null; if (lern.hidden) { document.body.style.overflow = ''; const y = scrollY; render(); scrollTo(0, y); } };
  function frage(n, zeig) {
    const q = D.q.find(q => q.n === n), i = D.q.indexOf(q);
    auf(`<p class="leise" style="margin:0 0 4px">Frage ${q.n}, Seite ${q.p}, ${T(absVon(q).t)}</p><div style="display:flex;gap:10px"><h1 style="flex:1;font-size:25px" lang="de">${ST(q.t)}</h1>${stern(q.n, 'Frage')}</div><div class="reihe" style="margin:16px 0"><button class="kn blau" data-qlern="${q.n}">Diese Frage lernen</button><button class="kn" data-alleauf>Alle Erklärungen zeigen</button><button class="kn" data-hinwq="${q.n}">Hinweise</button></div>
      ${q.a.map(a => `<div class="aus"><div class="t"><b>${a.k}</b><p lang="de">${T(a.t)}</p>${stern(a.id, 'Aussage')}</div><details class="klapp" style="border:0;margin-left:26px" ${marken(a.id).length || a.id === zeig ? 'open' : ''}><summary>Antwort</summary>${wf(a)}${erklBlock(a)}${wortBlock(a)}<div class="werk">${helfer(a, true)}${sicherKn(a)}</div></details></div>`).join('')}
      <div class="reihe">${i > 0 ? `<button class="kn" data-q="${D.q[i - 1].n}">Frage ${D.q[i - 1].n}</button>` : ''}${i < D.q.length - 1 ? `<button class="kn" data-q="${D.q[i + 1].n}">Frage ${D.q[i + 1].n}</button>` : ''}</div>`);
    const ziel = zeig && blatt.querySelector(`[data-zweifel="${zeig}"]`); if (ziel) ziel.closest('.aus').scrollIntoView();
  }
  function studie(id) { const s = D.st.find(s => s.id === id); auf(`<h1 style="font-size:25px" lang="de">${T(s.t)}</h1>${s.n ? `<p class="leise" style="margin-top:8px">${esc(s.n)}</p>` : ''}<p class="merk" style="margin-top:16px">${T(s.fazit)}</p><h2>Zusammenfassung (englisch)</h2><p lang="en">${esc(s.txt)}</p><p class="quelle">${esc(s.zit)}</p>`); }
  function buch() {
    auf(`<h1>Buchseite eintragen</h1><p style="margin-top:12px">Bis zu welcher Seite hast du im Buch gelernt?</p><input class="feld" id="seite" type="number" inputmode="numeric" min="3" max="288" aria-label="Buchseite" value="${buchBis() ? D.q.find(q => q.n === buchBis()).p : ''}"><div id="sinfo" style="margin-top:16px"></div>`);
    seite();
  }
  /* Fragenauswahl: wählt nur aus, was drankommt. Alle anderen Fragen und der Eintrag „Buchseite“ bleiben unberührt. Die letzte Auswahl liegt nur auf diesem Gerät. */
  ls.del('bereich');   // Rest der früheren Seitenauswahl
  const wahlLetzt = () => ls.get('fragen', '');
  function fragenWahl() {
    auf(`<h1>Fragen auswählen</h1><label class="f" style="margin-top:16px">Fragennummern<input class="feld" id="fwahl" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="z. B. 1-25, 40, 57" value="${esc(wahlLetzt())}"></label><div id="finfo" style="margin-top:18px" role="status"></div>`); wahlInfo();
  }
  const wahlJetzt = () => C.auswahl(D, S, heute(), $('#fwahl').value);
  function wahlInfo() {
    const e = $('#finfo'), w = wahlJetzt(), max = D.q[D.q.length - 1].n, wdh = w.offen.length - w.neu.length;
    const un = w.x.length ? `<p class="leise">Nicht erkannt oder nicht im Buch: ${esc(w.x.join(', '))}. Es gibt Frage ${D.q[0].n} bis ${max}.</p>` : '';
    if (!w.n.length) { e.innerHTML = un || `<p class="leise">Bereiche mit Bindestrich oder „bis“, einzelne Fragen mit Komma. Es gibt Frage ${D.q[0].n} bis ${max}.</p>`; return; }
    e.innerHTML = `<p><b>${w.n.length === 1 ? 'Frage' : w.n.length + ' Fragen:'} ${w.t}</b><br>${w.alle.length} Aussagen, davon ${w.neu.length} neu${wdh ? ` und ${wdh} zur Wiederholung` : ''}.</p>${un}` +
      (w.offen.length ? `<button class="kn blau breit" data-wlern="offen">${w.offen.length} offene lernen</button>` : '<p>Hier ist heute nichts mehr offen.</p>') +
      (w.offen.length < w.alle.length ? `<button class="kn breit" data-wlern="alle" style="margin-top:10px">Alle ${w.alle.length} abfragen, auch schon Gewusstes</button>` : '') +
      '<p class="leise" style="margin-top:14px">In Buchreihenfolge. Alle anderen Fragen bleiben, wie sie sind. Brichst du ab, geht es beim nächsten Mal mit den offenen weiter.</p>';
  }
  function seite() {
    const v = +$('#seite').value, e = $('#sinfo'), bb = buchBis();
    const alt = bb ? `<div class="reihe"><button class="kn" data-buchlern>Bereits Gelerntes abfragen</button><button class="kn text" data-buchset="0">Eintrag löschen</button></div>` : '';
    if (!v) { e.innerHTML = alt; return; }
    const auf_ = D.q.filter(q => q.p === v), vor = D.q.filter(q => q.p < v).pop(), opt = [vor, ...auf_].filter(Boolean);
    e.innerHTML = opt.length ? `<p>${auf_.length ? 'Welche Frage hast du zuletzt bearbeitet?' : 'Auf dieser Seite beginnt keine neue Frage.'}</p>${opt.map(q => `<button class="zeile" data-buchset="${q.n}"><span><b>Frage ${q.n}</b><small>Seite ${q.p}: ${T(q.t)}</small></span>${I('pf', 'pfeil')}</button>`).join('')}<p class="leise" style="margin-top:14px">Alles davor gilt als „im Buch gelernt“, nicht als gekonnt. Neue Aussagen kommen erst danach. Abfragen kannst du die früheren Fragen jederzeit.</p>${alt}` : '<p>Vor dieser Seite stehen keine Fragen.</p>' + alt;
  }

  /* ---------- Auswertung ----------
     Alles wird aus dem vorhandenen Lernstand gerechnet, gilt also rückwirkend.
     Je Aussage liegen vor: Zahl der Antworten, Zahl der Fehler, letzte Bewertung, Stufe. */
  const MIND = 8;                                                   // weniger bearbeitete Aussagen: noch keine Aussage über das Thema
  function themen() {
    return D.abs.map(ab => {
      const z = { ab, ges: 0, beant: 0, n: 0, f: 0, sicher: 0, X: 0, offen: 0 };
      for (const q of ab.q) for (const a of q.a) {
        z.ges++; const r = S.s[a.id]; if (!r) continue;
        z.beant++; z.n += r.n; z.f += r.f || 0;
        if (C.fertig(r)) z.sicher++; else z.offen++;
        if (r.g === 'X') z.X++;
      }
      z.quote = z.n ? (z.n - z.f) / z.n : null;
      return z;
    }).filter(z => z.ges);
  }
  function bilanz() {
    const h = heute(), T7 = [];
    let gn = 0, gf = 0, beant = 0, ges = 0, sicher = 0, fr = 0, rf = 0, X = [];
    for (const q of D.q) for (const a of q.a) {
      ges++; const r = S.s[a.id]; if (!r) continue;
      beant++; gn += r.n; gf += r.f || 0; if (C.fertig(r)) sicher++;
      if (r.g === 'X' || r.g === 'x') { if (soll(a)) rf++; else fr++; }
      if (r.g === 'X') X.push(a);
    }
    for (let i = 13; i >= 0; i--) { const d = S.d[C.dayKey(h - i)] || {}; let n = 0, r = 0; for (const e of Object.values(d)) { n += e.n; r += e.r; } T7.push({ n, r, t: h - i }); }
    const max = Math.max(1, ...T7.map(x => x.n)), w7 = T7.slice(7), s7n = w7.reduce((s, x) => s + x.n, 0), s7r = w7.reduce((s, x) => s + x.r, 0);
    const Z = themen(), reif = Z.filter(z => z.beant >= MIND).sort((a, b) => a.quote - b.quote);
    const jung = Z.filter(z => z.beant < MIND && z.beant > 0).length, leer0 = Z.filter(z => !z.beant).length;
    const pro = v => Math.round(v * 100) + ' %';
    const bal = z => `<div class="lauf klein"><i class="${z.quote < .6 ? 'weg' : z.quote < .8 ? 'mit' : ''}" style="width:${Math.round(z.quote * 100)}%"></i></div>`;
    const zeile = z => `<div class="thema"><div class="tk"><b>${T(z.ab.t)}</b><span class="zahl">${pro(z.quote)}</span></div>${bal(z)}
      <div class="tk leise"><small>${z.beant} von ${z.ges} bearbeitet, ${z.sicher} sicher${z.X ? ', ' + z.X + '× sicher aber falsch' : ''}</small><button class="kn text" data-uebe="${z.ab.id}">Üben</button></div></div>`;
    if (!beant) return auf('<h1 style="font-size:26px">Auswertung</h1><p>Noch keine Antworten. Sobald du eine Runde gelernt hast, steht hier, wo du stark bist und wo es hakt.</p>');
    auf(`<h1 style="font-size:26px">Auswertung</h1>
      <div class="kacheln"><div><small>Bearbeitet</small><b>${beant}</b><small>von ${ges} Aussagen</small></div>
        <div><small>Trefferquote</small><b>${pro((gn - gf) / gn)}</b><small>alle Antworten</small></div>
        <div><small>Sicher gewusst</small><b>${sicher}</b><small>kommt nicht mehr von selbst</small></div></div>
      <h2>Letzte 14 Tage</h2>
      <div class="verl" aria-hidden="true">${T7.map(x => `<div title="${x.n}"><i class="w" style="height:${Math.round(56 * (x.n - x.r) / max)}px"></i><i class="r" style="height:${Math.round(56 * x.r / max)}px"></i></div>`).join('')}</div>
      <p class="leise" style="margin-top:0">${s7n ? `Letzte 7 Tage: ${s7n} Antworten, davon ${pro(s7r / s7n)} richtig.` : 'In den letzten 7 Tagen keine Antworten.'} Blau richtig, rot falsch.</p>
      ${reif.length ? `<h2>Wo es hakt</h2><p class="leise" style="margin-top:0">Themen mit mindestens ${MIND} bearbeiteten Aussagen, schwächstes zuerst.</p>${reif.slice(0, 6).map(zeile).join('')}` : ''}
      ${reif.length > 6 ? `<details class="klapp"><summary>Die übrigen ${reif.length - 6} Themen</summary>${reif.slice(6).map(zeile).join('')}</details>` : ''}
      ${jung || leer0 ? `<p class="leise">${jung ? jung + (jung === 1 ? ' Thema ist angefangen, aber noch zu dünn für ein Urteil. ' : ' Themen sind angefangen, aber noch zu dünn für ein Urteil. ') : ''}${leer0 ? leer0 + (leer0 === 1 ? ' Thema hast' : ' Themen hast') + ' du noch nicht begonnen.' : ''}</p>` : ''}
      <h2>Wie du danebenliegst</h2>
      <div class="kacheln"><div><small>Falsches für richtig gehalten</small><b>${fr}</b><small>Aussagen zuletzt</small></div>
        <div><small>Richtiges für falsch gehalten</small><b>${rf}</b><small>Aussagen zuletzt</small></div></div>
      <p class="leise">${fr > rf * 1.5 ? 'Du nimmst falsche Aussagen zu oft für bare Münze. Lies sie zu Ende, bevor du urteilst.' : rf > fr * 1.5 ? 'Du hältst richtige Aussagen zu oft für falsch. Oft stört nur ein ungewohntes Wort.' : 'Beide Fehlerrichtungen halten sich die Waage.'}</p>
      ${X.length ? `<button class="zeile" data-risk><span><b>Sicher, aber falsch</b><small>Hier täuscht dich dein Gefühl</small></span><span class="zahl" style="flex:none">${X.length}</span>${I('pf', 'pfeil')}</button>` : ''}
      <p class="quelle">Gerechnet aus deinem Lernstand auf diesem Gerät und allen abgeglichenen Geräten. Die Trefferquote zählt alle Antworten, auch Wiederholungen.</p>`);
  }
  function uebe(id) {
    const ab = D.abs.find(a => a.id === id); if (!ab) return;
    const alle = ab.q.flatMap(q => q.a), r = a => S.s[a.id];
    const wack = alle.filter(a => r(a) && !C.fertig(r(a))).sort((a, b) => (r(b).f || 0) - (r(a).f || 0));
    zu(); if (wack.length) return runde(ab.t, C.shuffle(wack).slice(0, 40));
    return lernSet(ab.t, ab.q);
  }

  /* ---------- Simulator ---------- */
  let sim = null;
  function simAuf(id) {
    const m = SIMS.find(s => s.id === id); sim = { m, s: { ...m.init }, quiz: null };
    auf(`<h1 style="font-size:26px">${T(m.t)}</h1><div id="simk" class="sim" style="margin-top:14px"></div>`); simBau();
  }
  function simBau() {
    const { m, s, quiz } = sim, k = $('#simk');
    k.innerHTML = (m.seg ? `<div class="seg">${m.seg[1].map((t, i) => `<button data-sseg="${i}" aria-pressed="${s[m.seg[0]] === i}">${t}</button>`).join('')}</div>` : '') + (m.quiz ? `<div class="seg"><button data-squiz="0" aria-pressed="${!quiz}">Ausprobieren</button><button data-squiz="1" aria-pressed="${!!quiz}">Erkennen</button></div>` : '') +
      `<div class="simfl"><div><div id="sbild"></div>${quiz ? '' : '<div class="werte" id="swert"></div>'}<p class="sagt" id="ssagt" role="status"></p></div><div>` +
      (quiz ? `<div class="wahl">${quiz.opt.map(i => `<button class="kn ${quiz.ant == null ? '' : i === quiz.r ? 'r' : i === quiz.ant ? 'f' : ''}" data-sant="${i}" ${quiz.ant != null ? 'disabled style="opacity:1"' : ''}>${T(m.pre[i][0])}</button>`).join('')}</div>${quiz.ant != null ? '<button class="kn blau breit" data-squiz="1" style="margin-top:12px">Nächste Kurve</button>' : ''}`
        : (m.pre ? `<div class="chips">${m.pre.map((p, i) => `<button class="kn" data-spre="${i}">${T(p[0])}</button>`).join('')}</div>` : '') + m.sl.map(([key, l, a, b, st, n, u, f]) => `<label class="regler"><span>${T(l)}<b id="w-${key}"></b></span><input type="range" data-sl="${key}" min="${a}" max="${b}" step="${st}" value="${s[key]}"></label>`).join('') + (m.tg || []).map(([key, l]) => `<label class="haken"><input type="checkbox" data-tg="${key}" ${s[key] ? 'checked' : ''}>${T(l)}</label>`).join('') + '<button class="kn text" data-snull>Zurücksetzen</button>') +
      `</div></div>${quiz ? '' : '<h2>Aufgaben</h2><ul class="auf" id="sauf"></ul>'}<p class="quelle">${T(m.src)}</p><p class="quelle">Lernmodell dieser App, mit KI erstellt. Nicht für Entscheidungen am Patienten.</p>`;
    simZeig();
  }
  function simZeig() {
    const { m, s, quiz } = sim; $('#sbild').innerHTML = m.draw(s);
    $('#ssagt').textContent = C.chem(quiz ? (quiz.ant == null ? 'Welche Störung zeigt die Kurve?' : (quiz.ant === quiz.r ? 'Stimmt. ' : 'Das ist: ' + m.pre[quiz.r][0] + '. ') + m.pre[quiz.r][2]) : m.say(s));
    if (quiz) return;
    $('#swert').innerHTML = m.out(s).map(([l, v]) => `<div>${T(l)}<b>${T(v)}</b></div>`).join('');
    for (const [key, , , , , n, u, f] of m.sl) $('#w-' + key).textContent = f ? f(s) : s[key].toFixed(n).replace('.', ',') + (u ? ' ' + u : '');
    document.querySelectorAll('[data-spre]').forEach((b, i) => b.setAttribute('aria-pressed', Object.keys(m.init).every(k => ({ ...m.init, ...m.pre[i][1] })[k] === s[k])));
    m.ta.forEach(([t, ok], i) => { const key = 'a-' + m.id + i; if (!S.c[key] && ok(s)) { S.c[key] = { v: 1, t: Date.now() }; save(); toast('Aufgabe gelöst'); } });
    $('#sauf').innerHTML = m.ta.map(([t], i) => `<li class="${S.c['a-' + m.id + i] ? 'ok' : ''}"><span>${T(t)}</span></li>`).join('');
  }
  function simQuiz(an) {
    if (!an) { sim.quiz = null; sim.s = { ...sim.m.init }; return simBau(); }
    const n = sim.m.pre.length, alt = sim.quiz && sim.quiz.r, frei = [...Array(n).keys()].filter(i => i !== alt), r = frei[Math.floor(Math.random() * frei.length)];
    sim.quiz = { r, opt: C.shuffle([r, ...C.shuffle([...Array(n).keys()].filter(i => i !== r)).slice(0, 3)]), ant: null }; sim.s = { ...sim.m.init, ...sim.m.pre[r][1] }; simBau();
  }

  /* ---------- Paare ---------- */
  function paar(id) { const p = D.pa.find(p => p.id === id); auf(`<h1 style="font-size:26px" lang="de">${T(p.a)} oder ${T(p.b)}</h1><p class="merk" style="margin-top:16px">${T(p.merk)}</p><table class="gegen" lang="de"><thead><tr><th scope="col">${T(p.a)}</th><th scope="col">${T(p.b)}</th></tr></thead><tbody>${p.z.map(z => `<tr><td class="mm" colspan="2">${T(z[0])}</td></tr><tr><td>${T(z[1])}</td><td>${T(z[2])}</td></tr>`).join('')}</tbody></table><button class="kn blau breit" data-pquiz="${p.id}" style="margin-top:18px">Zuordnen üben</button><p class="quelle">Mit KI aus Lehrbuchwissen erstellt, nicht aus dem Buch und nicht fachlich gegengelesen.</p>`); }
  let PQ = null;
  function pquiz(id) { const l = C.shuffle(D.pa.filter(p => !id || p.id === id).flatMap(p => p.z.map(z => ({ p, z, s: Math.random() < .5 ? 1 : 2 })))).slice(0, 10); PQ = { l, i: 0, ok: 0, ant: null, id }; pq(); }
  function pq() {
    if (PQ.i >= PQ.l.length) return auf(`<p class="gross">${PQ.ok} von ${PQ.l.length}</p><p>richtig zugeordnet</p><div class="reihe"><button class="kn" data-pquiz="${PQ.id || ''}">Noch eine Runde</button><button class="kn blau" data-blattzu>Fertig</button></div>`);
    const { p, z, s } = PQ.l[PQ.i], a = PQ.ant;
    auf(`<p class="leise">${PQ.i + 1} von ${PQ.l.length}</p><p class="stamm">${T(z[0])}</p><p class="aussage" lang="de" style="margin-bottom:22px">${T(z[s])}</p><div class="wahl">${[1, 2].map(n => `<button class="kn ${a == null ? '' : n === s ? 'r' : n === a ? 'f' : ''}" data-pant="${n}" ${a != null ? 'disabled style="opacity:1"' : ''}>${T(n === 1 ? p.a : p.b)}</button>`).join('')}</div>${a != null ? `<div class="urteil ${a === s ? 'gut' : 'weg'}" role="status">${I(a === s ? 'ja' : 'nein')}<div>${a === s ? 'Stimmt.' : 'Verwechselt.'}<small>${T(s === 1 ? p.b : p.a)}: ${T(z[3 - s])}</small></div></div><button class="kn blau breit" data-pnext>Weiter</button>` : ''}`);
  }

  /* ---------- Prüfung ---------- */
  let pc = { t: 'M', n: 20 }, E = ls.get('ex', null);
  function vPruef() {
    const xs = Object.values(S.x).sort((a, b) => b.t - a.t);
    const seg = (k, l) => `<div class="seg">${l.map(([v, t]) => `<button data-pc="${k}:${v}" aria-pressed="${pc[k] == v}">${t}</button>`).join('')}</div>`;
    app.innerHTML = `<div class="kopf"><h1>Prüfung</h1></div>${E ? `<button class="etikett" data-exweiter>Prüfung fortsetzen<small>Die Uhr läuft weiter</small></button>` : `<h2 style="margin-top:0">Themen</h2>${seg('t', [['A', 'Grundlagen'], ['B', 'Klinik'], ['M', 'Gemischt']])}<h2>Umfang</h2>${seg('n', [[10, '10 Fragen'], [20, '20 Fragen'], [60, '60 Fragen']])}
      <button class="etikett" data-exstart>Prüfung starten<small>${pc.n} Fragen in ${pc.n * 1.5} Minuten</small></button><p class="leise" style="margin-top:14px">Wie im EDAIC Teil I: fünf Aussagen je Frage, ein Punkt je richtiger Antwort, kein Abzug. 60 Fragen in 90 Minuten entsprechen einem Prüfungsteil am Computer. Grundlagen sind die Kapitel 1 bis 3, Klinik die Kapitel 4 bis 8.</p>`}
      ${xs.length ? '<h2>Bisherige Prüfungen</h2>' + xs.slice(0, 20).map(x => `<div class="zeile"><span><b>${{ A: 'Grundlagen', B: 'Klinik', M: 'Gemischt' }[x.k]}, ${x.n} Fragen</b><small>${tag(x.t)}</small></span><span class="zahl" style="flex:none">${Math.round(100 * x.p / (x.n * 5))} %</span></div>`).join('') : ''}`;
  }
  let exuhr = 0;
  function exStart() { const qs = C.shuffle(D.q.filter(q => pc.t === 'M' || (+absVon(q).k <= 3) === (pc.t === 'A'))).slice(0, pc.n).map(q => q.n); E = { k: pc.t, q: qs, a: {}, i: 0, bis: Date.now() + pc.n * 90000 }; ls.set('ex', E); exAuf(); }
  function exAuf() { lern.hidden = false; document.body.style.overflow = 'hidden'; exSeite(); clearInterval(exuhr); exuhr = setInterval(() => { if (!E) return clearInterval(exuhr); const r = Math.ceil((E.bis - Date.now()) / 1000); if (r <= 0) return exEnde(); const z = $('#zeit'); if (z) z.textContent = mmss(r); }, 500); }
  function exSeite() {
    const q = D.q.find(q => q.n === E.q[E.i]); if (!q) { E = null; ls.del('ex'); return schliessen(); }
    const off = E.q.length * 5 - Object.keys(E.a).length;
    rahmen(`<p class="aussage" lang="de" style="font-size:22px;margin-bottom:12px">${ST(q.t)}</p>${q.a.map(a => `<div class="pr"><div lang="de">${T(a.t)}</div><div class="rf"><button data-ex="${a.id}:1" aria-pressed="${E.a[a.id] === 1}" aria-label="Richtig">R</button><button data-ex="${a.id}:0" aria-pressed="${E.a[a.id] === 0}" aria-label="Falsch">F</button></div></div>`).join('')}`,
      `<div class="reihe" style="margin:0"><button class="kn" data-exi="-1" ${E.i ? '' : 'disabled'}>Zurück</button>${E.i < E.q.length - 1 ? '<button class="kn blau" data-exi="1">Weiter</button>' : `<button class="kn blau" data-exab>Abgeben</button>`}</div>`,
      `<div class="kopf"><button class="rund" data-expause aria-label="Prüfung verlassen">${I('zu')}</button><span>Frage ${E.i + 1} von ${E.q.length}, <span id="off">${off}</span> offen</span><span class="zeit" id="zeit" style="flex:none">${mmss(Math.max(0, Math.ceil((E.bis - Date.now()) / 1000)))}</span></div><div class="lauf"><i style="width:${100 * (E.i + 1) / E.q.length}%"></i></div>`);
  }
  function exEnde() {
    clearInterval(exuhr); const qs = E.q.map(n => D.q.find(q => q.n === n)).filter(Boolean), h = heute(), kap = {}, w = []; let p = 0;
    for (const q of qs) { const k = absVon(q).k, z = kap[k] || (kap[k] = [0, 0]); for (const a of q.a) { const v = E.a[a.id], ok = v != null && !!v === soll(a); z[1]++; if (ok) { p++; z[0]++; } else w.push([a, v]); if (v != null) { const o = S.s[a.id]; if (!ok) C.grade(S, a.id, false, false); else if (!o || o.due <= h) C.grade(S, a.id, true, !!o && o.l > 1); C.count(S, dev, h, ok); } } }
    const t = Date.now(); S.x[t + dev] = { t, k: E.k, n: qs.length, p }; E = null; ls.del('ex'); save(); syncNow();
    rahmen(`<p class="gross">${Math.round(100 * p / (qs.length * 5))} %</p><p>${p} von ${qs.length * 5} Punkten</p><p class="leise">Die Bestehensgrenze des EDAIC wird für jede Prüfung neu festgelegt.</p><h2>Nach Kapitel</h2>${Object.entries(kap).map(([k, z]) => `<div class="balken" style="--w:${100 * z[0] / z[1]}%"><span>${T(D.kap.find(x => x.id === k).t)}</span><b>${Math.round(100 * z[0] / z[1])} %</b><i></i></div>`).join('')}
      ${w.length ? `<h2>Falsch oder offen</h2>${w.map(([a, v]) => `<details class="klapp"><summary style="color:var(--tinte)">${T(a.t)}</summary><p class="leise">${T(a.q.t)}${v == null ? ' Nicht beantwortet.' : ''}</p>${wf(a)}${erklBlock(a)}${andere(a)}</details>`).join('')}` : ''}`, '<button class="kn blau breit" data-fertig>Fertig</button>', '<div class="kopf"><span style="text-align:left;font-weight:700;color:var(--tinte)">Ergebnis</span></div>');
  }

  /* ---------- Einstellungen ---------- */
  function einst() {
    const c = ls.get('sync');
    auf(`<h1>Einstellungen</h1><h2>Abgleich zwischen Geräten</h2>${c ? `<p>Verbunden mit <b>${esc(c.repo)}</b>.</p><p class="leise" id="syst" role="status">${esc(syncText)}</p><div class="reihe"><button class="kn blau" data-syncjetzt>Jetzt abgleichen</button><button class="kn" data-syncaus>Trennen</button></div>` : syncForm()}
      <h2>Inhalte</h2><p>${D ? `${D.q.length} Fragen, ${D.st.length} Studien, ${D.pa.length} Verwechslungspaare. Stand ${esc(D.stand)}.` : ''}</p><p class="leise">Eine neue Datei ersetzt die Inhalte. Dein Lernstand bleibt.</p><button class="kn" data-datei>Datei auswählen</button>
      <h2>Auswertung</h2><p class="leise">Stärken und Schwächen nach Thema, mit Verlauf. Rechnet aus deinem bisherigen Lernstand, du kannst sie jederzeit aufrufen.</p><button class="kn" data-bilanz>Auswertung ansehen</button>
      <h2>Lernstand sichern</h2><p class="leise">Beim Laden wird der gesicherte Stand mit dem vorhandenen zusammengeführt.</p><div class="reihe"><button class="kn" data-export>Als Datei sichern</button><button class="kn" data-datei>Sicherung laden</button></div>
      <p class="quelle">${D ? T(D.quelle) : ''} Schrift: Atkinson Hyperlegible Next, SIL Open Font License. Lernhilfe, kein Medizinprodukt.</p>`);
  }

  /* ---------- Hinweise zum Stichwort ---------- */
  function hinwFrage(n) {
    const q = D.q.find(q => q.n === n), m = [...ST(q.t).matchAll(/<b class="schlag">(.*?)<\/b>/g)].map(x => x[1]);
    const w = [...new Set(m.concat((Abk && Abk.A ? Object.keys(Abk.A) : []).filter(k => new RegExp('\\b' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(q.t))))];
    if (w.length === 1) return hinweise(w[0]);
    auf(`<h1 style="font-size:25px">Wozu Hinweise?</h1><p class="leise" style="margin-top:8px">Frage ${q.n}</p>
      ${w.length ? w.map(x => `<button class="zeile" data-hinw="${esc(x)}"><span><b>${esc(x)}</b></span>${I('pf', 'pfeil')}</button>`).join('') : '<p style="margin-top:14px">Hier findet die App kein Stichwort. Markier im Text ein Wort, dann erscheint der Knopf „Hinweise“.</p>'}
      <p class="leise" style="margin-top:14px">Oder markier im Text ein beliebiges Wort, dann erscheint derselbe Knopf.</p>`);
  }
  const kurz = s => s.length > 90 ? s.slice(0, 90).replace(/\s+\S*$/, '') + ' …' : s;
  /* Stichwörter in einer markierten Passage: bekannte Abkürzungen und Hauptwörter, die auch in anderen Fragen vorkommen, aber nicht überall. */
  const ALLG = new Set('Gegensatz,Mechanismus,Angebot,Beziehung,Folge,Folgen,Ursache,Gefahr,Risiko,Anstieg,Abfall,Abnahme,Zunahme,Erhöhung,Senkung,Menge,Anteil,Verhältnis,Umgebung,Bereich,Beispiel,Grund,Definition,Entstehung,Entwicklung,Veränderung,Veränderungen,Störung,Störungen,Funktionsstörungen,Behandlung,Symptome,Symptom,Erkrankung,Erkrankungen,Studie,Studien,Aufgrund,Gabe,Dosis,Einfluss,Methode,Verfahren,Stelle,Dauer,Niveau,Vorteil,Nachteil,Unterschied,Organe,Literatur,Autoren,Zeitpunkt,Ausmaß,Verlauf,Formen,Gruppe'.split(','));
  let haupt = null, volltext = null;
  function stichwoerter(p) {
    if (volltext !== D) { volltext = D; const t = D.q.map(q => [q.t, ...q.a.flatMap(a => [a.t, a.c, a.v || ''])].join(' \n ')); haupt = { w: new Set([...t.join('\n').matchAll(/[a-zäöüß,] (?=([A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]{4,}))/g)].map(m => m[1])), n: t.map(C.norm) }; }
    const gef = new Map();
    for (const k of Object.keys(Abk && Abk.A || {})) { const i = p.search(new RegExp('(?<![\\wÄÖÜäöüß-])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\wÄÖÜäöüß-])')); if (i >= 0) gef.set(k, i); }
    for (const m of p.matchAll(/[A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]{4,}/g)) { let w = m[0].replace(/-$/, ''); w = [w.replace(/es$/, ''), w.replace(/s$/, '')].find(x => x !== w && haupt.w.has(x)) || w; if (gef.has(w) || ALLG.has(w) || STOPP.has(w) || !haupt.w.has(w)) continue; const n = C.norm(w), z = haupt.n.filter(t => t.includes(n)).length; if (z > 1 && z < 30) gef.set(w, m.index); }
    return [...gef].sort((a, b) => a[1] - b[1]).slice(0, 10).map(x => x[0]);
  }
  const neuErkl = () => wliste().filter(([, x]) => !x.g && erklaert(x.q, x.a)).length;
  function wliste() { return Object.entries(S.w || {}).filter(([, x]) => !x.del).sort((a, b) => b[0] - a[0]); }   // Schlüssel = Zeitpunkt des Merkens
  function hinweise(w, aid) {
    const n = C.norm(w), sperr = R && !lern.hidden && R.q[R.i] ? R.q[R.i].q.n : 0, gr = w.toUpperCase();
    const erkl = erklaert(w, aid);
    for (const [k, x] of wliste()) if (C.norm(x.q) === n && !x.g && erkl && erklaert(x.q, x.a)) { S.w[k] = { ...x, g: 1, t: Date.now() }; save(); }
    const ab = Abk && Abk.A && (Abk.A[gr] || Abk.A[w] || Abk.A[w.replace(/\s/g, '')]);
    const tr = [], offen = [];
    const nur = erkl && D.byId[erkl.a];   // vieldeutiges Wort wie „Dies“: nur die gemeinte Karte, keine Zufallstreffer
    if (nur) { if (nur.q.n !== sperr) tr.push(nur); }
    else for (const q of D.q) {
      if (q.n === sperr) continue;
      let tref = false;
      for (const a of q.a) {
        if (S.s[a.id]) { if (a.id !== aid && C.norm(a.t + ' ' + a.c + ' ' + (a.v || '')).includes(n)) tr.push(a); }
        else if (C.norm(a.t).includes(n)) tref = true;
      }
      if (tref || (C.norm(q.t).includes(n) && q.a.some(a => !S.s[a.id]))) offen.push(q);
    }
    const lang = w.split(' ').length > 3, sw = lang ? stichwoerter(w) : [];
    const bi = BILDER.filter(b => C.norm(b.t + ' ' + b.sub + ' ' + Object.values(b.s || {}).map(x => x.join(' ')).join(' ')).includes(n));
    const si = SIMS.filter(x => C.norm(x.t + ' ' + x.sub).includes(n));
    const schon = wliste().some(([, x]) => C.norm(x.q) === n);
    const knopf = `<div class="werk" style="margin-top:20px">${schon ? '<p class="leise" style="margin:0">Steht schon unter „Nicht verstanden“.</p>' : `<button class="kn blau" data-merkw="${esc(w)}"${aid ? ` data-merkwa="${esc(aid)}"` : ''}>${lang ? 'Ganze Passage verstehe ich nicht' : 'Verstehe ich nicht'}</button>`}</div>`;
    auf(`${lang ? `<h1 style="font-size:25px">Markierte Passage</h1><p style="margin-top:10px">${esc(w)}</p>${knopf}` : `<h1 style="font-size:25px">${esc(w)}</h1>`}
      ${erkl ? `<div class="tief" style="margin-top:14px"><b>${erkl.ti ? esc(erkl.ti) : 'Erklärung zu deinem Stichwort'}</b>${T(C.notiz(erkl.t).t)}${beleg(C.notiz(erkl.t))}</div>` : ''}
      ${sw.length ? `<h2>Stichwörter darin</h2>${sw.map(x => `<button class="zeile" data-hinw="${esc(x)}"${aid ? ` data-hinwa="${esc(aid)}"` : ''}><span><b>${esc(x)}</b></span>${I('pf', 'pfeil')}</button>`).join('')}` : ''}
      ${ab ? `<p class="merk" style="margin-top:14px">${esc(ab)}</p>` : ''}
      ${tr.length ? `<h2>${nur ? 'Die Karte dazu' : 'Dazu hast du schon gelernt'}</h2>${tr.slice(0, 8).map(auZeile).join('')}${tr.length > 8 ? `<p class="leise">${tr.length - 8} weitere Fundstellen.</p>` : ''}` : ''}
      ${offen.length ? `<h2>Kommt noch</h2><p class="leise" style="margin-top:0">Diese Fragen hast du noch nicht beantwortet, deshalb steht hier nur, wo das Stichwort vorkommt.</p>${offen.slice(0, 6).map(frZeile).join('')}${offen.length > 6 ? `<p class="leise">und ${offen.length - 6} weitere.</p>` : ''}` : ''}
      ${bi.length ? `<h2>Schaubilder</h2>${bi.map(b => `<button class="zeile" data-schau="${b.id}"><span><b>${T(b.t)}</b><small>${T(b.sub)}</small></span>${I('pf', 'pfeil')}</button>`).join('')}` : ''}
      ${si.length ? `<h2>Simulatoren</h2>${si.map(x => `<button class="zeile" data-sim="${x.id}"><span><b>${T(x.t)}</b><small>${T(x.sub)}</small></span>${I('pf', 'pfeil')}</button>`).join('')}` : ''}
      ${!erkl && !sw.length && !ab && !tr.length && !offen.length && !bi.length && !si.length ? '<p style="margin-top:14px">Dazu steht in deinen Inhalten nichts. Tipp auf „Verstehe ich nicht“, dann kann Claude dir eine Erklärung dazu schreiben.</p>' : ''}
      ${lang ? '' : knopf}
      <p class="quelle">Die Treffer stammen aus deinen eigenen Inhalten, es wird nichts nachgeschlagen.</p>`);
  }

  /* ---------- Markieren ---------- */
  const mk = $('#mk'); let wahl = null, wort = '', wortA = null;
  document.addEventListener('selectionchange', () => {
    const s = getSelection(); let ok = null;
    if (s.rangeCount && !s.isCollapsed) {
      const r = s.getRangeAt(0), el = (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement).closest('.komm[data-a]');
      if (el) { const v = document.createRange(); v.selectNodeContents(el); v.setEnd(r.startContainer, r.startOffset); const a = v.toString().length; let e = el.contains(r.endContainer) ? a + r.toString().length : el.textContent.length; const q = el.textContent.slice(a, e), l = q.length - q.trimStart().length, t = q.trim(); if (t.length > 1) ok = { a: el.dataset.a, f: el.dataset.f || 'c', s: a + l, e: a + l + t.length, q: t }; }
    }
    const sel = s.rangeCount && !s.isCollapsed ? s.toString().trim().replace(/\s+/g, ' ') : '';
    if (ok) wahl = ok;
    if (sel) { const k = R && !lern.hidden && lern.contains(s.anchorNode) && R.q[R.i]; wort = sel.length > 1 ? sel.slice(0, 2000) : ''; wortA = ok ? ok.a : k ? k.id : null; }   // leere Auswahl: Tipp auf den Knopf, Wort behalten
    $('#mkb').hidden = !ok; $('#mkh').hidden = !wort; mk.hidden = !(ok || (wort && sel.length > 1));
  });
  const neuKomm = id => document.querySelectorAll(`.komm[data-a="${id}"]`).forEach(el => { const f = el.dataset.f || 'c'; el.innerHTML = markHtml(id, f, feldText(D.byId[id], f) || ''); });
  $('#mkh').addEventListener('pointerdown', e => e.preventDefault());
  $('#mkh').addEventListener('click', () => { if (!wort) return; const w = wort; getSelection().removeAllRanges(); mk.hidden = true; hinweise(w, wortA); });
  $('#mkb').addEventListener('pointerdown', e => e.preventDefault());
  $('#mkb').addEventListener('click', () => {
    if (!wahl) return; let { a, f, s, e } = wahl; f = f || 'c'; const t = C.chem(feldText(D.byId[a], f) || ''), now = Date.now();
    for (const h of marken(a)) if ((h.f || 'c') === f && h.s <= e && h.e >= s) { s = Math.min(s, h.s); e = Math.max(e, h.e); S.h[h.k] = { ...S.h[h.k], del: 1, t: now }; }   // überlappende zusammenfassen
    S.h[a + ':' + now] = { a, f, s, e, q: t.slice(s, e), t: now }; save(); getSelection().removeAllRanges(); mk.hidden = true; neuKomm(a); toast('Markiert, liegt unter „Gemerkt“');
  });

  /* ---------- Bedienung ---------- */
  // Schritt im Schaubild antippen
  document.addEventListener('click', ev => {
    const e = ev.target.closest('[data-e]'), f = e && e.closest('[data-bild]'); if (!f) return; const id = f.dataset.bild, k = e.dataset.e.split(' ').filter(x => Bild.by[id].s[x]); if (!k.length) return;
    f.querySelectorAll('[data-e]').forEach(x => x.classList.toggle('an', x.dataset.e.split(' ').includes(k[0]))); f.querySelector('.btext').outerHTML = bildInnen(id, k);
  });
  document.addEventListener('click', async ev => {
    const b = ev.target.closest('button,mark[data-mk]'); if (!b || b.id === 'mkb' || b.id === 'mkh') return; const d = b.dataset, has = k => k in d;
    if (has('mk')) { if (!getSelection().isCollapsed) return; const h = S.h[d.mk]; S.h[d.mk] = { ...h, del: 1, t: Date.now() }; save(); neuKomm(h.a); return toast('Markierung entfernt'); }
    if (has('tab')) { tab = d.tab; render(); scrollTo(0, 0); return; }
    if (has('stern')) { merke(d.stern); document.querySelectorAll(`[data-stern="${d.stern}"]`).forEach(x => x.setAttribute('aria-pressed', gemerkt(d.stern))); return; }
    if (has('runde')) return runde('5-Minuten-Runde', C.plan(D, S, heute()), { min: 5 });
    if (has('weiter')) { const bb = buchBis(); return runde(bb ? 'Weiter im Buch' : 'Der Reihe nach', D.q.filter(q => q.n > bb).flatMap(q => q.a.filter(a => !S.s[a.id])).slice(0, 100)); }
    if (has('sicher')) return runde('Sicher Gewusstes', C.sicherList(D, S).slice(0, 40));
    if (has('risk')) return runde('Sicher, aber falsch', D.q.flatMap(q => q.a).filter(a => S.s[a.id] && S.s[a.id].g === 'X'));
    if (has('kap')) return lernSet(D.kap.find(k => k.id === d.kap).t, D.abs.filter(a => a.k === d.kap).flatMap(a => a.q));
    if (has('abs')) { const a = D.abs.find(a => a.id === d.abs); return lernSet(a.t, a.q); }
    if (has('sternlern')) { const ids = new Set(); for (const k in S.m) if (gemerkt(k)) { if (D.byId[k]) ids.add(k); else (D.q.find(q => q.n === +k) || { a: [] }).a.forEach(a => ids.add(a.id)); } for (const h of Object.values(S.h)) if (!h.del && D.byId[h.a]) ids.add(h.a); return runde('Gemerktes', C.shuffle([...ids].map(i => D.byId[i]))); }
    if (has('ant')) return antwort(d.ant);
    if (has('next')) return next();
    if (has('blick')) return blick(+d.blick);
    if (has('zurueck')) { const a = R.q[R.i]; if (R.vor.s) S.s[a.id] = R.vor.s; else delete S.s[a.id]; S.d = JSON.parse(R.vor.d); R.q = R.vor.q; R.wdh = R.vor.w; R.log.pop(); R.hist.pop(); save(); return karte(); }
    if (has('ende')) return ende();
    if (has('mehr')) { R.min = 0; clearInterval(uhr); R.log = []; R.gez = false; return karte(); }
    if (has('fertig')) return schliessen();
    if (has('qlern')) { const q = D.q.find(q => q.n === +d.qlern); if (R || E && !lern.hidden) return toast('Beende zuerst die laufende Runde.'); zu(); return runde('Frage ' + q.n, q.a.slice()); }
    if (has('q')) return frage(+d.q);
    if (has('studie')) return studie(d.studie);
    if (has('blattzu')) return zu();
    if (has('alleauf')) { const ds = [...blatt.querySelectorAll('.aus > details')], zeig = ds.some(x => !x.open); ds.forEach(x => { x.open = zeig; }); b.textContent = zeig ? 'Erklärungen ausblenden' : 'Alle Erklärungen zeigen'; return; }
    if (has('zweifel')) {
      const id = d.zweifel, an = !offenP(id), t = Date.now(); S.p[id] = an ? { z: t, t } : { ...S.p[id], del: 1, t }; save();
      document.querySelectorAll(`[data-zweifel="${id}"]`).forEach(x => x.setAttribute('aria-pressed', an));
      return toast(an ? 'Vorgemerkt unter „Zum Nachprüfen“' : 'Nicht mehr vorgemerkt');
    }
    if (has('zlos')) { S.p[d.zlos] = { ...S.p[d.zlos], del: 1, t: Date.now() }; save(); render(); return toast('Von der Prüfliste genommen'); }
    if (has('zkarte')) { gesehen([d.zkarte]); return frage(D.byId[d.zkarte].q.n, d.zkarte); }
    if (has('hinwq')) return hinwFrage(+d.hinwq);
    if (has('merkw')) { const z = Date.now(); S.w[z] = { q: d.merkw, t: z, ...(d.merkwa ? { a: d.merkwa } : {}) }; save(); syncNow(); return toast('Notiert unter „Nicht verstanden“. Claude erklärt es, wenn du im Chat darum bittest'); }
    if (has('wlos')) { S.w[d.wlos] = { ...S.w[d.wlos], del: 1, t: Date.now() }; save(); syncNow(); render(); return toast('Aus „Nicht verstanden“ entfernt'); }
    if (has('hinw')) return hinweise(d.hinw, d.hinwa || null);
    if (has('bilanz')) return bilanz();
    if (has('uebe')) return uebe(d.uebe);
    if (has('buch')) return buch();
    if (has('fwahl')) return fragenWahl();
    if (has('wlern')) { const w = wahlJetzt(); if (!w.n.length) return; ls.set('fragen', w.t); zu(); return runde((w.n.length === 1 ? 'Frage ' : 'Fragen ') + (w.t.length > 20 ? w.t.slice(0, 20).replace(/,?[^,]*$/, '') + ' …' : w.t), d.wlern === 'alle' ? w.alle : w.offen); }
    if (has('buchset')) { S.c.buch = { v: +d.buchset, t: Date.now() }; save(); zu(); return toast(+d.buchset ? 'Weiter geht es ab Frage ' + (+d.buchset + 1) : 'Eintrag gelöscht'); }
    if (has('buchlern')) { const bb = buchBis(); zu(); return lernSet('Im Buch gelernt', D.q.filter(q => q.n <= bb)); }
    if (has('vis')) { vis = d.vis; return render(); }
    if (has('sf')) { sf = d.sf; return render(); }
    if (has('sim')) return simAuf(d.sim);
    if (has('sseg')) { sim.s[sim.m.seg[0]] = +d.sseg; return simBau(); }
    if (has('spre')) { sim.s = { ...sim.m.init, ...sim.m.pre[+d.spre][1] }; const x = $('.chips').scrollLeft; simBau(); $('.chips').scrollLeft = x; return; }
    if (has('snull')) { sim.s = { ...sim.m.init }; return simBau(); }
    if (has('squiz')) return simQuiz(+d.squiz);
    if (has('sant')) { sim.quiz.ant = +d.sant; return simBau(); }
    if (has('paar')) return paar(d.paar);
    if (has('schau')) { const x = Bild.by[d.schau]; return auf(`<h1 style="font-size:26px">${T(x.t)}</h1>${bild(x.id, (d.k || '').split(' ').filter(Boolean))}`); }
    if (has('pquiz')) return pquiz(d.pquiz);
    if (has('pant')) { PQ.ant = +d.pant; if (PQ.ant === PQ.l[PQ.i].s) PQ.ok++; return pq(); }
    if (has('pnext')) { PQ.i++; PQ.ant = null; return pq(); }
    if (has('pc')) { const [k, v] = d.pc.split(':'); pc[k] = k === 'n' ? +v : v; return render(); }
    if (has('exstart')) return exStart();
    if (has('exweiter')) return E.bis < Date.now() ? (lern.hidden = false, exEnde()) : exAuf();
    if (has('ex')) { const [i, v] = d.ex.split(':'); if (E.a[i] === +v) delete E.a[i]; else E.a[i] = +v; ls.set('ex', E); b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', E.a[i] === +x.dataset.ex.split(':')[1])); $('#off').textContent = E.q.length * 5 - Object.keys(E.a).length; return; }
    if (has('exi')) { E.i += +d.exi; ls.set('ex', E); return exSeite(); }
    if (has('exab')) { const o = E.q.length * 5 - Object.keys(E.a).length; if (o && !b.dataset.ja) { b.dataset.ja = 1; b.textContent = `Trotz ${o} offener abgeben`; return; } return exEnde(); }
    if (has('expause')) { clearInterval(exuhr); return schliessen(); }
    if (has('ein')) return einst();
    if (has('datei')) return $('#datei').click();
    if (has('export')) { const u = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'facharzt-lernstand-' + C.dayKey(heute()) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); return; }
    if (has('syncan')) {
      const repo = $('#srepo').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, ''), token = $('#stok').value.trim();
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !token) return toast('Bitte Repo und Schlüssel eintragen.');
      b.disabled = true; b.textContent = 'Verbinde …';
      try { await Sync.GitHub({ repo, token }).list(); ls.set('sync', { repo, token }); await syncNow(true); if (blatt.hidden) render(); else einst(); } catch (e) { syncText = Sync.fehler(e); $('#syst').textContent = syncText; b.disabled = false; b.textContent = 'Verbinden'; } return;
    }
    if (has('syncjetzt')) { await syncNow(true); return blatt.hidden || einst(); }
    if (has('syncaus')) { ls.del('sync'); ls.del('inhaltsha'); syncText = ''; return einst(); }
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'such') { such = t.value; ergebnis(); } else if (t.id === 'seite') seite(); else if (t.id === 'fwahl') wahlInfo();
    else if (t.dataset.sl) { sim.s[t.dataset.sl] = +t.value; simZeig(); } else if (t.dataset.tg) { sim.s[t.dataset.tg] = t.checked ? 1 : 0; simZeig(); }
  });
  document.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') { if (!blatt.hidden) zu(); else if (R && R.z !== 'ende') ende(); return; }
    if (R && blatt.hidden && R.z === 'frage' && '1234'.includes(e.key)) { e.preventDefault(); antwort(['1s', '0s', '1g', '0g'][e.key - 1]); }
  });
  $('#datei').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; const t = await f.text();
    try { if (/^\s*\{/.test(t)) { const j = JSON.parse(t); if (!j.s || !j.d) throw new Error('Das ist keine Sicherung dieser App.'); S = C.merge(S, j); save(); toast('Lernstand zusammengeführt'); } else { await setInhalt(t); toast(D.q.length + ' Fragen geladen'); if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } if (!blatt.hidden) zu(); render(); } catch (x) { toast(x.message); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (timerSync) syncNow(); } else { syncNow(); if (lern.hidden && blatt.hidden && D) render(); } });
  addEventListener('online', () => syncNow());

  /* ---------- Abkürzungen erklären ---------- */
  let abkLaeuft = false;
  const abkAn = ns => { if (!self.Abk || abkLaeuft) return; abkLaeuft = true; try { ns.forEach(n => { Abk.markiere(n); Abk.einheiten(n); }); } finally { abkLaeuft = false; } };
  if (self.Abk) {
    new MutationObserver(ms => {
      if (abkLaeuft) return; const ns = [];
      for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) ns.push(n);
      if (ns.length) abkAn(ns);
    }).observe(document.body, { childList: true, subtree: true });
    abkAn([document.body]);
    document.addEventListener('click', ev => { const a = ev.target.closest('abbr.ab'); if (!a) return; ev.stopPropagation(); ev.preventDefault(); toast(a.dataset.ab + ': ' + Abk.text(a.dataset.ab)); }, true);
    document.addEventListener('keydown', ev => { const a = ev.target.closest && ev.target.closest('abbr.ab'); if (a && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); toast(a.dataset.ab + ': ' + Abk.text(a.dataset.ab)); } });
  }

  (async () => {
    try { const t = await idb('readonly', o => o.get('txt')); if (t) D = C.parse(t); } catch (e) { toast('Inhalte nicht lesbar: ' + e.message); }
    render(); syncNow();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
  })();
})();

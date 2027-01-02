/* Schaubilder. Eigene Zeichnungen, nicht aus einem Buch. Jeder Schritt hat einen Schlüssel: Er lässt sich hervorheben und antippen.
   Welche Aussage welches Bild mit welchem Schritt zeigt, steht fest in der Inhaltsdatei (#BILDER), nicht über Stichwörter. */
(function (root) {
  'use strict';
  const W = 360, LH = 17;
  const g = (k, s, c = '') => `<g class="e ${c}"${k ? ` data-e="${k}"` : ''}>${s}</g>`;
  /* Kasten um (x, y). c: b Stoff, z Ziel/Wirkung, m Medikament, k Krankheit, f nur Text, k gestrichelt */
  const box = (k, x, y, w, t, c = 'b') => { const l = [].concat(t), h = l.length * LH + 13; return g(k, `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="8"/>` + l.map((s, i) => `<text x="${x}" y="${y - (l.length - 1) * LH / 2 + i * LH + 5}" text-anchor="middle">${s}</text>`).join(''), c); };
  /* Pfeil über Punkte. o.zu: hemmt (Querstrich), o.beide: beide Richtungen, o.d: gestrichelt */
  function arr(k, p, o = {}) {
    const kopf = (a, b) => { const w = Math.atan2(b[1] - a[1], b[0] - a[0]), P = (r, d) => [b[0] + r * Math.cos(w + d), b[1] + r * Math.sin(w + d)].map(v => v.toFixed(1)).join(' '); return o.zu ? `<path class="q" d="M${P(7, Math.PI / 2)}L${P(7, -Math.PI / 2)}"/>` : `<path class="sp" d="M${b.join(' ')}L${P(-10, .42)}L${P(-10, -.42)}Z"/>`; };
    const n = p.length, kurz = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] - (b[0] - a[0]) / L * 6, b[1] - (b[1] - a[1]) / L * 6]; }, q = p.slice();
    if (!o.zu) q[n - 1] = kurz(p[n - 2], p[n - 1]); if (o.beide) q[0] = kurz(p[1], p[0]);
    return g(k, `<path class="li${o.d ? ' ge' : ''}" d="M${q.map(v => v.join(' ')).join('L')}"/>` + kopf(p[n - 2], p[n - 1]) + (o.beide ? kopf(p[1], p[0]) : ''), 'a' + (o.zu ? ' h' : '') + (o.c ? ' ' + o.c : ''));
  }
  const txt = (k, x, y, t, a = 'start', c = '') => g(k, [].concat(t).map((s, i) => `<text x="${x}" y="${y + i * 16}" text-anchor="${a}">${s}</text>`).join(''), 'f ' + c);
  /* Freie Linie. c: ge gestrichelt, ro dickes Rohr */
  const linie = (k, d, c = '') => g(k, `<path class="li ${c}" d="${d}"/>`, 'a');
  /* Kurve als Summe von Glocken [Höhe, Mitte, Breite] über der Grundlinie y */
  const welle = (k, a, b, y, l, c) => { let d = ''; for (let x = a; x <= b; x += 1) d += `${d ? 'L' : 'M'}${x} ${(y - l.reduce((s, [h, m, w]) => s + h * Math.exp(-(((x - m) / w) ** 2)), 0)).toFixed(1)}`; return linie(k, d, c); };
  const feld = (x, y, w, h, t, tx = x + 10, ty = y + 18) => `<rect class="feld0" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text class="ft" x="${tx}" y="${ty}">${t}</text>`;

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
      q: 'NIH StatPearls: Anaerobic Glycolysis (NBK546695), Gluconeogenesis (NBK544346); zu Thiamin PMC10731935. ATP-Bilanz: rechnerisches Maximum rund 33 (PMID 28270511), 30 bis 32 und die 6 ATP im Cori-Zyklus: Fachwissen.' },
    { id: 'gerinnung', t: 'Gerinnungskaskade', sub: 'Aktivierung, Quick und aPTT, Angriffspunkte der Antikoagulanzien', h: 508, start: 'thrombin',
      svg: () => feld(4, 4, 152, 162, 'Intrinsisch: aPTT') + feld(204, 4, 152, 106, 'Extrinsisch: Quick') +
        box('intr', 80, 48, 110, 'XIIa, XIa') + arr('intr', [[80, 64], [80, 106]]) + box('acht', 80, 130, 110, ['IXa', '+ VIIIa']) +
        box('tf', 280, 66, 122, ['Tissue Factor', '+ VIIa']) +
        arr('acht', [[80, 154], [80, 184], [154, 184], [154, 207]]) + arr('tf', [[280, 90], [280, 184], [206, 184], [206, 207]]) +
        box('xa', 180, 222, 112, 'Xa + Va') +
        arr('thrombin', [[180, 238], [180, 315]]) + txt('thrombin', 188, 276, 'Prothrombin') + box('thrombin', 180, 330, 112, 'Thrombin (IIa)') +
        arr('fibrin', [[180, 346], [180, 395]]) + txt('fibrin', 190, 374, 'Fibrinogen') + box('fibrin', 180, 410, 112, 'Fibrin') +
        arr('xiii', [[180, 426], [180, 465]]) + txt('xiii', 190, 450, 'XIIIa') + box('xiii', 180, 480, 150, 'Fibrin, vernetzt', 'z') +
        box('xaban', 54, 270, 94, ['Apixaban,', 'Rivaroxaban'], 'm') + arr('xaban', [[54, 246], [54, 222], [118, 222]], { zu: true }) +
        box('heparin', 319, 276, 70, ['Heparin', '+ AT'], 'm') + arr('heparin', [[319, 252], [319, 222], [242, 222]], { zu: true }) + arr('heparin', [[319, 300], [319, 330], [242, 330]], { zu: true }) +
        box('dabi', 54, 330, 94, ['Dabigatran,', 'Hirudin'], 'm') + arr('dabi', [[101, 330], [119, 330]], { zu: true }) +
        box('vk', 300, 412, 112, ['Cumarine:', 'weniger II,', 'VII, IX, X'], 'm'),
      s: {
        intr: ['Kontaktaktivierung', 'XIIa aktiviert XI, XIa aktiviert IX. Diesen Weg misst die aPTT. Auch Thrombin aktiviert XI und verstärkt sich so selbst.'],
        acht: ['IXa mit VIIIa', 'Der Komplex aktiviert Faktor X. Fehlt VIII (Hämophilie A) oder IX (Hämophilie B), ist die aPTT verlängert.'],
        tf: ['Tissue Factor', 'Gewebeverletzung setzt Tissue Factor frei. Mit VIIa aktiviert er Faktor X. Diesen Weg misst der Quick-Wert (INR).'],
        xa: ['Xa mit Va', 'Hier treffen sich beide Wege. Der Komplex macht aus Prothrombin (II) Thrombin (IIa).'],
        thrombin: ['Thrombin', 'Schlüsselenzym. Es spaltet Fibrinogen und aktiviert V, VIII, XI und XIII.'],
        fibrin: ['Fibrin', 'Thrombin spaltet Fibrinogen zu Fibrin, das zunächst nur lose vernetzt ist.'],
        xiii: ['Faktor XIII', 'Thrombin aktiviert XIII. XIIIa vernetzt das Fibrin und macht das Gerinnsel stabil.'],
        heparin: ['Heparin', 'Wirkt nur über Antithrombin (AT). Unfraktioniertes Heparin hemmt so vor allem Thrombin und Xa. Protamin bindet Heparin und hebt die Wirkung auf.'],
        xaban: ['Direkte Xa-Hemmer', 'Apixaban und Rivaroxaban hemmen Xa direkt, ohne Antithrombin.'],
        dabi: ['Direkte Thrombinhemmer', 'Dabigatran und Hirudin hemmen Thrombin direkt, ohne Antithrombin. Protamin wirkt hier nicht. Antidot für Dabigatran ist Idarucizumab.'],
        vk: ['Cumarine', 'Vitamin-K-Antagonisten hemmen in der Leber die Bildung funktionsfähiger Faktoren II, VII, IX und X. In vitro wirken sie deshalb nicht.']
      },
      q: 'NIH StatPearls: Coagulation Cascade (NBK482253); direkte orale Hemmer: PMID 26960279. Hirudin, Protamin, Idarucizumab: Fachwissen.' },

    { id: 'fibrinolyse', t: 'Fibrinolyse', sub: 'Plasminogen, Plasmin, Aktivatoren und Hemmer', h: 344, start: 'plasmin',
      svg: () => box('plasminogen', 180, 40, 112, 'Plasminogen') + arr('plasminogen', [[180, 56], [180, 175]]) + box('plasmin', 180, 190, 90, 'Plasmin') +
        box('pai', 58, 30, 80, 'PAI-1') + arr('pai', [[58, 46], [58, 74]], { zu: true }) +
        box('tpa', 58, 102, 100, ['t-PA,', 'Urokinase']) + arr('tpa', [[108, 102], [174, 102]]) +
        box('sk', 58, 154, 108, 'Streptokinase', 'm') + arr('sk', [[112, 154], [174, 154]]) +
        box('txa', 302, 102, 100, ['Tranexam-', 'säure'], 'm') + arr('txa', [[252, 102], [186, 102]], { zu: true }) +
        box('apro', 306, 190, 92, 'Aprotinin', 'm') + arr('apro', [[260, 190], [230, 190]], { zu: true }) +
        box('ap2', 290, 242, 126, 'α₂-Antiplasmin') + arr('ap2', [[227, 242], [204, 242], [204, 210]], { zu: true }) +
        arr('abbau', [[170, 206], [170, 302]]) + box('fibrin', 60, 310, 84, 'Fibrin') + arr('abbau', [[102, 310], [228, 310]]) + box('abbau', 292, 310, 124, ['Spaltprodukte,', 'D-Dimere'], 'z'),
      s: {
        plasminogen: ['Plasminogen', 'Inaktive Vorstufe. Sie lagert sich über Lysin-Bindungsstellen an Fibrin an und wird dort aktiviert.'],
        plasmin: ['Plasmin', 'Das aktive Enzym der Fibrinolyse. Es spaltet Fibrin, im Überschuss auch Fibrinogen.'],
        tpa: ['t-PA und Urokinase', 'Körpereigene Aktivatoren. Sie machen aus Plasminogen Plasmin, t-PA vor allem am Fibrin.'],
        pai: ['PAI-1', 'Plasminogen-Aktivator-Inhibitor. Er bremst t-PA und Urokinase.'],
        sk: ['Streptokinase', 'Kein Enzym. Sie bildet mit Plasminogen einen Komplex, der weiteres Plasminogen zu Plasmin aktiviert. Fibrin spaltet sie nicht selbst.'],
        txa: ['Tranexamsäure', 'Besetzt die Lysin-Bindungsstellen des Plasminogens. Es bindet nicht mehr an Fibrin und wird dort kaum noch aktiviert.'],
        apro: ['Aprotinin', 'Polypeptid, das Serinproteasen direkt hemmt: Plasmin und auch Kallikrein.'],
        ap2: ['α₂-Antiplasmin', 'Der körpereigene Gegenspieler. Er fängt freies Plasmin ab.'],
        fibrin: ['Fibrin', 'Ziel des Plasmins. Durch XIIIa vernetztes Fibrin ist stabiler.'],
        abbau: ['Spaltprodukte', 'Beim Abbau entstehen Fibrin(ogen)spaltprodukte. D-Dimere stammen nur aus vernetztem Fibrin.']
      },
      q: 'PMC10125022 (Fibrinolyse), PMC10496216 (Tranexamsäure), PMID 16227195 (Aprotinin). Streptokinase: Fachwissen.' },

    { id: 'raas', t: 'Renin-Angiotensin-Aldosteron', sub: 'Auslöser, Wirkungen, ACE-Hemmer, Sartane', h: 470, start: 'aii',
      svg: () => box('ao', 104, 34, 150, ['Angiotensinogen']) + arr('renin', [[104, 50], [104, 115]]) + box('ai', 104, 130, 150, 'Angiotensin I') + arr('ace', [[104, 146], [104, 205]]) + box('aii', 104, 220, 150, 'Angiotensin II') +
        box('reiz', 286, 28, 138, 'RR ↓, NaCl ↓, β₁') + arr('reiz', [[286, 44], [286, 62]]) + box('renin', 286, 86, 110, ['Renin', '(Niere)']) + arr('renin', [[231, 86], [110, 86]]) +
        txt('brady', 286, 130, 'baut Bradykinin ab', 'middle') + arr('brady', [[286, 154], [286, 135]]) + box('ace', 286, 178, 110, ['ACE', '(v. a. Lunge)']) + arr('ace', [[231, 178], [110, 178]]) +
        box('aceh', 286, 232, 110, 'ACE-Hemmer', 'm') + arr('aceh', [[286, 216], [286, 205]], { zu: true }) +
        box('sartan', 286, 274, 110, 'Sartane', 'm') + arr('sartan', [[231, 274], [112, 274]], { zu: true }) +
        arr('gefaess', [[104, 236], [104, 298], [62, 298], [62, 315]]) + arr('aldo', [[104, 236], [104, 298], [190, 298], [190, 315]]) + arr('durst', [[104, 236], [104, 298], [306, 298], [306, 315]]) +
        box('gefaess', 62, 340, 108, ['Vaso-', 'konstriktion'], 'z') + box('aldo', 190, 340, 110, ['Aldosteron', '(NNR)']) + box('durst', 306, 340, 92, ['Durst,', 'ADH'], 'z') +
        box('spiro', 62, 392, 112, 'Spironolacton', 'm') + arr('spiro', [[118, 392], [184, 392]], { zu: true }) +
        arr('niere', [[190, 364], [190, 412]]) + box('niere', 190, 436, 180, ['Na⁺ und Wasser zurück,', 'K⁺ hinaus'], 'z'),
      s: {
        ao: ['Angiotensinogen', 'Kommt aus der Leber. Renin spaltet daraus Angiotensin I ab.'],
        reiz: ['Reninfreisetzung', 'Drei Reize: weniger Dehnung im Vas afferens (Blutdruckabfall), wenig NaCl an der Macula densa und β₁-Stimulation.'],
        renin: ['Renin', 'Aus den juxtaglomerulären Zellen der Niere. Es spaltet Angiotensinogen zu Angiotensin I. Volumen und Natrium im Überschuss bremsen es.'],
        ai: ['Angiotensin I', 'Vorstufe, selbst kaum wirksam.'],
        ace: ['ACE', 'Sitzt vor allem am Endothel der Lunge. Es macht aus Angiotensin I Angiotensin II und baut Bradykinin ab.'],
        brady: ['Bradykinin', 'ACE baut es ab. Unter ACE-Hemmern steigt es an und kann Husten und Angioödem auslösen.'],
        aii: ['Angiotensin II', 'Der wirksame Stoff. Über AT₁-Rezeptoren verengt er Gefäße und setzt Aldosteron und ADH frei.'],
        aceh: ['ACE-Hemmer', 'Weniger Angiotensin II, mehr Bradykinin. Der Gefäßwiderstand sinkt. Beispiel: Captopril.'],
        sartan: ['Sartane', 'Blockieren den AT₁-Rezeptor. Angiotensin II entsteht weiter, wirkt dort aber nicht. Bradykinin wird normal abgebaut.'],
        gefaess: ['Vasokonstriktion', 'Der Widerstand steigt. In der Niere verengt Angiotensin II vor allem das Vas efferens und hält so die Filtration aufrecht. Deshalb sind ACE-Hemmer bei beidseitiger Nierenarterienstenose gefährlich.'],
        aldo: ['Aldosteron', 'Aus der Nebennierenrinde. Reize sind Angiotensin II und Hyperkaliämie. Bei autonomer Bildung (Conn-Syndrom) ist Renin erniedrigt.'],
        durst: ['Durst und ADH', 'Mehr Trinken und weniger Wasserausscheidung füllen das Volumen auf.'],
        niere: ['Wirkung am Sammelrohr', 'Aldosteron holt Na⁺ und Wasser zurück und scheidet K⁺ und H⁺ aus. Folgen im Überschuss: Hypertonie, Hypokaliämie, Alkalose.'],
        spiro: ['Spironolacton', 'Blockiert den Aldosteronrezeptor. Na⁺ geht verloren, K⁺ bleibt.']
      },
      q: 'PMC7152415 (RAAS), NIH StatPearls: Diuretika (NBK557838). Vas efferens und Conn-Syndrom: Fachwissen.' },

    { id: 'baro', t: 'Barorezeptorreflex', sub: 'Vom Blutdruckanstieg bis zur Gegenregulation', h: 470, start: 'rr',
      svg: () => box('rr', 180, 26, 150, 'Blutdruck steigt', 'k') + arr('sinus', [[140, 42], [140, 62], [90, 62], [90, 80]]) + arr('aorta', [[220, 42], [220, 62], [270, 62], [270, 80]]) +
        box('sinus', 90, 96, 150, 'Karotissinus') + box('aorta', 270, 96, 150, 'Aortenbogen') +
        arr('neun', [[90, 112], [90, 200], [118, 200]]) + arr('zehn', [[270, 112], [270, 200], [242, 200]]) +
        txt('neun', 98, 138, ['N. glosso-', 'pharyngeus (IX)']) + txt('zehn', 278, 146, 'N. vagus (X)') +
        box('nts', 180, 200, 122, ['Medulla:', 'Ncl. tr. solitarii']) +
        arr('vagus', [[140, 224], [140, 246], [90, 246], [90, 264]]) + arr('symp', [[220, 224], [220, 246], [270, 246], [270, 264]]) +
        box('vagus', 90, 280, 150, 'Vagus ↑') + box('symp', 270, 280, 150, 'Sympathikus ↓') +
        arr('hf', [[90, 296], [90, 334]]) + arr('gef', [[270, 296], [270, 325]]) +
        box('hf', 90, 350, 150, ['Herzfrequenz ↓']) + box('gef', 270, 350, 150, ['Gefäße weiter,', 'Kontraktilität ↓']) +
        arr('ziel', [[90, 366], [90, 412], [110, 412]]) + arr('ziel', [[270, 374], [270, 412], [250, 412]]) +
        box('ziel', 180, 412, 140, 'Blutdruck sinkt', 'z') + txt('fall', 180, 452, 'Bei Blutdruckabfall: alles umgekehrt', 'middle'),
      s: {
        rr: ['Blutdruckanstieg', 'Die Gefäßwand wird gedehnt. Die Barorezeptoren sind Dehnungsrezeptoren und feuern mit steigendem Druck häufiger.'],
        sinus: ['Karotissinus', 'Liegt am Abgang der A. carotis interna. Werden beide Aa. carotis communes abgeklemmt, meldet er Druckabfall, und der Blutdruck steigt.'],
        aorta: ['Aortenbogen', 'Zweiter Messort. Seine Afferenz läuft im N. vagus.'],
        neun: ['Afferenz IX', 'Vom Karotissinus über den Karotissinusnerv und den N. glossopharyngeus zur Medulla.'],
        zehn: ['Afferenz X', 'Vom Aortenbogen über den N. vagus zur Medulla, nicht über den N. phrenicus.'],
        nts: ['Umschaltung', 'Der Nucleus tractus solitarii in der Medulla oblongata aktiviert den Vagus und hemmt den Sympathikus.'],
        vagus: ['Vagus', 'Mehr Vagotonus wirkt in Sekunden auf den Sinusknoten.'],
        symp: ['Sympathikus', 'Weniger Sympathikotonus senkt Gefäßtonus, Frequenz und Kontraktilität.'],
        hf: ['Bradykardie', 'Die Herzfrequenz fällt und mit ihr das Herzzeitvolumen.'],
        gef: ['Vasodilatation', 'Arteriolen und Venen werden weiter, Widerstand und venöser Rückstrom sinken.'],
        ziel: ['Kurzzeitregler', 'Der Reflex puffert schnelle Schwankungen ab. Bei Dauerhypertonie verstellt er sich auf das höhere Niveau, langfristig regelt vor allem die Niere.'],
        fall: ['Blutdruckabfall', 'Zum Beispiel beim Aufstehen, bei Blutverlust oder beim Pressen: Die Rezeptoren feuern seltener, Vagus ↓ und Sympathikus ↑. Folge sind Tachykardie und Vasokonstriktion.']
      },
      q: 'NIH StatPearls: Baroreceptors (NBK538172). Valsalva und Langzeitregelung: Fachwissen.' },

    { id: 'synapse', t: 'Neuromuskuläre Synapse', sub: 'Übertragung und Angriffspunkte von Relaxanzien, Toxinen, Krankheiten', h: 552, start: 'rez',
      svg: () => feld(4, 4, 352, 170, 'Nervenendigung') + feld(4, 180, 352, 126, 'Synaptischer Spalt') + feld(4, 312, 352, 236, 'Muskel') +
        box('ap', 82, 52, 136, 'Aktionspotenzial') + arr('ap', [[82, 68], [82, 88]]) + box('ca', 82, 104, 136, 'Ca²⁺ strömt ein') + arr('ca', [[150, 104], [196, 104]]) + box('ves', 272, 104, 150, ['Vesikel setzen', 'Acetylcholin frei']) +
        box('lems', 82, 150, 136, 'LEMS, Mg²⁺', 'k') + arr('lems', [[82, 134], [82, 123]], { zu: true }) + box('botu', 272, 46, 136, 'Botulinumtoxin', 'k') + arr('botu', [[272, 62], [272, 77]], { zu: true }) +
        arr('ves', [[272, 128], [272, 215]]) + box('ach', 272, 230, 110, 'Acetylcholin') + arr('ache', [[217, 230], [166, 230]]) + box('ache', 90, 230, 150, ['Cholinesterase', 'spaltet ACh']) +
        box('neo', 90, 284, 120, 'Neostigmin', 'm') + arr('neo', [[90, 268], [90, 257]], { zu: true }) +
        arr('rez', [[272, 246], [272, 344]]) + box('rez', 272, 368, 150, ['nikotinischer', 'ACh-Rezeptor']) +
        box('ndmr', 82, 364, 136, ['Nicht depol.', 'Relaxanzien'], 'm') + arr('ndmr', [[150, 364], [194, 364]], { zu: true }) +
        box('mg', 82, 416, 136, 'Myasthenia gravis', 'k') + arr('mg', [[150, 416], [206, 416], [206, 395]], { zu: true }) +
        box('sch', 82, 460, 136, 'Succinylcholin', 'm') + arr('sch', [[150, 460], [220, 460], [220, 393]]) +
        arr('epp', [[292, 392], [292, 422]]) + box('epp', 292, 446, 120, ['Endplatten-', 'potenzial']) + arr('kontr', [[292, 470], [292, 490]]) + box('kontr', 292, 514, 120, ['Ca²⁺ aus dem', 'SR, Kontraktion'], 'z') +
        box('dant', 82, 514, 136, 'Dantrolen', 'm') + arr('dant', [[150, 514], [228, 514]], { zu: true }),
      s: {
        ap: ['Aktionspotenzial', 'Es läuft über Na⁺-Kanäle bis in die Nervenendigung. Tetrodotoxin und Lokalanästhetika blockieren diese Na⁺-Kanäle.'],
        ca: ['Calciumeinstrom', 'Die Depolarisation öffnet spannungsabhängige Ca²⁺-Kanäle. Das Ca²⁺ löst die Vesikelfusion aus.'],
        ves: ['Transmitterfreisetzung', 'Vesikel verschmelzen über SNARE-Proteine mit der Membran und schütten Acetylcholin in Paketen (Quanten) aus.'],
        lems: ['LEMS und Magnesium', 'Beim Lambert-Eaton-Syndrom richten sich Antikörper gegen die Ca²⁺-Kanäle. Magnesium und Aminoglykoside bremsen den Ca²⁺-Einstrom ebenfalls und verstärken Relaxanzien.'],
        botu: ['Botulinumtoxin', 'Spaltet SNARE-Proteine. Die Vesikel können nicht mehr fusionieren, das Aktionspotenzial selbst bleibt normal.'],
        ach: ['Acetylcholin', 'Der Transmitter, gebildet aus Cholin und Acetyl-CoA. Er diffundiert durch den Spalt zum Rezeptor.'],
        ache: ['Acetylcholinesterase', 'Sitzt an der postsynaptischen Membran und spaltet Acetylcholin sofort. Succinylcholin spaltet sie kaum, das macht die Pseudocholinesterase im Plasma.'],
        neo: ['Cholinesterasehemmer', 'Mehr Acetylcholin im Spalt verdrängt nicht depolarisierende Relaxanzien. An muskarinischen Rezeptoren drohen Bradykardie, Bronchokonstriktion und Speichelfluss.'],
        rez: ['Nikotinischer Rezeptor', 'Ionenkanal aus fünf Untereinheiten. Er öffnet erst, wenn zwei Moleküle Acetylcholin gebunden sind. Beim Gesunden sitzt er fast nur an der Endplatte.'],
        ndmr: ['Nicht depolarisierende Relaxanzien', 'Kompetitive Antagonisten: Sie besetzen den Rezeptor, ohne ihn zu öffnen. Die Reizantwort wird kleiner und ermüdet (Fading).'],
        mg: ['Myasthenia gravis', 'Antikörper gegen den Rezeptor. Weniger Rezeptoren heißt: empfindlich auf nicht depolarisierende Relaxanzien, eher unempfindlich auf Succinylcholin.'],
        sch: ['Succinylcholin', 'Agonist am Rezeptor. Es depolarisiert anhaltend, K⁺ tritt aus. Die Na⁺-Kanäle daneben bleiben inaktiviert, der Muskel ist schlaff.'],
        epp: ['Endplattenpotenzial', 'Durch den Rezeptor strömt vor allem Na⁺ ein. Erreicht das Potenzial die Schwelle, folgt ein Muskel-Aktionspotenzial.'],
        kontr: ['Kontraktion', 'Das Aktionspotenzial setzt über den Ryanodinrezeptor Ca²⁺ aus dem sarkoplasmatischen Retikulum (SR) frei.'],
        dant: ['Dantrolen', 'Bremst die Ca²⁺-Freisetzung über den Ryanodinrezeptor. Es wirkt im Muskel, nicht an der Endplatte.']
      },
      q: 'NIH StatPearls: Neuromuscular Transmission (NBK541133); zu Dantrolen PMC7183298. Magnesium, Aminoglykoside und Phase-I-Block: Fachwissen.' },

    { id: 'herzap', t: 'Aktionspotenzial des Herzens', sub: 'Phasen 0 bis 4, Antiarrhythmika, QT und Torsade', h: 478, start: 'p2',
      svg: () => `<text class="ft" x="8" y="75">+20 mV</text><text class="ft" x="8" y="267">−90 mV</text>` +
        linie('p4 k2', 'M10 246H86') + linie('p0 k1', 'M86 246L94 72') + linie('p1', 'M94 72Q98 100 112 100') + linie('p2 k4', 'M112 100Q190 100 214 122') + linie('p3 k3', 'M214 122C240 146 240 240 280 246') + linie('p4 k2', 'M280 246H350') +
        linie('tdp', 'M216 116C270 122 284 226 330 240', 'ge') +
        txt('p0 k1', 80, 142, ['Phase 0', 'Na⁺ ein'], 'end') + txt('p1', 104, 68, 'Phase 1: K⁺ aus') + txt('p2 k4', 110, 128, ['Phase 2', 'Ca²⁺ ein,', 'K⁺ aus']) + txt('p3 k3', 226, 196, ['Phase 3', 'K⁺ aus'], 'end') + txt('p4 k2', 350, 268, 'Phase 4: Ruhe', 'end') + txt('tdp', 262, 112, 'verlängert') + txt('', 356, 32, ['Klasse antippen: zeigt,', 'auf welche Phase', 'sie wirkt'], 'end') +
        box('k1', 92, 316, 166, ['Klasse I: Na⁺-Kanal', 'Lidocain, Chinidin'], 'm') + box('k2', 268, 316, 166, ['Klasse II: β-Blocker', 'Metoprolol'], 'm') +
        box('k3', 92, 374, 166, ['Klasse III: K⁺-Kanal', 'Amiodaron, Sotalol'], 'm') + box('k4', 268, 374, 166, ['Klasse IV: Ca²⁺-Kanal', 'Verapamil'], 'm') +
        box('tdp', 180, 438, 342, ['Aktionspotenzial verlängert, QT lang:', 'Nachdepolarisation, Torsade de pointes'], 'k'),
      s: {
        p0: ['Phase 0', 'Schneller Aufstrich durch Na⁺-Einstrom, wie an Nerv und Skelettmuskel. Im Sinus- und AV-Knoten macht das dagegen Ca²⁺.'],
        p1: ['Phase 1', 'Die Na⁺-Kanäle inaktivieren, K⁺ strömt kurz aus.'],
        p2: ['Phase 2: Plateau', 'Ca²⁺ strömt über L-Typ-Kanäle ein und hält dem K⁺-Ausstrom die Waage. Das verlängert das Aktionspotenzial und koppelt an die Kontraktion.'],
        p3: ['Phase 3', 'Die Ca²⁺-Kanäle schließen, K⁺ strömt aus. Die Zelle repolarisiert. Bis dahin sind die Na⁺-Kanäle inaktiviert (Refraktärzeit).'],
        p4: ['Phase 4', 'Ruhepotenzial um −90 mV, vom K⁺ bestimmt.'],
        k1: ['Klasse I', 'Blockiert Na⁺-Kanäle und macht den Aufstrich flacher. Ia (Chinidin) verlängert das Aktionspotenzial, Ib (Lidocain) verkürzt es, Ic (Flecainid) bremst die Leitung am stärksten.'],
        k2: ['Klasse II', 'β-Blocker bremsen Sinus- und AV-Knoten, dort wird Phase 4 flacher.'],
        k3: ['Klasse III', 'Blockiert K⁺-Kanäle und verlängert Phase 3. Amiodaron wirkt zusätzlich auf Na⁺- und Ca²⁺-Kanäle und auf β-Rezeptoren.'],
        k4: ['Klasse IV', 'Blockiert Ca²⁺-Kanäle vom L-Typ. Wirkt vor allem am AV-Knoten.'],
        tdp: ['Langes QT', 'Dauert die Repolarisation zu lange, können Nachdepolarisationen eine Torsade auslösen. Begünstigt durch Klasse Ia und III, Hypokaliämie und Hypomagnesiämie.']
      },
      q: 'NIH StatPearls: Antiarrhythmic Medications (NBK482322). Kurve schematisch. Torsade: Fachwissen.' },

    { id: 'nephron', t: 'Diuretika am Nephron', sub: 'Wer wo angreift und was mit K⁺ und Ca²⁺ passiert', h: 366, start: 'henle',
      svg: () => g('glom', '<circle class="li ro2" cx="32" cy="60" r="17"/>', 'a') + linie('prox', 'M52 60H112', 'ro') + linie('ab', 'M112 60V250A24 24 0 0 0 160 250V236', 'ro') + linie('henle', 'M160 236V60', 'ro') + linie('dist', 'M160 60H298', 'ro') + linie('sam', 'M298 60V300', 'ro') + arr('sam', [[298, 306], [298, 334]]) + `<text class="ft" x="298" y="354" text-anchor="middle">Urin</text>` +
        txt('prox', 78, 34, 'Proximal: 65 % Na⁺', 'middle') + txt('dist', 228, 34, 'Distal: NCC, 5–10 %', 'middle') + txt('henle', 134, 300, 'Henle-Schleife: 25 %', 'middle') + txt('sam', 290, 304, 'Sammelrohr', 'end') +
        box('acet', 53, 122, 98, 'Acetazolamid', 'm') + arr('acet', [[70, 107], [70, 70]], { zu: true }) + box('mannit', 42, 196, 66, 'Mannit', 'm') + arr('mannit', [[75, 196], [103, 196]], { zu: true }) +
        box('furo', 232, 186, 84, 'Furosemid', 'm') + arr('furo', [[190, 186], [169, 186]], { zu: true }) + txt('furo', 232, 220, 'NKCC2', 'middle') +
        box('thia', 232, 118, 84, 'Thiazide', 'm') + arr('thia', [[232, 102], [232, 70]], { zu: true }) +
        box('spiro', 226, 262, 106, ['Spironolacton,', 'Amilorid'], 'm') + arr('spiro', [[279, 262], [290, 262]], { zu: true }),
      s: {
        glom: ['Glomerulus', 'Hier wird filtriert. Mannit wird frei filtriert, im Tubulus aber nicht zurückgeholt.'],
        prox: ['Proximaler Tubulus', 'Holt den größten Teil von Na⁺, Wasser und Bikarbonat zurück.'],
        ab: ['Absteigender Schenkel', 'Durchlässig für Wasser. Hier und im proximalen Tubulus hält Mannit osmotisch Wasser fest.'],
        henle: ['Aufsteigender Schenkel', 'NKCC2 transportiert Na⁺, K⁺ und 2 Cl⁻ zurück, etwa 25 % des filtrierten Na⁺. Der Schenkel ist wasserdicht.'],
        dist: ['Distaler Tubulus', 'NCC transportiert Na⁺ und Cl⁻ zurück, etwa 5 bis 10 % des filtrierten Na⁺.'],
        sam: ['Sammelrohr', 'Unter Aldosteron holt der Kanal ENaC etwa 3 % des filtrierten Na⁺ zurück, im Tausch geht K⁺ verloren. ADH regelt das Wasser.'],
        acet: ['Acetazolamid', 'Hemmt die Carboanhydrase. Bikarbonat geht verloren, es entsteht eine metabolische Azidose.'],
        mannit: ['Mannit', 'Osmotisches Diuretikum. Es erhöht die Plasmaosmolarität, zieht Wasser aus den Zellen und bleibt danach im Tubulus.'],
        furo: ['Schleifendiuretika', 'Hemmen NKCC2 und wirken am stärksten. K⁺ und Ca²⁺ gehen verloren.'],
        thia: ['Thiazide', 'Hemmen NCC. K⁺ und Na⁺ gehen verloren, Ca²⁺ wird dagegen zurückgehalten.'],
        spiro: ['Kaliumsparer', 'Spironolacton blockiert den Aldosteronrezeptor, Amilorid den Kanal ENaC. K⁺ bleibt im Körper.']
      },
      q: 'NIH StatPearls: Diuretika (NBK557838). Schema, nicht maßstabsgetreu.' },

    { id: 'mh', t: 'Maligne Hyperthermie', sub: 'Vom Trigger über den Ryanodinrezeptor zur Krise', h: 440, start: 'ryr',
      svg: () => box('trigger', 180, 34, 250, ['Volatile Anästhetika,', 'Succinylcholin'], 'm') + arr('trigger', [[180, 58], [180, 84]]) +
        box('ryr', 180, 108, 160, ['Defekter Ryanodin-', 'rezeptor (RYR1)'], 'k') + arr('ca', [[180, 132], [180, 180]]) + box('ca', 180, 204, 190, ['Ca²⁺ strömt ungebremst', 'aus dem SR']) +
        box('dant', 48, 108, 80, 'Dantrolen', 'm') + arr('dant', [[48, 124], [48, 156], [172, 156]], { zu: true }) +
        arr('rigor', [[130, 228], [130, 250], [90, 250], [90, 274]]) + arr('stoff', [[230, 228], [230, 250], [270, 250], [270, 274]]) +
        box('rigor', 90, 298, 160, ['Dauerkontraktion,', 'Rigor']) + box('stoff', 270, 298, 160, ['Stoffwechsel und', 'ATP-Verbrauch ↑↑']) +
        arr('rhabdo', [[90, 322], [90, 354]]) + arr('zeichen', [[270, 322], [270, 354]]) +
        box('rhabdo', 90, 386, 160, ['Rhabdomyolyse:', 'K⁺, CK,', 'Myoglobin ↑'], 'z') + box('zeichen', 270, 386, 160, ['CO₂ ↑, Laktat ↑,', 'Tachykardie,', 'Temperatur ↑'], 'z'),
      s: {
        trigger: ['Trigger', 'Volatile Anästhetika und Succinylcholin. Propofol, Opioide, nicht depolarisierende Relaxanzien, Lachgas und Lokalanästhetika sind keine Trigger.'],
        ryr: ['Ryanodinrezeptor', 'Ca²⁺-Kanal des sarkoplasmatischen Retikulums (SR) im Skelettmuskel. Meist ist sein Gen RYR1 verändert, selten das des Dihydropyridinrezeptors. Eng verwandt: Central Core Disease.'],
        ca: ['Calcium', 'Zu viel freies Ca²⁺ im Zytosol. Die Pumpen arbeiten dagegen an und verbrauchen massenhaft ATP.'],
        dant: ['Dantrolen', 'Bremst die Ca²⁺-Freisetzung am Ryanodinrezeptor. Es wirkt im Muskel, nicht an der Endplatte.'],
        rigor: ['Rigor', 'Das Ca²⁺ hält die Muskeln kontrahiert. Ein Masseterspasmus kann das erste Zeichen sein, beweist die Diagnose aber nicht.'],
        stoff: ['Hypermetabolismus', 'O₂-Verbrauch und CO₂-Produktion steigen steil an, der Muskel arbeitet zunehmend anaerob.'],
        zeichen: ['Frühe Zeichen', 'Das etCO₂ steigt trotz mehr Ventilation, dazu Tachykardie und Azidose. Die Temperatur steigt oft erst später.'],
        rhabdo: ['Muskelzerfall', 'Hyperkaliämie mit Rhythmusstörungen, CK-Anstieg, Myoglobinurie mit drohendem Nierenversagen.']
      },
      q: 'PMC7183298 (MH, RYR1, Dantrolen). Reihenfolge der Zeichen: Fachwissen.' },

    { id: 'haem', t: 'Hämsynthese und Porphyrien', sub: 'Acht Enzyme und welcher Defekt welche Porphyrie macht', h: 560, start: 'hmbs',
      svg: () => {
        const y = i => 58 + i * 58, st = (i, k, t, c) => box(k, 92, y(i), 168, t, c), en = (i, k, t) => arr(k, [[56, y(i) + 16], [56, y(i + 1) - 15]]) + txt(k, 68, y(i) + 34, t);
        return feld(4, 4, 352, 86, 'Mitochondrium') + feld(4, 96, 352, 268, 'Zytosol', 292) + feld(4, 370, 352, 186, 'Mitochondrium', 252, 546) +
          box('start', 92, 44, 168, 'Glycin, Succinyl-CoA') + arr('alas', [[56, 60], [56, 101]]) + txt('alas', 68, 80, 'ALA-Synthase') + box('brems', 284, 66, 128, 'Häm, Glukose', 'z') + arr('brems', [[220, 75], [170, 75]], { zu: true }) +
          st(1, 'vor', 'δ-Aminolävulinat') + en(1, 'alad', 'ALA-Dehydratase') + st(2, 'vor', 'Porphobilinogen') + en(2, 'hmbs', 'PBG-Desaminase') + st(3, 'hmb', 'Hydroxymethylbilan') + en(3, 'uros', 'Synthase') + st(4, 'uro', 'Uroporphyrinogen III') + en(4, 'urod', 'Decarboxylase') + st(5, 'kopro', 'Koproporphyrinogen') + en(5, 'cpox', 'Oxidase') + st(6, 'proto', 'Protoporphyrinogen') + en(6, 'ppox', 'Oxidase') + st(7, 'pp', 'Protoporphyrin IX') + arr('fech', [[56, 480], [56, 518]]) + txt('fech', 68, 502, 'Ferrochelatase, Fe²⁺') + box('haem', 92, 534, 168, 'Häm', 'z') +
          [['aip', 2, ['Akute intermitt.', 'Porphyrie'], 1], ['pct', 4, ['Porphyria', 'cutanea tarda']], ['hcp', 5, ['Koproporphyrie', '(akut)'], 1], ['vp', 6, ['Porphyria', 'variegata (akut)'], 1]].map(([k, i, t]) => box(k, 288, y(i) + 29, 120, t, 'k') + arr(k, [[228, y(i) + 29], [k === 'hcp' || k === 'vp' ? 128 : k === 'pct' ? 172 : 190, y(i) + 29]], { zu: true })).join('') + box('epp', 288, 506, 120, 'EPP', 'k') + arr('epp', [[228, 498], [214, 498]], { zu: true });
      },
      s: {
        start: ['Start', 'Glycin und Succinyl-CoA. Die ersten und die letzten Schritte laufen im Mitochondrium, vier Schritte im Zytosol.'],
        alas: ['ALA-Synthase', 'Geschwindigkeitsbestimmend. In der Leber wird das Enzym (ALAS1) durch Induktoren wie Barbiturate, durch Fasten und durch Hormone hochgefahren.'],
        brems: ['Bremse', 'Häm hemmt die ALA-Synthase der Leber, Glukose senkt ihre Bildung. Darauf beruht die Therapie des Schubs mit Hämarginat und Glukose.'],
        vor: ['Vorstufen', 'δ-Aminolävulinsäure (ALA) und Porphobilinogen (PBG) stauen sich bei akuten Porphyrien an. Beide sind Porphyrinvorläufer, noch keine Porphyrine.'],
        alad: ['ALA-Dehydratase', 'Verbindet zwei ALA zu Porphobilinogen. Blei hemmt dieses Enzym. Ein angeborener Defekt ist extrem selten.'],
        hmbs: ['PBG-Desaminase', 'Drittes Enzym, auch HMB-Synthase. Bei der akuten intermittierenden Porphyrie arbeitet es nur etwa zur Hälfte.'],
        aip: ['Akute intermittierende Porphyrie', 'Angeboren, autosomal-dominant. Wird die ALA-Synthase hochgefahren, stauen sich ALA und PBG: Bauchschmerz, periphere und autonome Neuropathie, Psychose, Hyponatriämie.'],
        hmb: ['Hydroxymethylbilan', 'Vier PBG in einer Kette.'],
        uros: ['Uroporphyrinogen-III-Synthase', 'Schließt die Kette zum Ring.'],
        uro: ['Uroporphyrinogen III', 'Der erste Ring des Weges. Ab hier entstehen bei Stau lichtempfindliche Porphyrine.'],
        urod: ['Uroporphyrinogen-Decarboxylase', 'Ist sie zu schwach, entsteht die Porphyria cutanea tarda.'],
        pct: ['Porphyria cutanea tarda', 'Betrifft die Haut, macht keine akuten Schübe. Oft erworben, begünstigt durch Alkohol, Eisen und Hepatitis C.'],
        kopro: ['Koproporphyrinogen III', 'Geht zurück ins Mitochondrium.'],
        cpox: ['Koproporphyrinogen-Oxidase', 'Defekt bei der hereditären Koproporphyrie.'],
        hcp: ['Hereditäre Koproporphyrie', 'Akute Porphyrie: Schübe wie bei der akuten intermittierenden, dazu möglich Hautzeichen.'],
        proto: ['Protoporphyrinogen IX', 'Vorletzte Vorstufe.'],
        ppox: ['Protoporphyrinogen-Oxidase', 'Defekt bei der Porphyria variegata.'],
        vp: ['Porphyria variegata', 'Akute Porphyrie mit Schüben und Hautzeichen.'],
        pp: ['Protoporphyrin IX', 'Fertiger Ring, noch ohne Eisen.'],
        fech: ['Ferrochelatase', 'Setzt Fe²⁺ in den Ring ein.'],
        epp: ['Erythropoetische Protoporphyrie', 'Defekt der Ferrochelatase. Betrifft die Haut, macht keine akuten Schübe.'],
        haem: ['Häm', 'Für Hämoglobin, Myoglobin und die Cytochrome P450. Fehlt es in der Leber, fällt die Bremse der ALA-Synthase weg.']
      },
      q: 'PMC7140478 und PMC7252266 (Hämsynthese, Porphyrien), PMC7586882 (akute hepatische Porphyrien). Klinische Zeichen, Blei und Auslöser der Porphyria cutanea tarda: Fachwissen.' },

    { id: 'volumina', t: 'Lungenvolumina', sub: 'Vier Volumina, vier Kapazitäten, was die FRC senkt', h: 428, start: 'frc',
      svg: () => {
        const r = (k, x, y, w, h, t, c = 'b') => g(k, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>` + t.map((s, i) => `<text x="${x + w / 2}" y="${y + h / 2 - (t.length - 1) * 8 + i * 16 + 5}" text-anchor="middle">${s}</text>`).join(''), c);
        return `<text class="ft" x="62" y="18" text-anchor="middle">Volumina</text><text class="ft" x="240" y="18" text-anchor="middle">Kapazitäten</text>` +
          r('irv', 6, 28, 112, 120, ['IRV', '2500 ml']) + r('vt', 6, 150, 112, 26, ['VT 500 ml']) + r('erv', 6, 178, 112, 72, ['ERV', '1500 ml']) + r('rv', 6, 252, 112, 72, ['RV', '1500 ml']) +
          r('ic', 128, 28, 72, 148, ['IC', '3000 ml'], 'z') + r('frc', 128, 178, 72, 146, ['FRC', '3000 ml'], 'z') + r('vc', 206, 28, 72, 222, ['VC', '4500 ml'], 'z') + r('tlc', 284, 28, 72, 296, ['TLC', '6000 ml'], 'z') +
          arr('senkt', [[164, 366], [164, 330]]) + box('senkt', 180, 394, 320, ['FRC sinkt: Rückenlage, Narkose,', 'Adipositas, Schwangerschaft'], 'k');
      },
      s: {
        irv: ['Inspiratorisches Reservevolumen', 'Was nach normaler Einatmung noch zusätzlich hineinpasst.'],
        vt: ['Tidalvolumen', 'Ein normaler Atemzug, etwa 7 ml/kg.'],
        erv: ['Exspiratorisches Reservevolumen', 'Was sich nach normaler Ausatmung noch ausatmen lässt.'],
        rv: ['Residualvolumen', 'Bleibt nach maximaler Ausatmung in der Lunge. Ein Spirometer kann es nicht messen, nötig sind Heliumverdünnung oder Body-Plethysmografie. Im Alter und bei COPD nimmt es zu.'],
        ic: ['Inspiratorische Kapazität', 'VT + IRV.'],
        frc: ['Funktionelle Residualkapazität', 'ERV + RV, also das Volumen nach normaler Ausatmung. Sie ist der O₂-Speicher bei Apnoe. Spirometrisch nicht messbar, weil das RV darin steckt. Bei COPD ist sie durch Air Trapping erhöht.'],
        vc: ['Vitalkapazität', 'ERV + VT + IRV, spirometrisch messbar.'],
        tlc: ['Totalkapazität', 'Alle vier Volumina zusammen. Auch sie enthält das RV.'],
        senkt: ['FRC sinkt', 'In Rückenlage und durch die Narkose jeweils um etwa 20 %. Fällt die FRC unter die Closing Capacity, schließen kleine Atemwege schon bei normaler Atmung. PEEP hebt die FRC.']
      },
      q: 'LITFL Part One: Volumes and Capacities. Richtwerte für Erwachsene. Adipositas, Schwangerschaft, Alter und COPD: Fachwissen.' },

    { id: 'plexus', t: 'Plexus brachialis', sub: 'Wurzeln, Trunci, Faszikel, Nerven und ihre Reizantwort', h: 312, start: 'post',
      svg: () => `<text class="ft" x="28" y="16" text-anchor="middle">Wurzel</text><text class="ft" x="112" y="16" text-anchor="middle">Truncus</text><text class="ft" x="206" y="16" text-anchor="middle">Fasciculus</text><text class="ft" x="308" y="16" text-anchor="middle">Nerv</text>` +
        linie('sup', 'M46 48L78 74M46 100L78 78') + linie('mit', 'M46 168H78') + linie('inf', 'M46 236L78 260M46 288L78 264') +
        linie('lat', 'M146 74H168M146 164L168 80') + linie('med', 'M146 262H168') + linie('post', 'M146 78L168 162M146 168H168M146 258L168 172') +
        linie('mc', 'M244 74L264 50') + linie('medn', 'M244 78L264 108M244 258L264 116') + linie('ax', 'M244 164H264') + linie('rad', 'M244 170L264 222') + linie('uln', 'M244 264L264 284') +
        ['C5', 'C6', 'C7', 'C8', 'Th1'].map((w, i) => box(['sup', 'sup', 'mit', 'inf', 'inf'][i], 28, [48, 100, 168, 236, 288][i], 40, w)).join('') +
        box('sup', 112, 76, 68, 'superior') + box('mit', 112, 168, 68, 'medius') + box('inf', 112, 262, 68, 'inferior') +
        box('lat', 206, 76, 76, 'lateralis') + box('post', 206, 168, 76, 'posterior') + box('med', 206, 262, 76, 'medialis') +
        box('mc', 310, 50, 92, ['N. musculo-', 'cutaneus'], 'z') + box('medn', 310, 112, 92, 'N. medianus', 'z') + box('ax', 310, 164, 92, 'N. axillaris', 'z') + box('rad', 310, 222, 92, 'N. radialis', 'z') + box('uln', 310, 284, 92, 'N. ulnaris', 'z'),
      s: {
        sup: ['Truncus superior', 'Aus C5 und C6. Liegt interskalenär oben und wird beim interskalenären Block sicher erreicht.'],
        mit: ['Truncus medius', 'Setzt C7 allein fort.'],
        inf: ['Truncus inferior', 'Aus C8 und Th1. Beim interskalenären Block bleibt er oft ausgespart, damit auch der N. ulnaris.'],
        lat: ['Fasciculus lateralis', 'Vordere Anteile von Truncus superior und medius (C5 bis C7).'],
        post: ['Fasciculus posterior', 'Hintere Anteile aller drei Trunci. Aus ihm gehen N. axillaris und N. radialis hervor.'],
        med: ['Fasciculus medialis', 'Vorderer Anteil des Truncus inferior (C8 und Th1).'],
        mc: ['N. musculocutaneus (C5 bis C7)', 'Beugt den Ellenbogen (M. biceps brachii, M. brachialis). Sensibel: radialer Unterarm.'],
        medn: ['N. medianus (C5 bis Th1)', 'Entsteht aus Fasciculus lateralis und medialis. Reizantwort: Beugung von Handgelenk und Fingern, Pronation.'],
        ax: ['N. axillaris (C5, C6)', 'Entspringt aus dem Fasciculus posterior, verlässt ihn aber früh. Hebt den Arm seitlich (M. deltoideus).'],
        rad: ['N. radialis (C5 bis Th1)', 'Aus dem Fasciculus posterior. Streckt Ellenbogen, Handgelenk und Finger.'],
        uln: ['N. ulnaris (C8, Th1)', 'Aus dem Fasciculus medialis. Reizantwort: Adduktion des Daumens, Beugung von Ring- und Kleinfinger.']
      },
      q: 'NIH StatPearls (NBK500016), Elsevier Complete Anatomy (Plexus brachialis). Reizantworten und Blockaden: Fachwissen.' },
    { id: 'adren', t: 'Adrenerge Synapse', sub: 'Freisetzung, Wiederaufnahme, α- und β-Rezeptoren mit ihren Medikamenten', h: 668, start: 'na',
      svg: () => feld(4, 4, 352, 206, 'Sympathische Nervenendigung', 14, 22) +
        box('synth', 122, 50, 166, 'Tyrosin → Dopamin') + arr('synth', [[122, 66], [122, 90]]) + box('ves', 122, 114, 126, ['Vesikel mit', 'Noradrenalin']) +
        arr('frei', [[122, 138], [122, 234]]) + box('ephedrin', 50, 182, 80, 'Ephedrin', 'm') + arr('ephedrin', [[90, 182], [115, 182]]) +
        box('a2', 206, 182, 44, 'α₂') + arr('a2', [[184, 182], [130, 182]], { zu: true }) + arr('a2', [[186, 243], [206, 243], [206, 198]]) +
        box('na', 122, 250, 126, 'Noradrenalin') + arr('net', [[186, 258], [246, 258], [246, 130]]) + arr('net', [[222, 114], [186, 114]]) + txt('net', 254, 226, ['Wieder-', 'aufnahme']) +
        box('mao', 284, 114, 124, 'MAO: Abbau') + box('maoh', 284, 50, 124, 'MAO-Hemmer', 'm') + arr('maoh', [[284, 66], [284, 97]], { zu: true }) +
        box('tca', 314, 176, 78, ['Kokain,', 'TCA'], 'm') + arr('tca', [[275, 176], [254, 176]], { zu: true }) + txt('comt', 254, 270, 'Rest: COMT') +
        arr('na', [[122, 266], [122, 300], [62, 300], [62, 338]]) + arr('na', [[122, 300], [170, 300], [170, 338]]) +
        box('adr', 298, 300, 100, 'Adrenalin') + arr('adr', [[298, 316], [298, 338]]) + arr('adr', [[248, 300], [192, 300], [192, 338]]) +
        box('a1', 62, 354, 112, 'α₁') + box('b1', 180, 354, 112, 'β₁') + box('b2', 298, 354, 112, 'β₂') +
        arr('a1', [[62, 370], [62, 390]]) + arr('b1', [[180, 370], [180, 390]]) + arr('b2', [[298, 370], [298, 390]]) +
        box('a1', 62, 422, 112, ['Gefäße eng,', 'Pupille weit,', 'Darm schlaff'], 'z') + box('b1', 180, 422, 112, ['Frequenz ↑,', 'Kontrakti-', 'lität ↑'], 'z') + box('b2', 298, 422, 112, ['Bronchien und', 'Gefäße weit,', 'K⁺ in die Zelle'], 'z') +
        '<text class="ft" x="6" y="476">Stimulieren</text>' + box('phenyl', 62, 508, 112, 'Phenylephrin', 'm') + box('dobu', 180, 508, 112, 'Dobutamin', 'm') + box('b2ago', 298, 508, 112, ['Fenoterol,', 'Dopexamin'], 'm') +
        '<text class="ft" x="6" y="550">Blockieren</text>' + box('ablock', 62, 590, 112, ['Prazosin,', 'Urapidil,', 'Phentolamin'], 'm') + box('bblock', 239, 590, 230, ['Propranolol', '(β₁ und β₂, kein α)'], 'm') +
        box('labeta', 180, 646, 348, 'Labetalol: α₁, β₁ und β₂', 'm'),
      s: {
        synth: ['Synthese', 'Tyrosin wird über DOPA zu Dopamin und im Vesikel zu Noradrenalin.'],
        ves: ['Vesikel', 'Hier liegt Noradrenalin gespeichert, bis ein Aktionspotenzial es freisetzt.'],
        frei: ['Freisetzung', 'Das Aktionspotenzial lässt Ca²⁺ einströmen, Vesikel geben Noradrenalin in den Spalt ab.'],
        na: ['Noradrenalin', 'Wirkt an α₁, α₂ und β₁, kaum an β₂. Der Blutdruck steigt, die Frequenz sinkt meist reflektorisch über die Barorezeptoren.'],
        a2: ['α₂, präsynaptisch', 'Bremst die weitere Freisetzung. Clonidin und Dexmedetomidin stimulieren α₂, vor allem im Hirnstamm: Sympathikotonus und Blutdruck fallen. Als schneller Bolus i.v. verengt Clonidin zuerst periphere Gefäße, der Blutdruck steigt kurz.'],
        net: ['Wiederaufnahme', 'Beendet die Wirkung zum größten Teil. Noradrenalin kommt zurück in die Nervenendigung und wieder ins Vesikel.'],
        mao: ['MAO', 'Baut Noradrenalin in der Nervenendigung ab, soweit es nicht im Vesikel liegt.'],
        comt: ['COMT', 'Baut Katecholamine außerhalb der Nervenendigung ab, vor allem in Leber und Niere.'],
        ephedrin: ['Indirekte Sympathomimetika', 'Ephedrin setzt Noradrenalin aus den Vesikeln frei und wirkt zusätzlich direkt. Mit MAO-Hemmern oder trizyklischen Antidepressiva kann der Blutdruck gefährlich steigen. Dann besser direkt wirkende Mittel, vorsichtig titriert.'],
        tca: ['Kokain und Trizyklika', 'Hemmen die Wiederaufnahme. Mehr Noradrenalin bleibt im Spalt, indirekte Sympathomimetika wirken verstärkt.'],
        maoh: ['MAO-Hemmer', 'In der Nervenendigung sammelt sich Noradrenalin, das indirekte Sympathomimetika freisetzen. Tranylcypromin und Phenelzin hemmen MAO-A und MAO-B irreversibel, Moclobemid nur MAO-A und reversibel.'],
        adr: ['Adrenalin', 'Wirkt an α und β. Niedrig dosiert überwiegt β: Frequenz und Schlagvolumen steigen, der diastolische Druck fällt, der Pulsdruck wird größer. Hoch dosiert überwiegt α₁.'],
        a1: ['α₁-Rezeptor', 'Verengt Arteriolen und Venen und erweitert die Pupille über den M. dilatator pupillae. Am Darm erschlafft die Muskulatur.'],
        b1: ['β₁-Rezeptor', 'Am Herzen: Frequenz, Kontraktilität und AV-Überleitung nehmen zu. In der Niere steigt die Reninfreisetzung.'],
        b2: ['β₂-Rezeptor', 'Erschlafft glatte Muskulatur: Bronchien, Uterus, Gefäße im Muskel und Ziliarkörper. Die Na⁺/K⁺-Pumpe zieht Kalium in die Zelle, der Serumspiegel fällt.'],
        phenyl: ['Phenylephrin', 'Fast reiner α₁-Agonist: Vasokonstriktion, die Frequenz sinkt reflektorisch.'],
        dobu: ['Dobutamin', 'Überwiegend β₁: mehr Kontraktilität. Es setzt kein Noradrenalin frei und wirkt nicht an Dopaminrezeptoren.'],
        b2ago: ['β₂-Agonisten', 'Fenoterol, Terbutalin und Salbutamol sind relativ β₂-selektiv. Dopexamin wirkt an β₂- und Dopaminrezeptoren. Isoprenalin stimuliert β₁ und β₂.'],
        ablock: ['α-Blocker', 'Prazosin und Urapidil blockieren α₁. Phentolamin (kurz) und Phenoxibenzamin (irreversibel) blockieren α₁ und α₂. Ohne α₂-Bremse wird mehr Noradrenalin frei, daher die Tachykardie.'],
        bblock: ['β-Blocker', 'Propranolol blockiert β₁ und β₂, aber nicht α. Metoprolol und Esmolol sind relativ β₁-selektiv.'],
        labeta: ['Labetalol', 'Blockiert α₁ und nichtselektiv β, aber nicht das präsynaptische α₂. Die β-Blockade überwiegt.']
      },
      q: 'Synapse und Rezeptoren: PMC3522494. Einzelne Medikamente: Fachwissen.' },
    { id: 'schock', t: 'Schockformen', sub: 'Was primär ausfällt und wie ZVD, PCWP, HZV, SVR und SvO₂ aussehen', h: 452, start: 'hypo',
      svg: () => { const X = [46, 135, 224, 313], z = (k, y, n, u, w) => g(k, `<rect x="4" y="${y}" width="352" height="54" rx="8"/><text x="12" y="${y + 23}">${n}</text><text class="ft" x="12" y="${y + 42}">${u}</text>` + w.map((t, i) => `<text class="pf${t === '↑' ? ' au' : t === '↓' ? ' ab' : ''}" x="${148 + i * 46}" y="${y + 34}" text-anchor="middle">${t}</text>`).join(''), 'r');
        return ['Volumen', 'Pumpe', 'Strombahn', 'Gefäßtonus'].map((t, i) => box(['hypo', 'kardio', 'obstr', 'distr'][i], X[i], 24, 82, t, 'z')).join('') + X.slice(1).map((x, i) => arr(['hypo', 'kardio', 'obstr'][i], [[X[i] + 41, 24], [x - 41, 24]])).join('') +
          ['Hypovoläm', 'Kardiogen', 'Obstruktiv', 'Distributiv'].map((t, i) => { const k = ['hypo', 'kardio', 'obstr', 'distr'][i]; return box(k, X[i], 88, 84, t, 'k') + arr(k, [[X[i], 72], [X[i], 47]], { zu: true }); }).join('') +
          [['zvd', 'ZVD'], ['pcwp', 'PCWP'], ['hzv', 'HZV'], ['svr', 'SVR'], ['svo2', 'SvO₂']].map(([k, t], i) => txt(k, 148 + i * 46, 140, t, 'middle')).join('') +
          z('hypo', 152, 'Hypovoläm', 'Blutung', ['↓', '↓', '↓', '↑', '↓']) + z('kardio', 212, 'Kardiogen', 'Linksversagen', ['n/↑', '↑', '↓', '↑', '↓']) + z('obstr', 272, 'Obstruktiv', 'Lungenembolie', ['↑', 'n/↓', '↓', '↑', '↓']) + z('tamp', 332, 'Obstruktiv', 'Tamponade', ['↑', '↑', '↓', '↑', '↓']) + z('distr', 392, 'Distributiv', 'Sepsis', ['n/↓', 'n/↓', '↑', '↓', '↑']); },
      s: {
        hypo: ['Hypovolämer Schock', 'Volumen fehlt: Alle Füllungsdrücke und das HZV sinken. Der Körper verengt die Gefäße (SVR ↑) und schöpft mehr O₂ aus, deshalb fällt die SvO₂.'],
        kardio: ['Kardiogener Schock', 'Der linke Ventrikel wirft zu wenig aus. Davor staut es sich: PCWP ↑, Lungenödem. Der ZVD ist beim reinen Linksversagen oft normal und steigt, wenn das rechte Herz mit versagt.'],
        obstr: ['Obstruktiv: Lungenembolie', 'Der rechte Ventrikel kommt nicht gegen den Widerstand an: ZVD ↑, gestaute Halsvenen. Links kommt wenig an, der PCWP ist normal oder niedrig.'],
        tamp: ['Obstruktiv: Tamponade', 'Das Herz kann sich nicht füllen. ZVD und PCWP steigen und gleichen sich an. Beim Spannungspneumothorax steigt ebenfalls der ZVD.'],
        distr: ['Distributiver Schock', 'Die Gefäße sind weit: SVR ↓. Nach Volumengabe ist das HZV meist erhöht oder normal. Die SvO₂ ist hoch, weil Gewebe den Sauerstoff schlecht nutzt, die O₂-Aufnahme steigt nicht.'],
        zvd: ['ZVD', 'Füllungsdruck vor dem rechten Herzen. Hoch bei Rechtsherzversagen, Lungenembolie, Tamponade und Überinfusion, niedrig bei Volumenmangel.'],
        pcwp: ['PCWP', 'Füllungsdruck vor dem linken Herzen. Er trennt Linksversagen (hoch) von Lungenembolie und Volumenmangel (normal bis niedrig).'],
        hzv: ['HZV', 'Außer beim distributiven Schock ist es immer erniedrigt.'],
        svr: ['SVR', 'Außer beim distributiven Schock steigt der Widerstand, um den Perfusionsdruck zu halten.'],
        svo2: ['SvO₂', 'Fällt bei niedrigem HZV, weil mehr O₂ ausgeschöpft wird: Die arteriovenöse O₂-Differenz steigt. In der Sepsis kann sie trotz Gewebehypoxie hoch sein.']
      },
      q: 'Tabelle der Schockformen: PMC10606987; Lungenembolie: PMC2774585. n: normal. Gezeigt ist der typische Befund, Mischformen sind häufig.' },
    { id: 'west', t: 'West-Zonen und Seitenlage', sub: 'Wer die Kapillare zudrückt und wohin die Luft geht', h: 640, start: 'z2',
      svg: () => { const alv = (k, y, r, d) => g(k, `<circle class="alv" cx="70" cy="${y}" r="${r}"/><path class="gef" d="${d}"/>`, 'a'), bar = (k, x, y, l, c) => linie(k, `M${x} ${y}h${l}`, c);
        const seite = (k, x, t, v1, q1, v2, q2) => `<text class="ft" x="${x}" y="446">${t}</text>` + g(k, `<rect class="lu" x="${x}" y="456" width="168" height="62" rx="18"/><rect class="lu" x="${x}" y="526" width="168" height="62" rx="18"/>`, 'a') + txt(k, x + 12, 474, 'obere Lunge') + txt(k, x + 12, 544, 'untere Lunge') + [[488, v1, q1], [558, v2, q2]].map(([y, v, q]) => bar(k, x + 30, y - 1, v, 'vb') + bar(k, x + 30, y + 15, q, 'qb') + `<text class="ft" x="${x + 12}" y="${y + 4}">V</text><text class="ft" x="${x + 12}" y="${y + 20}">Q</text>`).join('');
        return `<path class="lung" d="M74 8C44 14 12 90 8 196C6 262 20 276 60 272C100 268 128 276 130 236C134 120 116 20 74 8Z"/><path class="feld0" d="M26 94H352M10 184H352"/>` +
          alv('z1', 50, 20, 'M30 77H110M30 80H110') + alv('z2', 128, 17, 'M24 150C60 150 80 161 112 161M24 172C60 172 80 165 112 165') + alv('z3', 212, 15, 'M20 234H118M20 256H118') +
          txt('z1', 142, 32, ['Zone 1: V/Q > 1', 'Alveole > Arterie > Vene', 'Kapillare zu: Totraum']) + txt('z2', 142, 118, ['Zone 2: V/Q ≈ 1', 'Arterie > Alveole > Vene', 'Fluss pulsiert']) + txt('z3', 142, 206, ['Zone 3: V/Q < 1', 'Arterie > Vene > Alveole', 'Kapillare offen']) + txt('pcwp', 142, 260, 'PCWP nur hier verlässlich') +
          box('schock', 92, 310, 168, ['Schock, hoher PEEP:', 'Zone 1 wächst'], 'k') + box('pap', 268, 310, 168, ['PAP steigt:', 'Zone 1 schrumpft'], 'z') +
          box('pleura', 180, 384, 344, ['Lungenspitze: Pleuradruck negativer, Alveolen', 'vorgedehnt, wenig Belüftung, pO₂ hoch']) +
          seite('wach', 6, 'Seitenlage, wach', 60, 50, 95, 115) + seite('narkose', 186, 'Seitenlage, Narkose', 95, 50, 60, 115) +
          txt('wach', 90, 610, ['V und Q passen', 'zusammen'], 'middle') + txt('narkose', 270, 610, ['unten Shunt,', 'oben Totraum'], 'middle'); },
      s: {
        z1: ['Zone 1', 'Der Alveolardruck übersteigt den arteriellen Druck und drückt die Kapillare zu. Belüftet, aber nicht durchblutet: Totraum. Beim Gesunden unter Spontanatmung fehlt sie praktisch.'],
        z2: ['Zone 2', 'Der arterielle Druck übersteigt den Alveolardruck, der venöse nicht. Der Fluss hängt an der Differenz Arterie minus Alveole. Belüftung und Durchblutung passen am besten zusammen.'],
        z3: ['Zone 3', 'An der Basis sind Durchblutung und Belüftung am größten, die Durchblutung nimmt aber stärker zu. V/Q liegt unter 1, der relative Shunt nimmt zu.'],
        pcwp: ['PCWP und Zone 3', 'Nur in Zone 3 besteht eine offene Blutsäule von der Katheterspitze bis zum linken Vorhof. Sonst misst der Katheter den Alveolardruck mit.'],
        schock: ['Zone 1 wächst', 'Im Schock sinkt der pulmonalarterielle Druck, bei hohem PEEP steigt der Alveolardruck. Beides vergrößert den Totraum.'],
        pap: ['PAP steigt', 'Der höhere pulmonalarterielle Druck öffnet Kapillaren an der Spitze, Zone 1 wird kleiner.'],
        pleura: ['Spitze gegen Basis', 'Oben ist der Pleuradruck negativer, die Alveolen sind vorgedehnt und dehnen sich beim Einatmen weniger. Weil dort noch weniger Blut als Luft ankommt, bleibt der pO₂ hoch und der pCO₂ niedrig.'],
        wach: ['Seitenlage, wach', 'Die untere Lunge ist besser belüftet und besser durchblutet. V/Q bleibt weitgehend erhalten.'],
        narkose: ['Seitenlage, Narkose und Beatmung', 'Die FRC sinkt. Die untere Lunge rutscht in den flachen, steifen Teil ihrer Dehnungskurve, die obere wird dehnbarer. Die Luft geht nach oben, das Blut bleibt unten.']
      },
      q: 'Part One LITFL: West’s Zones; Lateral Decubitus and One-Lung Ventilation. V: Belüftung, Q: Durchblutung, Balkenlänge schematisch.' },
    { id: 'zvd', t: 'ZVD-Kurve', sub: 'a, c, x, v, y und typische Veränderungen', h: 494, start: 'a',
      svg: () => { const K = [[24, 88, 13], [15, 143, 8], [-15, 180, 20], [25, 236, 20], [-13, 280, 14]], f = (k, a, b) => welle(k, a, b, 170, K, 'kv');
        const m = (k, y, w, t) => `<path class="gr" d="M8 ${y + 10}H176"/>` + welle(k, 8, 176, y, w, 'kv') + txt(k, 188, y - 30, t);
        return '<text class="ft" x="8" y="22">EKG</text>' + welle('', 8, 352, 74, [[8, 66, 10], [-5, 118, 3], [44, 126, 4], [-9, 134, 3], [12, 212, 15]], 'ek') + '<text class="ft" x="62" y="56">P</text><text class="ft" x="138" y="40">QRS</text><text class="ft" x="208" y="50">T</text>' +
          '<path class="feld0" d="M126 80V206M224 80V206"/><text class="ft" x="175" y="98" text-anchor="middle">Systole</text>' +
          f('', 8, 62) + f('a', 62, 124) + f('c', 124, 154) + f('x', 154, 208) + f('v', 208, 262) + f('y', 262, 304) + f('', 304, 352) +
          txt('a', 88, 138, 'a', 'middle', 'gr2') + txt('c', 143, 148, 'c', 'middle', 'gr2') + txt('x', 184, 208, 'x', 'middle', 'gr2') + txt('v', 238, 138, 'v', 'middle', 'gr2') + txt('y', 284, 208, 'y', 'middle', 'gr2') +
          '<text class="ft" x="8" y="238">Veränderungen</text>' +
          m('vhf', 290, [[9, 60, 8], [-8, 82, 11], [17, 114, 12], [-8, 140, 10]], ['Vorhofflimmern:', 'keine a-Welle']) +
          m('kanone', 368, [[42, 44, 9], [6, 68, 5], [-9, 88, 11], [15, 118, 12], [-8, 144, 9]], ['Hohe a-Welle:', 'Trikuspidalstenose,', 'pulm. Hypertonie,']) + txt('kanone', 188, 386, 'AV-Dissoziation') +
          m('ti', 462, [[12, 34, 9], [36, 78, 13], [38, 106, 14], [-12, 138, 10]], ['Hohe v-Welle:', 'Trikuspidal-', 'insuffizienz, x fehlt']); },
      s: {
        a: ['a-Welle', 'Der Vorhof kontrahiert, kurz nach der P-Welle.'],
        c: ['c-Welle', 'Isovolumetrische Kontraktion: Die geschlossene Trikuspidalklappe wölbt sich in den Vorhof.'],
        x: ['x-Tal', 'Der Vorhof erschlafft, und der Ventrikel zieht die Klappenebene nach unten. Der Druck fällt.'],
        v: ['v-Welle', 'Der Vorhof füllt sich, während die Trikuspidalklappe noch geschlossen ist.'],
        y: ['y-Tal', 'Die Trikuspidalklappe öffnet, der Vorhof entleert sich in den Ventrikel.'],
        vhf: ['Vorhofflimmern', 'Ohne geordnete Vorhofkontraktion fehlt die a-Welle.'],
        kanone: ['Hohe a-Welle', 'Der Vorhof pumpt gegen einen Widerstand: Trikuspidalstenose oder steifer rechter Ventrikel bei pulmonaler Hypertonie. Bei AV-Dissoziation kontrahiert er gegen die geschlossene Klappe (Kanonenwelle).'],
        ti: ['Hohe v-Welle', 'Bei Trikuspidalinsuffizienz strömt in der Systole Blut zurück. c und v verschmelzen, das x-Tal verschwindet.']
      },
      q: 'OpenAnesthesia: CVP and PAWP; PMC8894225. Kurven schematisch, ZVD gegenüber dem EKG leicht verzögert.' },
    { id: 'pak', t: 'Pulmonaliskatheter und PCWP', sub: 'Druckkurven beim Einschwemmen und wann der Wedge täuscht', h: 494, start: 'pcwp',
      svg: () => { const Y = p => 196 - p * 5, kv = (k, a, b, fn) => { let d = ''; for (let x = a; x <= b; x += 1) d += `${d ? 'L' : 'M'}${x} ${Y(fn((x - a) / 38 % 1)).toFixed(1)}`; return linie(k, d, 'kv'); }, G = (u, m, s) => Math.exp(-(((u - m) / s) ** 2));
        const rv = u => u < .06 ? 5 + 16 * u / .06 : u < .42 ? 21 + 4 * Math.sin(Math.PI * (u - .06) / .36) : u < .52 ? 21 - 20 * (u - .42) / .1 : 1 + 4 * (u - .52) / .48, pa = u => u < .06 ? 10 + 11 * u / .06 : u < .42 ? 21 + 4 * Math.sin(Math.PI * (u - .06) / .36) : u < .47 ? 21 - 5 * (u - .42) / .05 : u < .53 ? 16 + 1.6 * Math.sin(Math.PI * (u - .47) / .06) : 16 - 6 * (u - .53) / .47;
        const vor = m => u => m - 1 + 2.5 * G(u, .15, .09) + 3 * G(u, .62, .13);
        return [0, 10, 20, 30].map(p => `<path class="gr" d="M30 ${Y(p)}H356"/><text class="ft" x="24" y="${Y(p) + 4}" text-anchor="end">${p}</text>`).join('') + '<text class="ft" transform="rotate(-90 10 121)" x="10" y="121" text-anchor="middle">mmHg</text>' +
          kv('ra', 34, 106, vor(4)) + kv('rv', 116, 190, rv) + kv('pa', 200, 274, pa) + kv('pcwp', 284, 354, vor(8)) +
          txt('ra', 70, 218, 'RA', 'middle') + txt('rv', 153, 218, 'RV', 'middle') + txt('pa', 237, 218, 'PA', 'middle') + txt('pcwp', 319, 218, 'PCWP', 'middle') +
          '<text class="ft" x="8" y="256">Annahme: am Ende der Diastole alle Drücke gleich</text>' +
          box('pad', 40, 286, 72, 'PAD') + box('pcwp', 132, 286, 72, 'PCWP') + box('lap', 224, 286, 72, 'LAP') + box('lvedp', 318, 286, 76, 'LVEDP', 'z') +
          ['g1', 'g2', 'g3'].map((k, i) => txt(k, 86 + i * 92, 291, '=', 'middle', 'gr2')).join('') + ['g1', 'g2', 'g3'].map((k, i) => linie(k, `M${86 + i * 92} 302V${[322, 390, 322][i]}`, '')).join('') +
          box('g1', 82, 350, 156, ['Pulmonale Hypertonie,', 'COPD: PAD > PCWP'], 'k') + box('g2', 98, 414, 188, ['PEEP, außerhalb Zone 3:', 'PCWP zu hoch'], 'k') +
          box('g3', 250, 350, 124, ['Mitralvitien:', 'PCWP über LVEDP'], 'k') + arr('g4', [[336, 302], [336, 390]], { d: true }) + box('g4', 276, 422, 152, ['Aorteninsuffizienz,', 'steifer LV:', 'PCWP zu niedrig'], 'k') +
          '<text class="ft" x="8" y="482">Rot: hier gilt das Gleichheitszeichen nicht mehr</text>'; },
      s: {
        ra: ['Rechter Vorhof', 'Mitteldruck etwa 0 bis 10 mmHg. Kurve wie beim ZVD.'],
        rv: ['Rechter Ventrikel', 'Systolisch etwa 15 bis 28 mmHg, diastolisch fast wie im Vorhof. In der Diastole steigt die Kurve an.'],
        pa: ['Pulmonalarterie', 'Systolisch wie im Ventrikel, der diastolische Druck springt auf etwa 5 bis 16 mmHg. In der Diastole fällt die Kurve ab, dazu kommt die Inzisur des Klappenschlusses.'],
        pcwp: ['PCWP', 'Etwa 5 bis 12 mmHg. Der Ballon stoppt den Fluss, die Spitze sieht durch die stehende Blutsäule den linken Vorhof. Verlauf und wiederholte Messungen sagen mehr als ein Einzelwert.'],
        pad: ['Diastolischer Pulmonalarteriendruck', 'Entspricht beim Gesunden etwa dem PCWP.'],
        lap: ['Linker Vorhofdruck', 'Der PCWP spiegelt ihn auch bei Mitralstenose. Nur der Schluss auf den Ventrikel gilt dann nicht mehr.'],
        lvedp: ['LVEDP', 'Gesucht ist eigentlich das Volumen (LVEDV) als Vorlast. Der Druck steht nur bei normaler Compliance dafür.'],
        g1: ['PAD ist nicht PCWP', 'Bei hohem pulmonalem Gefäßwiderstand liegt der PAD deutlich über dem PCWP.'],
        g2: ['PCWP ist nicht LAP', 'Ab etwa 10 cmH₂O überträgt sich PEEP auf die Gefäße. Außerhalb von Zone 3 misst der Katheter den Alveolardruck. Der PCWP ist zu hoch.'],
        g3: ['LAP über LVEDP', 'Bei Mitralstenose staut sich das Blut vor der Klappe, bei Mitralinsuffizienz erhöht die v-Welle den Mitteldruck. Der PCWP überschätzt den LVEDP.'],
        g4: ['LAP unter LVEDP', 'Bei Aorteninsuffizienz füllt sich der Ventrikel auch aus der Aorta. Beim steifen Ventrikel, etwa bei Aortenstenose, steigt der Druck am Ende steil an. Die Mitralklappe schließt früh, der PCWP unterschätzt den LVEDP.']
      },
      q: 'Normwerte und Fehlerquellen: OpenAnesthesia (CVP and PAWP), PMC8894225. Kurven schematisch.' },
    { id: 'peep', t: 'PEEP und Überdruckbeatmung', sub: 'Wirkung auf Lunge, Herz, Niere, Leber und Hirn', h: 494, start: 'druck',
      svg: () => box('druck', 180, 24, 344, 'PEEP: Atemwegs- und Thoraxdruck steigen') +
        arr('rueck', [[62, 40], [62, 76]]) + arr('lvn', [[180, 40], [180, 76]]) + arr('rekr', [[298, 40], [298, 76]]) +
        box('rueck', 62, 100, 112, ['Venöser', 'Rückstrom ↓']) + box('lvn', 180, 100, 112, ['LV-Nachlast ↓', '(Druck außen)'], 'z') + box('rekr', 298, 100, 112, ['Alveolen', 'offen']) +
        arr('vor', [[62, 124], [62, 160]]) + box('vor', 62, 184, 112, ['Vorlast ↓', '(RV, dann LV)']) + arr('oxy', [[298, 124], [298, 160]]) + box('oxy', 298, 184, 112, ['Shunt ↓,', 'paO₂ ↑'], 'z') +
        arr('ueber', [[298, 208], [298, 244]]) + txt('ueber', 290, 230, 'zu viel PEEP', 'end') + box('ueber', 298, 268, 112, ['Überdehnung,', 'Barotrauma'], 'k') +
        arr('pvr', [[242, 268], [222, 268]]) + box('pvr', 176, 268, 92, ['PVR ↑, RV-', 'Nachlast ↑'], 'k') + arr('tot', [[298, 292], [298, 328]]) + box('tot', 298, 352, 112, ['Kapillaren zu:', 'Totraum ↑'], 'k') +
        arr('vor', [[62, 208], [62, 328]]) + arr('pvr', [[164, 292], [164, 352], [122, 352]]) + box('hzv', 62, 352, 112, ['HZV ↓', '(oft)'], 'k') +
        arr('hzv', [[62, 376], [62, 430]]) + box('organ', 74, 454, 140, ['Niere: GFR ↓', 'Leber: Fluss ↓'], 'k') +
        box('icp', 270, 454, 160, ['Hirnvenen gestaut:', 'ICP ↑ möglich'], 'k') + arr('icp', [[118, 116], [121, 116], [121, 410], [246, 410], [246, 430]], { d: true }),
      s: {
        druck: ['Überdruck im Thorax', 'Anders als bei Spontanatmung steigt der Druck im Thorax bei jeder Inspiration. PEEP hält ihn auch in der Exspiration hoch. Bei steifer Lunge kommt weniger davon im Pleuraraum an.'],
        rueck: ['Venöser Rückstrom', 'Der Druck im rechten Vorhof steigt, aus dem Körper fließt weniger Blut nach. In Leber und Niere staut es sich.'],
        vor: ['Vorlast', 'Erst der rechte, dann der linke Ventrikel füllt sich weniger. Bei Volumenmangel fällt der Blutdruck besonders deutlich.'],
        lvn: ['Nachlast links', 'Der Druck um das Herz hilft beim Auswurf, die transmurale Wandspannung sinkt. Das nützt beim kardialen Lungenödem.'],
        rekr: ['Rekrutierung', 'PEEP hält eröffnete Alveolen offen und erhöht die FRC.'],
        oxy: ['Oxygenierung', 'Belüftete statt kollabierte Alveolen: Der Shunt nimmt ab, der paO₂ steigt.'],
        ueber: ['Überdehnung', 'Zu hoher PEEP überbläht gesunde Areale, bis hin zum Pneumothorax. Der Best PEEP nach Suter verbindet beste Compliance, höchstes O₂-Angebot und geringsten Totraum.'],
        pvr: ['Pulmonaler Widerstand', 'Er ist bei normaler FRC am niedrigsten. Überdehnung drückt die Kapillaren zu, die Nachlast des rechten Ventrikels steigt.'],
        tot: ['Totraum', 'Belüftete, aber nicht mehr durchblutete Areale. V/Q wird dort größer.'],
        hzv: ['HZV', 'Sinkt meist, weil die Vorlast fällt. Beim linksinsuffizienten, gut gefüllten Herzen kann es durch die geringere Nachlast auch steigen.'],
        organ: ['Niere und Leber', 'Weniger HZV und venöse Stauung senken Nierendurchblutung, GFR und Leberdurchblutung. ADH und RAAS steigen, ANP fällt: Wasser und Natrium werden zurückgehalten.'],
        icp: ['Hirndruck', 'Der venöse Abfluss aus dem Kopf wird behindert. Unter 15 cmH₂O ist der Effekt meist klein, bei gestörter Autoregulation und hohem PEEP steigt der ICP.']
      },
      q: 'Kreislauf: PMC11032173, PMC4096289; Niere, Leber, ICP, ADH und ANP: Deranged Physiology. Best PEEP: Suter 1975.' },
    { id: 'elv', t: 'Ein-Lungen-Ventilation und HPV', sub: 'Shunt durch die obere Lunge und was gegen Hypoxämie hilft', h: 560, start: 'shunt',
      svg: () => box('mass1', 180, 34, 344, ['Obere Lunge: O₂-Insufflation, CPAP 5–10 cmH₂O,', 'Pulmonalarterie abklemmen'], 'z') + arr('mass1', [[236, 58], [236, 84]]) +
        g('shunt', '<path class="lu ge" d="M150 96Q236 70 322 96Q338 128 318 152Q236 170 154 152Q134 128 150 96Z"/>', 'a') + txt('shunt', 236, 112, ['Obere Lunge, nicht', 'belüftet: Shunt'], 'middle') +
        g('unten', '<path class="lu" d="M142 262Q236 232 330 262Q352 306 330 342Q236 366 142 342Q120 306 142 262Z"/>', 'a') + txt('unten', 236, 290, ['Untere Lunge, beatmet:', 'bekommt den Großteil', 'des Blutes'], 'middle') +
        linie('shunt', 'M46 184V140H118', 'ro3') + arr('shunt', [[118, 140], [140, 140]]) + linie('unten', 'M46 232V302H112', 'ro') + arr('unten', [[114, 302], [130, 302]]) + box('art', 46, 208, 84, ['A. pulmo-', 'nalis'], 'b') +
        box('hpv', 78, 82, 130, ['HPV: Gefäß eng'], 'b') + arr('hpv', [[78, 98], [78, 130]], { zu: true }) +
        box('hemm', 236, 206, 232, ['Schwächen die HPV: Nitro, PGI₂,', 'Ca-Antagonisten, Hypokapnie'], 'm') + arr('hemm', [[120, 198], [104, 198], [104, 100]], { zu: true }) +
        box('mass2', 180, 404, 344, ['Untere Lunge: Tubuslage prüfen, FiO₂ hoch,', 'rekrutieren, moderater PEEP'], 'z') + arr('mass2', [[236, 380], [236, 356]]) +
        box('peep', 92, 474, 168, ['Zu viel PEEP unten:', 'Blut weicht nach oben'], 'k') + box('kein', 272, 474, 160, ['Propofol, Barbiturate:', 'HPV bleibt'], 'b') +
        box('vol', 180, 532, 344, 'Volatile: in vitro schwächer, klinisch kaum relevant'),
      s: {
        shunt: ['Obere Lunge', 'Sie wird durchblutet, aber nicht belüftet. Rechnerisch wäre der Shunt etwa 50 %. Schwerkraft, HPV und Kollaps senken ihn auf rund 20 bis 30 %.'],
        art: ['Lungenarterie', 'Das ganze HZV des rechten Herzens verteilt sich auf beide Lungen. Je mehr durch die beatmete Lunge fließt, desto höher der paO₂.'],
        unten: ['Untere Lunge', 'Sie übernimmt den ganzen Gasaustausch, neigt aber zu Atelektasen und Ödem.'],
        hpv: ['Hypoxische pulmonale Vasokonstriktion', 'Auslöser ist der niedrige alveoläre pO₂. Sie beginnt in Sekunden, die erste Phase ist nach 5 bis 20 Minuten voll da, eine zweite nach 1 bis 2 Stunden. Sie lenkt Blut in belüftete Areale und senkt die venöse Beimischung. Sie wirkt lokal, auch ohne Nerven.'],
        hemm: ['Schwächen die HPV', 'Nitroglyzerin, Nitroprussid, Prostazyklin i.v. und Kalziumantagonisten erweitern auch die Gefäße der nicht belüfteten Lunge, der Shunt steigt. Hypokapnie schwächt die HPV, Hyperkapnie verstärkt sie eher.'],
        kein: ['Kein Einfluss', 'Propofol, Barbiturate und Benzodiazepine schwächen die HPV nicht.'],
        vol: ['Volatile Anästhetika', 'Im Labor hemmen sie die HPV dosisabhängig. In klinischen Dosen ist die Oxygenierung unter TIVA nicht verlässlich besser.'],
        mass1: ['Maßnahmen oben', 'O₂ oder CPAP bringt Sauerstoff an das Shuntblut, ohne die Lunge stark zu blähen. Das Abklemmen der Pulmonalarterie schaltet den Shunt aus, belastet aber das rechte Herz.'],
        mass2: ['Maßnahmen unten', 'Zuerst Tubuslage kontrollieren und FiO₂ erhöhen. Dann vorsichtig rekrutieren und mit moderatem PEEP offen halten. Reicht das nicht: zwischendurch beide Lungen beatmen.'],
        peep: ['Zu viel PEEP', 'Er drückt die Kapillaren der beatmeten Lunge zu. Der Totraum steigt und das Blut weicht in die obere Lunge aus.']
      },
      q: 'HPV und Ein-Lungen-Ventilation: PMC8579502. Barbiturate, Benzodiazepine und Shuntgröße: Fachwissen.' },
    { id: 'kalium', t: 'Kalium: Verschiebung und EKG', sub: 'Was Kalium in die Zelle zieht oder herauslässt', h: 520, start: 'zelle',
      svg: () => { const e = (k, y, t, w) => `<path class="gr" d="M8 ${y}H200"/>` + welle(k, 8, 200, y, w, 'kv') + txt(k, 212, y - 40, t);
        return g('zelle', '<rect class="lu" x="122" y="28" width="116" height="196" rx="30"/>', 'a') + txt('zelle', 180, 98, ['Zelle:', 'K⁺ ca. 140', 'mmol/l'], 'middle') + txt('zelle', 180, 18, 'Plasma: K⁺ 3,5–5', 'middle') +
          box('insulin', 48, 46, 88, 'Insulin') + box('beta', 48, 98, 88, ['β₂-', 'Agonisten']) + box('alk', 48, 158, 88, ['Alkalose,', 'Hypokapnie']) +
          arr('insulin', [[92, 46], [136, 46]]) + arr('beta', [[92, 98], [130, 98]]) + arr('alk', [[92, 158], [130, 158]]) +
          box('azid', 312, 46, 88, 'Azidose', 'k') + box('sch', 312, 98, 88, ['Succinyl-', 'cholin'], 'm') + box('zerfall', 312, 158, 88, ['Zellzerfall,', 'MH'], 'k') + arr('azid', [[224, 46], [268, 46]]) + arr('sch', [[230, 98], [268, 98]]) + arr('zerfall', [[230, 158], [268, 158]]) +
          txt('insulin', 48, 210, 'hinein: K⁺ ↓', 'middle') + txt('azid', 312, 210, 'heraus: K⁺ ↑', 'middle') +
          '<text class="ft" x="8" y="250">EKG</text>' +
          e('hypo', 316, ['Hypokaliämie:', 'T flach, ST gesenkt,', 'U-Welle, QT(U) lang'], [[7, 32, 7], [-4, 64, 2.5], [44, 70, 3.2], [-10, 76, 3], [-6, 96, 16], [5, 118, 9], [12, 148, 9]]) + txt('hypo', 148, 296, 'U', 'middle') +
          e('norm', 396, ['Normal'], [[7, 40, 7], [-4, 66, 2.5], [44, 72, 3.2], [-10, 78, 3], [13, 122, 11]]) +
          e('hyper', 476, ['Hyperkaliämie:', 'T spitz, P flach,', 'QRS breit, PR lang'], [[2.5, 24, 9], [-5, 62, 5], [36, 72, 7], [-14, 86, 6], [38, 122, 7]]) +
          txt('ther', 8, 508, 'Therapie: Calcium, Insulin + Glukose, Salbutamol'); },
      s: {
        zelle: ['Verteilung', 'Etwa 98 % des Kaliums liegen in den Zellen. Kleine Verschiebungen ändern den Plasmaspiegel stark.'],
        insulin: ['Insulin', 'Aktiviert die Na⁺/K⁺-Pumpe und zieht Kalium in die Zelle. Bei Insulingabe deshalb Kalium kontrollieren.'],
        beta: ['β₂-Agonisten', 'Adrenalin, Salbutamol und Fenoterol treiben Kalium über die Na⁺/K⁺-Pumpe in die Zelle. β-Blocker wirken umgekehrt.'],
        alk: ['Alkalose', 'Zellen geben H⁺ ab und nehmen K⁺ auf, auch bei Hyperventilation. Faustregel: pH + 0,1 bedeutet K⁺ etwa − 0,5 mmol/l, mit großer Streuung.'],
        azid: ['Azidose', 'Zellen nehmen H⁺ auf und geben K⁺ ab. Am deutlichsten ist das bei mineralischer metabolischer Azidose, bei Laktatazidose gering.'],
        sch: ['Succinylcholin', 'Lässt K⁺ aus der Muskelzelle strömen, normal rund 0,5 mmol/l. Nach Verbrennung, Denervierung oder langer Immobilisation kann es lebensbedrohlich werden.'],
        zerfall: ['Zellzerfall', 'Rhabdomyolyse, Tumorlyse, Hämolyse oder maligne Hyperthermie setzen Kalium frei.'],
        hypo: ['Hypokaliämie', 'T flacht ab, ST sinkt, eine U-Welle erscheint. T und U verschmelzen, das QT-Intervall wirkt verlängert.'],
        norm: ['Normales EKG', 'Zum Vergleich.'],
        hyper: ['Hyperkaliämie', 'Zuerst wird T hoch und spitz, dann flacht P ab und PR wird länger. Ein breiter QRS-Komplex ist ein Notfall: Es drohen Sinuswelle, Kammerflimmern und Asystolie. Das EKG kann trotz hohem Kalium normal sein.'],
        ther: ['Therapie der Hyperkaliämie', 'Calcium schützt das Herz in Minuten, senkt das Kalium aber nicht. Insulin mit Glukose und β₂-Agonisten verschieben K⁺ in die Zelle, Bikarbonat vor allem bei Azidose. Entfernt wird es durch Diurese oder Dialyse.']
      },
      q: 'Potassium Disorders, Am Fam Physician 2015 (Ursachen, EKG, Therapie). Laktatazidose, Succinylcholin und Faustregel: Fachwissen.' },
    { id: 'fetal', t: 'Fetaler Kreislauf', sub: 'Drei Kurzschlüsse und was bei der Geburt passiert', h: 566, start: 'fo',
      svg: () => box('lunge', 180, 36, 200, ['Lunge: Widerstand hoch,', 'wenig Durchblutung']) +
        box('ra', 84, 214, 104, ['Rechter', 'Vorhof']) + box('la', 276, 214, 104, ['Linker', 'Vorhof']) + arr('fo', [[136, 214], [224, 214]]) + txt('fo', 180, 192, ['Foramen'], 'middle') + txt('fo', 180, 238, 'ovale', 'middle') +
        arr('rv', [[84, 238], [84, 268]]) + box('rv', 84, 292, 104, ['Rechter', 'Ventrikel']) + arr('lv', [[276, 238], [276, 268]]) + box('lv', 276, 292, 104, ['Linker', 'Ventrikel']) +
        box('pa', 84, 126, 104, ['Pulmonal-', 'arterie']) + arr('rv', [[32, 292], [14, 292], [14, 126], [32, 126]]) + box('ao', 276, 126, 104, 'Aorta') + arr('lv', [[328, 292], [346, 292], [346, 126], [328, 126]]) +
        arr('da', [[136, 126], [224, 126]]) + txt('da', 180, 114, 'Ductus', 'middle') + txt('da', 175, 146, 'arteriosus', 'middle') +
        arr('lunge', [[100, 102], [100, 60]], { d: true }) + arr('lunge', [[260, 60], [260, 84], [219, 84], [219, 176], [240, 176], [240, 190]], { d: true }) +
        box('dv', 84, 384, 118, ['V. cava inferior,', 'Ductus venosus']) + arr('dv', [[25, 384], [6, 384], [6, 214], [32, 214]]) +
        box('leber', 196, 384, 72, 'Leber') + arr('leber', [[160, 384], [143, 384]]) +
        box('plaz', 180, 490, 220, ['Plazenta:', 'Widerstand niedrig'], 'z') + arr('uv', [[84, 466], [84, 408]]) + txt('uv', 94, 432, ['1 Nabelvene,', 'O₂-reich']) + arr('uv', [[180, 424], [190, 424], [190, 400]]) +
        linie('ua', 'M310 142V160H354V490', '') + arr('ua', [[354, 490], [290, 490]]) + txt('ua', 346, 432, ['2 Nabelarterien,', 'O₂-arm'], 'end') +
        box('geburt', 180, 542, 348, 'Geburt: PVR fällt, SVR steigt, Kurzschlüsse zu', 'k'),
      s: {
        plaz: ['Plazenta', 'Gasaustauschorgan des Feten mit sehr niedrigem Widerstand. Deshalb ist der periphere Widerstand insgesamt niedrig.'],
        uv: ['Nabelvene', 'Eine Vene bringt das O₂-reiche Blut (Sättigung etwa 70 bis 80 %) zum Feten.'],
        dv: ['Ductus venosus', 'Führt Nabelvenenblut an der Leber vorbei zur V. cava inferior. Beim menschlichen Feten sind es etwa 20 bis 30 %, ältere Angaben um 50 % stammen aus Tierversuchen. Er schließt sich in den ersten ein bis zwei Wochen.'],
        leber: ['Leber', 'Der größere Teil des Nabelvenenbluts fließt durch die Leber.'],
        ra: ['Rechter Vorhof', 'Das O₂-reiche Blut aus der unteren Hohlvene wird zum Foramen ovale gelenkt, das O₂-arme aus der oberen in den rechten Ventrikel.'],
        fo: ['Foramen ovale', 'Rechts-links-Shunt: O₂-reiches Blut gelangt direkt nach links und zu Herz und Hirn. Es schließt nach der Geburt funktionell, bleibt aber bei etwa jedem Vierten durchgängig.'],
        la: ['Linker Vorhof', 'Vor der Geburt niedriger Druck, weil aus der Lunge wenig Blut kommt. Nach der Geburt steigt er und drückt das Foramen ovale zu.'],
        lv: ['Linker Ventrikel', 'Versorgt vor allem Herz und Hirn mit dem besser oxygenierten Blut.'],
        rv: ['Rechter Ventrikel', 'Beide Ventrikel arbeiten parallel. Der rechte pumpt mehr als der linke.'],
        pa: ['Pulmonalarterie', 'Der hohe Lungenwiderstand lenkt das Blut in den Ductus arteriosus.'],
        lunge: ['Lunge', 'Flüssigkeitsgefüllt und hypoxisch: hoher Gefäßwiderstand. Nur etwa ein Zehntel des Blutes in der Pulmonalarterie fließt hindurch.'],
        da: ['Ductus arteriosus', 'Rechts-links-Shunt von der Pulmonalarterie zur Aorta, rund 90 % des Blutes. Nach der Geburt schließen ihn der höhere pO₂ und fallende Prostaglandine in Stunden bis Tagen. Prostaglandin E₁ hält ihn offen.'],
        ao: ['Aorta', 'Versorgt den Körper und über die Nabelarterien die Plazenta.'],
        ua: ['Nabelarterien', 'Zwei Arterien führen O₂-armes Blut zur Plazenta.'],
        geburt: ['Umstellung bei der Geburt', 'Mit den ersten Atemzügen fällt der pulmonale Widerstand, ohne Plazenta steigt der periphere. Der linke Vorhofdruck übersteigt den rechten. Hypoxie, Azidose und Hypothermie können den fetalen Kreislauf zurückbringen.']
      },
      q: 'Part One LITFL: Foetal Circulation; PMC7265763. Anteil im Ductus venosus: Kiserud 2000 (doi 10.1016/s0002-9378(00)70504-7).' },
    { id: 'fallot', t: 'Fallot-Tetralogie', sub: 'Vier Fehlbildungen und das Gleichgewicht von SVR und PVR', h: 430, start: 'shunt',
      svg: () => `<path class="lung" d="M30 116V214Q34 262 170 268Q306 262 316 214V116"/><path class="wand" d="M168 268V178"/>` + g('rvh', '<path class="dick" d="M30 116V214Q34 256 158 264"/>', 'a') +
        txt('rvh', 100, 214, ['Rechter Ventrikel,', 'hypertrophiert'], 'middle') + '<text class="ft" x="244" y="222" text-anchor="middle">Linker Ventrikel</text>' +
        g('ps', '<path class="enge" d="M58 20V74Q82 84 58 96V116M112 20V74Q88 84 112 96V116"/>', 'a') + txt('ps', 85, 46, ['Pulmo-', 'nalis'], 'middle') + arr('ps', [[85, 118], [85, 78]], { d: true }) + txt('ps', 4, 100, 'Stenose') +
        g('ao', '<path class="wand" d="M146 116V20M214 116V20"/>', 'a') + txt('ao', 180, 40, ['Aorta,', 'reitend'], 'middle') + arr('ao', [[222, 178], [196, 76]]) +
        arr('shunt', [[116, 180], [164, 76]]) + txt('vsd', 178, 164, 'VSD') + txt('shunt', 226, 64, ['Rechts-links-', 'Shunt: Zyanose']) +
        box('svr', 92, 306, 168, ['SVR fällt:', 'Shunt nimmt zu'], 'k') + box('pvr', 268, 306, 168, ['PVR oder Stenose', 'nimmt zu: Shunt ↑'], 'k') +
        box('gut', 180, 366, 344, ['Günstig: SVR halten (Phenylephrin), PVR senken,', 'Volumen, Ketamin'], 'z') + txt('anfall', 180, 414, 'Hypoxischer Anfall: Therapie antippen', 'middle'),
      s: {
        ps: ['Pulmonalstenose', 'Obstruktion im Ausflusstrakt des rechten Ventrikels, oft muskulär (infundibulär) und dann wechselnd stark. Sie bestimmt die Zyanose.'],
        vsd: ['Ventrikelseptumdefekt', 'Groß, die Drücke in beiden Ventrikeln gleichen sich an. Dann entscheidet der Widerstand, wohin das Blut fließt.'],
        ao: ['Reitende Aorta', 'Sie sitzt über dem Defekt und nimmt Blut aus beiden Ventrikeln auf.'],
        rvh: ['Rechtsherzhypertrophie', 'Folge der Druckbelastung des rechten Ventrikels.'],
        shunt: ['Rechts-links-Shunt', 'O₂-armes Blut fließt an der Lunge vorbei in die Aorta. Das Ausmaß hängt am Verhältnis von SVR zu Ausflusswiderstand und PVR.'],
        svr: ['SVR fällt', 'Vasodilatatoren, tiefe Narkose oder rückenmarknahe Verfahren: Das Blut nimmt den leichteren Weg in die Aorta, die Sättigung fällt.'],
        pvr: ['PVR steigt', 'Hypoxie, Hyperkapnie, Azidose und hohe Beatmungsdrücke oder PEEP erhöhen den Widerstand der Lunge. Schmerz und Katecholamine verengen zusätzlich den Ausflusstrakt.'],
        gut: ['Günstig', 'SVR halten oder heben, gut füllen, hoher FiO₂ und Normokapnie. Ketamin erhält den SVR.'],
        anfall: ['Hypoxischer Anfall', '100 % O₂, Knie an die Brust (SVR ↑), Volumen, Phenylephrin. Ein β-Blocker oder Opioid löst den Spasmus im Ausflusstrakt.']
      },
      q: 'NYSORA: Tetralogy of Fallot. PEEP und Mechanik des Shunts: Fachwissen. Vorhöfe sind nicht gezeichnet.' },
    { id: 'kehlkopf', t: 'Kehlkopf', sub: 'Muskeln, Nerven, Höhe und Cormack-Lehane', h: 596, start: 'pca',
      svg: () => { const stimm = (k, x, d) => g(k, `<path class="st2" d="M${x - 2 - d} 42L${x - 6 - 2 * d} 124M${x + 2 + d} 42L${x + 6 + 2 * d} 124"/><path class="li" d="M${x - 44} 34Q${x} 18 ${x + 44} 34"/><path class="li" d="M${x - 30} 130Q${x} 142 ${x + 30} 130"/>`, 'a');
        const cor = (k, i, t, inn) => { const x = 46 + i * 84, y = 436; return g(k, `<ellipse class="lu" cx="${x}" cy="${y}" rx="34" ry="42"/>` + inn(x, y), 'a') + `<text class="ft" x="${x}" y="${y + 58}" text-anchor="middle">${t}</text>`; };
        return feld(4, 4, 352, 160, 'Stimmritze von oben', 12, 20) +
          stimm('pca', 92, 14) + stimm('lca', 268, 0) + txt('pca', 92, 158, 'offen', 'middle') + txt('lca', 268, 158, 'geschlossen', 'middle') +
          arr('pca', [[150, 84], [184, 84]], { beide: true }) +
          box('pca', 92, 196, 168, ['M. cricoarytenoideus', 'posterior: öffnet']) + box('lca', 268, 196, 168, ['M. cricoarytenoideus', 'lateralis: schließt']) +
          box('rec', 92, 254, 168, ['N. laryngeus', 'recurrens']) + box('sup', 268, 254, 168, ['N. laryngeus', 'superior']) +
          arr('rec', [[92, 230], [92, 214]], { beide: true }) + arr('lca', [[268, 230], [268, 214]], { beide: true }) +
          box('rec', 92, 306, 168, ['alle Muskeln außer', 'M. cricothyroideus'], 'f') + box('sup', 268, 306, 168, ['extern: M. crico-', 'thyroideus'], 'f') +
          box('hoehe', 180, 352, 344, ['Erwachsener C5, Neugeborenes C3; eng: Glottis,', 'beim Kind Ringknorpel']) +
          '<text class="ft" x="8" y="390">Cormack und Lehane</text>' +
          cor('c1', 0, 'I', (x, y) => `<path class="st2" d="M${x - 3} ${y - 24}L${x - 9} ${y + 22}M${x + 3} ${y - 24}L${x + 9} ${y + 22}"/><path class="li" d="M${x - 22} ${y - 30}Q${x} ${y - 40} ${x + 22} ${y - 30}"/>`) +
          cor('c2', 1, 'II', (x, y) => `<path class="st2" d="M${x - 6} ${y}L${x - 9} ${y + 22}M${x + 6} ${y}L${x + 9} ${y + 22}"/><path class="li ep" d="M${x - 26} ${y - 12}Q${x} ${y + 10} ${x + 26} ${y - 12}"/>`) +
          cor('c3', 2, 'III', (x, y) => `<path class="li ep" d="M${x - 26} ${y + 4}Q${x} ${y + 28} ${x + 26} ${y + 4}"/>`) +
          cor('c4', 3, 'IV', (x, y) => `<path class="li ep" d="M${x - 24} ${y + 26}Q${x} ${y + 12} ${x + 24} ${y + 26}"/>`) +
          box('c3', 180, 528, 344, ['III und IV: schwierige Laryngoskopie,', 'Videolaryngoskop oder alternatives Vorgehen'], 'k') +
          box('laehmung', 180, 574, 344, 'Beidseitige Recurrensparese: Stimmritze eng', 'k'); },
      s: {
        pca: ['M. cricoarytenoideus posterior', 'Der einzige Öffner. Er zieht die Stimmbänder auseinander (Abduktion), also der Atemmuskel des Kehlkopfs.'],
        lca: ['Schließer', 'M. cricoarytenoideus lateralis, M. arytenoideus und M. thyroarytenoideus adduzieren. Der M. cricothyroideus spannt die Stimmbänder.'],
        rec: ['N. laryngeus recurrens', 'Motorisch für alle Kehlkopfmuskeln außer dem M. cricothyroideus. Sensibel versorgt er die Schleimhaut unterhalb der Stimmbänder. Er ist ein Ast des N. vagus.'],
        sup: ['N. laryngeus superior', 'Der Ramus internus versorgt die Schleimhaut sensibel bis zu den Stimmbändern, der Ramus externus motorisch den M. cricothyroideus. Beide Äste kommen vom N. vagus. Die Tonsillen gehören dagegen zum N. glossopharyngeus, das vordere Zungendrittel zum N. lingualis (V3).'],
        hoehe: ['Höhe und engste Stelle', 'Beim Erwachsenen liegt der Kehlkopf etwa in Höhe C5 (insgesamt C4 bis C6), beim Neugeborenen rund zwei Wirbel höher. Engste Stelle ist beim Erwachsenen die Stimmritze, beim Kleinkind klassisch der Ringknorpel.'],
        c1: ['Grad I', 'Die Stimmritze ist ganz einsehbar.'],
        c2: ['Grad II', 'Nur der hintere Teil der Stimmritze mit den Aryknorpeln ist zu sehen.'],
        c3: ['Grad III', 'Nur die Epiglottis, kein Anteil der Stimmritze.'],
        c4: ['Grad IV', 'Auch die Epiglottis fehlt, nur der weiche Gaumen ist sichtbar. Einen Grad V gibt es nicht.'],
        laehmung: ['Recurrensparese', 'Akut beidseitig droht Stridor und Atemnot, weil die Stimmbänder in Mittelstellung stehen. Chronisch beidseitig atrophiert die Muskulatur, die Stimmritze bleibt dadurch offener, die Stimme ist aber heiser.']
      },
      q: 'Muskeln, Nerven und Höhe: Wikipedia Larynx (Stand 2026), gegengelesen mit dem Buch. Cormack und Lehane: Originaleinteilung mit vier Graden. Zeichnung schematisch.' },
    { id: 'chemo', t: 'Chemorezeptoren', sub: 'Peripher und zentral: Reize, Nerven und Gewichtung', h: 470, start: 'pchr',
      svg: () => box('reiz1', 76, 26, 140, ['pO₂ ↓'], 'k') + box('reiz2', 244, 26, 196, ['pCO₂ ↑, pH ↓'], 'k') +
        arr('reiz1', [[76, 42], [76, 76]]) + arr('reiz2', [[244, 42], [244, 76]]) + arr('reiz2', [[300, 36], [340, 36], [340, 204]]) +
        box('pchr', 150, 100, 292, ['Periphere Chemorezeptoren:', 'Glomus caroticum, Aortenbogen']) +
        arr('n9', [[76, 124], [76, 160]]) + txt('n9', 84, 148, 'IX') + arr('n10', [[224, 124], [224, 160]]) + txt('n10', 232, 148, 'X') +
        box('nts', 150, 184, 292, 'Ncl. tractus solitarius') +
        box('zchr', 236, 232, 236, ['Zentrale Chemorezeptoren:', 'Medulla, Liquor-H⁺']) + arr('zchr', [[236, 256], [236, 290]]) +
        arr('pchr', [[150, 208], [150, 290]]) +
        box('atem', 180, 314, 344, 'Atemantrieb: Atemzugvolumen und Frequenz ↑', 'z') +
        box('anteil', 180, 374, 344, ['CO₂-Antwort: zentral etwa 80 %, peripher 20 %.', 'Hypoxie-Antwort: nur peripher'], 'f') +
        box('druck', 92, 434, 168, ['RR unter ca. 60 mmHg:', 'pCHR feuern'], 'k') + box('fluss', 268, 434, 168, ['höchster Blutfluss', 'pro Gramm'], 'b'),
      s: {
        pchr: ['Periphere Chemorezeptoren', 'Glomus caroticum an der Karotisgabel und Glomera am Aortenbogen. Sie messen den physikalisch gelösten O₂, also den pO₂, nicht die Sättigung. Bei CO-Vergiftung schlagen sie deshalb nicht an.'],
        zchr: ['Zentrale Chemorezeptoren', 'An der ventralen Medulla. Sie reagieren auf H⁺ im Liquor, also indirekt auf den pCO₂, und gar nicht auf Hypoxie.'],
        reiz1: ['Hypoxie', 'Nur die peripheren Rezeptoren antworten. Fallen sie aus, etwa nach beidseitiger Karotisoperation, fehlt der hypoxische Atemantrieb.'],
        reiz2: ['Hyperkapnie und Azidose', 'Beide Gruppen antworten, zentral deutlich stärker. Die peripheren antworten dafür schneller, in Sekunden.'],
        n9: ['N. glossopharyngeus', 'Führt die Fasern vom Glomus caroticum. Gleicher Weg wie beim Karotissinus-Barorezeptor.'],
        n10: ['N. vagus', 'Führt die Fasern vom Aortenbogen.'],
        nts: ['Ncl. tractus solitarius', 'Hier enden Chemo- und Barorezeptoren gemeinsam.'],
        atem: ['Antwort', 'Die Atmung nimmt zu. Dazu kommen Kreislaufreflexe: Sympathikus und Vasokonstriktion steigen.'],
        anteil: ['Gewichtung', 'Für die CO₂-Antwort tragen die zentralen Rezeptoren den größeren Teil. Das Buch nennt dagegen 30 % Ausfall nach Denervierung des Glomus caroticum.'],
        druck: ['Blutdruckabfall', 'Unter etwa 60 mmHg sinkt der pO₂ im Glomus selbst, es feuert und verstärkt den Sympathikus.'],
        fluss: ['Durchblutung', 'Das Glomus caroticum hat bezogen auf sein Gewicht den höchsten Blutfluss des Körpers. Dadurch misst es den arteriellen pO₂ praktisch unverfälscht.']
      },
      q: 'Lage und Nerven: Wikipedia Peripheral chemoreceptors. Anteil an der CO₂-Antwort: Binks, Pulmonary Physiology 2022 (siehe Notiz zu Frage 50) und Duffin, J Appl Physiol 2010 (PMC2853205), laut PubMed.' },
    { id: 'koronar', t: 'Koronarperfusion und O₂-Bedarf', sub: 'Angebot in der Diastole, Bedarf in der Systole', h: 470, start: 'druck',
      svg: () => { const Y = 150, p = (k, d, c) => linie(k, d, c);
        return '<text class="ft" transform="rotate(-90 12 95)" x="12" y="95" text-anchor="middle">Druck</text>' +
          p('ao', 'M30 96L46 92Q58 60 76 58Q96 60 110 72L120 84Q126 74 134 80Q150 86 200 90Q270 94 340 98', 'kv') + txt('ao', 350, 84, 'Aorta', 'end') +
          p('lv', 'M30 142L46 62Q54 50 68 54Q92 60 106 70L118 136Q122 146 140 146Q240 148 340 142', 'kv2') + txt('lv', 240, 132, 'LV', 'middle') +
          `<path class="feld0" d="M120 30V160M30 160H340"/><text class="ft" x="74" y="178" text-anchor="middle">Systole</text><text class="ft" x="230" y="178" text-anchor="middle">Diastole</text>` +
          g('fluss', `<rect class="band" x="122" y="186" width="218" height="22" rx="6"/><rect class="band2" x="30" y="186" width="90" height="22" rx="6"/>`, 'a') +
          txt('fluss', 230, 202, 'linke Koronarien: Fluss vor allem jetzt', 'middle') +
          box('druck', 180, 240, 344, ['Perfusionsdruck =', 'diastolischer Aortendruck − LVEDP']) +
          arr('druck', [[180, 264], [180, 282]]) +
          box('tachy', 72, 310, 128, ['Tachykardie:', 'Diastole kurz'], 'k') + box('lvedp', 212, 310, 128, ['LVEDP ↑,', 'Nachlast ↑'], 'k') + box('hypo', 324, 310, 56, ['pCO₂', '↓'], 'k') +
          arr('tachy', [[72, 326], [72, 352]]) + arr('lvedp', [[212, 326], [212, 352]]) + arr('hypo', [[324, 326], [324, 352]]) +
          box('angebot', 180, 376, 344, 'Angebot sinkt', 'k') +
          box('bedarf', 180, 428, 344, ['Bedarf steigt: Frequenz, Wandspannung', '(Vor- und Nachlast), Kontraktilität'], 'k') +
          txt('endo', 8, 464, 'Subendokardial trifft es zuerst'); },
      s: {
        ao: ['Aortendruck', 'Der diastolische Aortendruck ist der treibende Druck für die linke Koronarperfusion.'],
        lv: ['Linksventrikulärer Druck', 'In der Systole presst der Ventrikel seine eigenen subendokardialen Gefäße zu.'],
        fluss: ['Zeitpunkt des Flusses', 'Links fließt das Blut fast nur in der Diastole, rechts auch in der Systole, weil der rechte Ventrikel niedrigere Drücke aufbaut.'],
        druck: ['Perfusionsdruck', 'Für den linken Ventrikel gilt: diastolischer Aortendruck minus LVEDP. Das Buch rechnet mit MAP minus LVEDP, siehe Notiz an der Karte.'],
        tachy: ['Tachykardie', 'Die Diastole verkürzt sich stärker als die Systole: weniger Perfusionszeit, gleichzeitig mehr Bedarf. Die gefährlichste Kombination.'],
        lvedp: ['Hoher LVEDP', 'Er drückt von innen gegen die Gefäße und senkt den Perfusionsdruck. Auch eine hohe Nachlast erhöht den intraventrikulären Druck.'],
        hypo: ['Hypokapnie', 'Starke Hyperventilation verengt die Koronarien.'],
        angebot: ['Angebot', 'Es hängt an Perfusionsdruck, Diastolendauer, Gefäßweite und am O₂-Gehalt des Blutes. Das Myokard schöpft schon in Ruhe etwa 70 % aus, mehr Bedarf geht fast nur über mehr Fluss.'],
        bedarf: ['Bedarf', 'Herzfrequenz, Wandspannung und Kontraktilität. Die Wandspannung steigt mit Druck und Radius, also mit Nachlast und Vorlast.'],
        endo: ['Subendokard', 'Dort ist der Gewebedruck am höchsten und die Reserve am kleinsten. Ischämie beginnt innen.']
      },
      q: 'Zeitlicher Verlauf: Wikipedia Coronary circulation. Formel und Grenzwerte: Fachwissen, siehe auch die Notiz zu Frage 258. Kurven schematisch.' },
    { id: 'oedem', t: 'Flüssigkeitsräume und Ödem', sub: 'Verteilung, Starling-Kräfte und warum Wasser ins Gewebe geht', h: 486, start: 'ivr',
      svg: () => { const bal = (k, x, w, t, u, c) => g(k, `<rect x="${x}" y="30" width="${w}" height="64" rx="8"/><text x="${x + w / 2}" y="56" text-anchor="middle">${t}</text><text class="ft" x="${x + w / 2}" y="78" text-anchor="middle">${u}</text>`, c);
        return '<text class="ft" x="8" y="22">Anteil am Körpergewicht, gesamt etwa 60 %</text>' +
          bal('ivr', 4, 200, 'Intrazellulär', '40 %', 'b') + bal('inter', 212, 76, 'Inter-', '15 %', 'z') + bal('plasma', 296, 60, 'Plasma', '5 %', 'm') + txt('inter', 250, 92, 'stitium', 'middle') +
          box('na', 112, 124, 212, ['Zelle: K⁺ 150, Na⁺ 12 mmol/l'], 'f') + box('plasma', 290, 124, 128, ['außen: Na⁺ 145,', 'K⁺ 4'], 'f') +
          g('kap', '<rect class="gefaess" x="30" y="190" width="300" height="46" rx="10"/>', 'a') + txt('kap', 180, 218, 'Kapillare', 'middle') +
          arr('hyd', [[86, 190], [86, 158]]) + txt('hyd', 94, 152, 'hydrostatisch') +
          arr('onk', [[250, 158], [250, 188]]) + txt('onk', 256, 152, 'onkotisch', 'end') +
          box('netto', 180, 272, 344, ['Netto fließt Flüssigkeit nach außen,', 'der Rest kommt über die Lymphe zurück'], 'f') +
          '<text class="ft" x="8" y="310">Ödem entsteht, wenn</text>' +
          box('hyd', 92, 342, 168, ['hydrostatischer', 'Druck ↑'], 'k') + box('onk', 268, 342, 168, ['kolloidosmotischer', 'Druck ↓'], 'k') +
          box('perm', 92, 400, 168, ['Permeabilität ↑:', 'Albumin raus'], 'k') + box('lymph', 268, 400, 168, ['Lymphabfluss', 'behindert'], 'k') +
          box('natrium', 180, 458, 344, 'Natriumretention: mehr Volumen, mehr Druck', 'k'); },
      s: {
        ivr: ['Intrazellulär', 'Etwa 40 % des Körpergewichts, also zwei Drittel des Gesamtwassers. Innen dominiert Kalium.'],
        inter: ['Interstitium', 'Rund 15 % des Körpergewichts, das Dreifache des Plasmavolumens.'],
        plasma: ['Plasma', 'Nur etwa 5 % des Körpergewichts, bei 70 kg also gut 3 Liter. Das Gesamtkörperwasser sinkt mit dem Alter und ist bei Frauen niedriger.'],
        na: ['Zusammensetzung', 'Die Zelle hält Kalium (etwa 150 mmol/l) und hält Natrium draußen (innen etwa 12, außen 145 mmol/l). Das besorgt die Na⁺/K⁺-ATPase.'],
        kap: ['Kapillare', 'Die Wand hält vor allem Eiweiß zurück. Darin unterscheiden sich Plasma und Interstitium: im Plasma etwa 16, im Interstitium rund 2 mmol/l Protein. Elektrolyte sind fast gleich.'],
        hyd: ['Hydrostatischer Druck', 'Treibt Flüssigkeit aus der Kapillare, am arteriellen Ende etwa 35, am venösen etwa 15 mmHg. Er steigt bei venöser Stauung, Herzinsuffizienz und Überinfusion.'],
        onk: ['Kolloidosmotischer Druck', 'Albumin hält Flüssigkeit im Gefäß, rund 25 bis 28 mmHg. Er fällt bei Leberzirrhose, nephrotischem Syndrom und Verdünnung.'],
        netto: ['Netto-Filtration', 'Über den Tag filtriert mehr heraus, als direkt zurückkommt. Die Lymphe bringt den Rest zurück. Nach dem neueren Glykokalyx-Modell saugt die venöse Kapillare kaum zurück.'],
        perm: ['Permeabilität', 'Bei Sepsis, Verbrennung und SIRS tritt Albumin ins Interstitium und zieht dort Wasser nach. Kolloide helfen dann wenig.'],
        lymph: ['Lymphe', 'Ist der Abfluss blockiert, etwa nach Lymphknotenentfernung, staut sich eiweißreiche Flüssigkeit.'],
        natrium: ['Natriumretention', 'Natrium bindet Wasser im Extrazellularraum. Das erhöht den hydrostatischen Druck und begünstigt Ödeme.']
      },
      q: 'Verteilung: Wikipedia Fluid compartments; Starling-Kräfte und Glykokalyx-Modell: Wikipedia Starling equation (Michel-Weinbaum). Elektrolyt- und Proteinwerte: Buch und Fachwissen.' },
    { id: 'la', t: 'Lokalanästhetika', sub: 'Base und Kation, pKa, Wirkort und was die Eigenschaften bestimmt', h: 500, start: 'gleich',
      svg: () => feld(4, 104, 198, 232, 'Nervenzelle', 14, 124) +
        box('aussen', 274, 40, 160, ['Außen, pH 7,4'], 'f') +
        box('base', 274, 90, 150, 'Base (ungeladen)') + box('kation', 274, 170, 150, 'Kation (geladen)', 'z') +
        arr('gleich', [[274, 114], [274, 146]], { beide: true }) + txt('gleich', 284, 138, '+ H⁺') +
        box('ent', 274, 250, 150, ['Entzündung,', 'saures Gewebe'], 'k') + arr('ent', [[274, 226], [274, 194]]) +
        arr('diff', [[200, 86], [140, 86]]) + txt('diff', 170, 74, 'dringt ein', 'middle') +
        box('innen', 104, 152, 150, 'Base innen') + arr('innen', [[104, 176], [104, 202]]) + txt('innen', 114, 198, '+ H⁺') +
        box('wirk', 104, 226, 150, 'Kation wirkt', 'z') + arr('wirk', [[104, 250], [104, 272]]) +
        box('kanal', 104, 304, 170, ['blockiert den', 'Na⁺-Kanal von innen'], 'z') +
        box('pka', 180, 358, 344, 'pKa → Anschlagzeit: je näher an 7,4, desto schneller') +
        box('lipid', 180, 410, 344, 'Lipidlöslichkeit → Wirkstärke') +
        box('prot', 180, 462, 344, 'Proteinbindung → Wirkdauer'),
      s: {
        base: ['Base', 'Der ungeladene Anteil. Nur er kommt durch Membran und Gewebe. Alle gängigen Lokalanästhetika haben einen pKa über 7,4, liegen also außen überwiegend als Kation vor.'],
        kation: ['Kation', 'Der protonierte Anteil. Er kommt nicht durch die Membran.'],
        gleich: ['Gleichgewicht', 'Nach Henderson-Hasselbalch: Bei pH = pKa liegt die Hälfte als Base vor. Je saurer, desto mehr Kation. Lidocain hat einen pKa von 7,7, also sind bei pH 7,4 etwa 25 % Base.'],
        ent: ['Saures Gewebe', 'Im entzündeten Gebiet fällt der pH. Es bleibt fast nur Kation übrig, das nicht eindringt: Die Wirkung bleibt aus. Dazu kommen mehr Durchblutung und Abtransport.'],
        diff: ['Diffusion', 'Die Base wandert durch Bindegewebe, Myelin und Zellmembran.'],
        innen: ['Innen', 'Im Zytosol stellt sich das Gleichgewicht erneut ein, ein Teil wird wieder protoniert.'],
        wirk: ['Wirkform', 'Das Kation ist die eigentliche Wirkform am Kanal. Benzocain ist die Ausnahme, es bleibt ungeladen.'],
        kanal: ['Natriumkanal', 'Das Kation bindet von innen und verhindert die Depolarisation. Je öfter der Kanal öffnet, desto besser der Block: use dependence. Kaliumkanäle werden auch beeinflusst, klinisch zählt der Natriumkanal (siehe Notiz zu Frage 228).'],
        pka: ['pKa', 'Bestimmt, wie viel Base vorliegt, und damit die Anschlagzeit. Chlorprocain ist trotz hohem pKa schnell, weil es hoch konzentriert gegeben wird. Natriumbikarbonat beschleunigt den Wirkeintritt.'],
        lipid: ['Lipidlöslichkeit', 'Bestimmt die Wirkstärke: Bupivacain ist fettlöslicher und stärker als Lidocain.'],
        prot: ['Proteinbindung', 'Bestimmt die Wirkdauer: Je fester das Lokalanästhetikum am Kanalprotein hängt, desto länger blockiert es.'],
        aussen: ['Außen', 'Der Gewebe-pH entscheidet über das Verhältnis von Base zu Kation.']
      },
      q: 'Mechanismus, pKa, Lipidlöslichkeit und Proteinbindung: NIH StatPearls Lidocaine (NBK539881) und das Buch. Benzocain, Bikarbonat und use dependence: Fachwissen.' },
    { id: 'pulsox', t: 'Pulsoximetrie', sub: 'Absorptionsspektren, Messprinzip und Fehlerquellen', h: 622, start: 'iso', sim: ['puls', 'Pulsoxymeter ausprobieren'],
      svg: () => { const X = w => 34 + (w - 600) / 400 * 316, Y = e => 226 - Math.log10(e / 180) * 88;
        // Takatani und Graham, Extinktion in 1/(cm·mol/l): [nm, O2-Hb, Desoxy-Hb]
        const D = [[600, 3200, 14600], [605, 1860, 9496], [615, 1152, 5776], [625, 732, 4400], [635, 488, 3796], [645, 396, 3436], [655, 340, 3244], [665, 292, 3156], [675, 288, 3028], [685, 272, 2796], [695, 280, 2424], [705, 300, 1988], [715, 328, 1628], [725, 368, 1464], [735, 412, 1464], [745, 480, 1616], [755, 556, 1756], [765, 616, 1640], [775, 684, 1340], [785, 736, 1040], [795, 776, 964], [805, 880, 896], [815, 880, 880], [825, 952, 832], [835, 996, 820], [845, 1048, 820], [855, 1068, 820], [865, 1116, 820], [875, 1140, 848], [885, 1168, 832], [895, 1188, 884], [905, 1208, 896], [915, 1220, 924], [925, 1228, 860], [935, 1216, 848], [945, 1212, 756], [955, 1196, 704], [965, 1176, 616], [975, 1148, 552], [985, 1108, 424], [995, 1052, 372]];
        const kv = n => D.map((d, i) => `${i ? 'L' : 'M'}${X(d[0]).toFixed(1)} ${Y(d[n]).toFixed(1)}`).join('');
        const band = (k, w, c) => g(k, `<rect x="${X(w) - 9}" y="46" width="18" height="188" rx="4"/>`, 'bd ' + c), kopf = (k, w, a, b) => g(k, `<text x="${X(w)}" y="18" text-anchor="middle">${a}</text><text class="kl" x="${X(w)}" y="35" text-anchor="middle">${b}</text>`, 'f');
        const pk = (w, e, c) => `<circle class="${c}" cx="${X(w)}" cy="${Y(e)}" r="5"/>`;
        let puls = ''; for (let x = 10; x <= 350; x += 2) { const u = ((x - 10) % 85) / 85; puls += `L${x} ${(334 - 26 * (Math.exp(-(((u - .22) / .11) ** 2)) + .42 * Math.exp(-(((u - .5) / .13) ** 2)))).toFixed(1)}`; }
        const R = r => 40 + (r - .4) / 1.6 * 280;
        return band('rot', 660, 'rt') + band('ir', 940, 'nr') + [600, 700, 800, 900, 1000].map(w => `<path class="gr" d="M${X(w)} 46V234"/><text class="ft" x="${X(w)}" y="262" text-anchor="${w === 1000 ? 'end' : 'middle'}">${w}</text>`).join('') +
          `<defs><linearGradient id="licht"><stop offset="0" stop-color="#F0442E"/><stop offset=".25" stop-color="#A3170F"/><stop offset=".42" stop-color="#4A1512"/><stop offset="1" stop-color="#55606A"/></linearGradient></defs><rect x="34" y="236" width="316" height="9" rx="4" fill="url(#licht)"/>` +
          '<text class="ft" x="192" y="280" text-anchor="middle">Wellenlänge in nm</text><text class="ft" transform="rotate(-90 16 140)" x="16" y="140" text-anchor="middle">Absorption (logarithmisch)</text>' +
          kopf('rot', 660, '660 nm', 'Rot') + kopf('iso', 805, '805 nm', 'isosbestisch') + kopf('ir', 940, '940 nm', 'Infrarot') +
          g('iso', `<path class="li ge" d="M${X(808)} 42V${Y(890) - 8}"/>`, 'a') +
          linie('hb', kv(2), 'dx') + g('hb', `<text class="tdx" x="${X(688)}" y="${Y(3700)}">Desoxy-Hb</text>`, 'f') +
          linie('hbo', kv(1), 'ox') + g('hbo', `<text class="tox" x="${X(752)}" y="${Y(310)}">O₂-Hb</text>`, 'f') +
          g('rot', pk(660, 3200, 'pdx') + pk(660, 318, 'pox') + `<text x="${X(660) + 14}" y="${Y(1000) + 5}">10-fach</text>`, 'f') +
          g('ir', pk(940, 800, 'pdx') + pk(940, 1214, 'pox') + `<text x="${X(940)}" y="${Y(1214) - 14}" text-anchor="middle">1,5-fach</text>`, 'f') +
          g('iso', `<circle class="pt2" cx="${X(808)}" cy="${Y(885)}" r="7"/>`, 'a') +
          g('puls', `<path class="art" d="M10 334${puls}L350 334Z"/><rect class="gewebe" x="10" y="334" width="340" height="44"/><text x="180" y="361" text-anchor="middle">Gewebe, Vene: gleichbleibend</text>`, 'pu') + g('puls', '<text class="tox" x="10" y="302">Arterie: pulsiert, nur das zählt</text>', 'f') +
          g('ratio', `<path class="li" d="M${R(.4)} 424H${R(2)}"/>` + [[.4, '100 %', '0,4'], [1, '85 %', '1'], [2, '50 %', '2']].map(([r, a, b]) => `<circle class="pt2" cx="${R(r)}" cy="424" r="5.5"/><text x="${R(r)}" y="411" text-anchor="middle">${a}</text><text class="kl" x="${R(r)}" y="446" text-anchor="middle">R = ${b}</text>`).join(''), 'f') + g('ratio', '<text class="kl" x="' + (R(1.5)) + '" y="411" text-anchor="middle">SpO₂</text><text class="kl" x="' + R(1.5) + '" y="446" text-anchor="middle">Rot : Infrarot</text>', 'f') +
          box('co', 92, 484, 168, ['CO-Hb: Anzeige', 'falsch hoch'], 'k') + box('met', 268, 484, 168, ['Met-Hb: Anzeige', 'Richtung 85 %'], 'k') +
          box('blau', 92, 541, 168, ['Methylenblau:', 'kurz falsch tief'], 'm') + box('stoer', 268, 541, 168, ['Bewegung, Kälte,', 'Zentralisation'], 'k') +
          box('bga', 180, 594, 344, 'Sicher ist nur die Blutgasanalyse mit CO-Oxymeter', 'z'); },
      s: {
        hb: ['Desoxyhämoglobin', 'Schluckt bei 660 nm rund zehnmal so viel rotes Licht wie oxygeniertes Hämoglobin. Deshalb sieht venöses Blut dunkel aus.'],
        hbo: ['Oxyhämoglobin', 'Lässt rotes Licht fast ungehindert durch, deshalb ist arterielles Blut hellrot. Im Infraroten absorbiert es etwas mehr als Desoxyhämoglobin.'],
        rot: ['660 nm, rot', 'Hier unterscheiden sich die beiden Formen um den Faktor 10. Sinkt die Sättigung, wird vor allem das rote Signal stärker.'],
        ir: ['940 nm, infrarot', 'Hier ist es umgekehrt: Oxyhämoglobin absorbiert etwa 1,5-mal so viel. Dieses Signal dient als Vergleich, damit Fingerdicke und Hautfarbe möglichst wenig stören.'],
        iso: ['Isosbestischer Punkt', 'Bei etwa 805 nm absorbieren beide Formen gleich stark. Dort misst man die Gesamtmenge Hämoglobin, unabhängig von der Sättigung.'],
        puls: ['Pulsatiler Anteil', 'Nur das arterielle Blut schwankt mit dem Herzschlag. Das Gerät trennt diesen Anteil vom gleichbleibenden Rest aus Gewebe und venösem Blut. Ohne Puls keine Messung.'],
        ratio: ['Quotient R', 'R vergleicht den pulsatilen Anteil bei Rot mit dem bei Infrarot. R 0,4 entspricht 100 %, R 1 entspricht 85 %, R 2 entspricht 50 %. Die Zuordnung stammt aus Messungen an gesunden Freiwilligen, unter etwa 70 bis 75 % ist sie ungenau.'],
        co: ['CO-Hämoglobin', 'Wird wie Oxyhämoglobin mitgezählt: Die Anzeige entspricht etwa der Summe aus O2-Hb und CO-Hb. Im Tierversuch zeigte sie noch über 90 %, als nur noch 30 % O2-Hb übrig waren.'],
        met: ['Met-Hämoglobin', 'Absorbiert Rot und Infrarot ähnlich stark, R geht gegen 1. Ab etwa 35 % Met-Hb bleibt die Anzeige bei rund 85 % stehen, auch wenn die echte Sättigung weiter fällt. Antidot ist Methylenblau.'],
        blau: ['Farbstoffe', 'Methylenblau, Indozyaningrün und Indigokarmin lassen den angezeigten Wert für Minuten abstürzen, ohne dass sich die Sättigung geändert hat.'],
        stoer: ['Störungen', 'Bewegung, Zittern, Kälte, Zentralisation und Vasopressoren schwächen oder überlagern das pulsatile Signal. Nagellack und starkes Fremdlicht können ebenfalls stören.'],
        bga: ['CO-Oxymetrie', 'Misst mit vielen Wellenlängen jede Hämoglobinform einzeln und damit den echten Anteil an O2-Hb. Eine BGA, die die Sättigung nur aus dem pO2 berechnet, erkennt CO-Hb nicht.']
      },
      q: 'Spektren: Messwerte von Takatani und Graham (omlc.org). R-Werte: LITFL Part One, Pulse Oximetry. CO-Hb: Barker und Tremper 1987 (PMID 3578881). Met-Hb: Barker 1989 (PMID 2912291). Farbstoffe: Jubran 1999 (doi 10.1186/cc341). Pulswelle schematisch, Störungen und berechnete Sättigung: Fachwissen.' },
    { id: 'ctg', t: 'CTG-Dezelerationen', sub: 'Früh, spät und variabel: Form, Ursache und Bedeutung', h: 480, start: 'spaet',
      svg: () => { const zeile = (k, y, dec, lab) => `<path class="gr" d="M8 ${y}H352"/>` + welle(k, 8, 352, y, dec, 'kv') + `<path class="gr" d="M8 ${y + 50}H352"/>` + welle('wehe', 8, 352, y + 50, [[15, 110, 30], [15, 258, 30]], 'kv4') + txt(k, 8, y + 78, lab);
        return '<text class="ft" x="8" y="20">Herzfrequenz oben, Wehen unten</text>' +
          zeile('frueh', 62, [[-18, 110, 26], [-18, 258, 26]], 'Früh (Typ I): Spiegelbild der Wehe') +
          zeile('spaet', 196, [[-20, 142, 26], [-20, 290, 26]], 'Spät (Typ II): Tief nach dem Gipfel') +
          zeile('variabel', 330, [[-28, 96, 10], [-22, 240, 8], [-16, 300, 9]], 'Variabel (Typ III): abrupt, wechselnd') +
          box('basis', 180, 446, 344, 'Normal: 110–160/min, Variabilität 5–25/min', 'z'); },
      s: {
        frueh: ['Frühe Dezeleration', 'Spiegelbild der Wehe, der tiefste Punkt liegt auf dem Wehengipfel. Ursache ist ein Vagusreflex bei Kopfkompression. Harmlos.'],
        spaet: ['Späte Dezeleration', 'Beginn und tiefster Punkt kommen verzögert, die Erholung erst nach der Wehe. Zeichen der Plazentainsuffizienz, also fetal distress. Wiederholt und mit fehlender Variabilität ist es ein Alarmzeichen.'],
        variabel: ['Variable Dezeleration', 'Abrupter Abfall, in Form, Tiefe und Dauer wechselnd, oft ohne festen Bezug zur Wehe. Ursache ist meist eine Nabelschnurkompression. Bedenklich, wenn sie über 60 Sekunden dauert oder sich schlecht erholt.'],
        wehe: ['Wehen', 'Jede Wehe drosselt die uterine Durchblutung. Ein gesunder Fet verträgt das, ein grenzwertig versorgter nicht.'],
        basis: ['Basalfrequenz und Variabilität', 'Normal sind 110 bis 160 Schläge pro Minute, das Buch nennt 120 bis 160. Die Variabilität liegt normal bei 5 bis 25 pro Minute. Fehlende Variabilität ist das wichtigste Zeichen der Hypoxie. Tachykardie passt zu Fieber, Atropin und leichter Hypoxie, Bradykardie ist bedrohlicher.']
      },
      q: 'Formen, Normwerte und Kategorien: Wikipedia Cardiotocography (FIGO 2015 und NICHD). Kurven schematisch, kein echtes CTG.' },
    { id: 'derma', t: 'Dermatome', sub: 'Landmarken und die Höhen für Geburt und Sectio', h: 548, start: 'th10',
      svg: () => { const L = (k, x, ya, yl, t, b) => g(k, `<path class="li ge" d="M${x} ${ya}L238 ${yl}"/><text x="246" y="${yl + 5}">${t}</text><text class="ft" x="246" y="${yl + 21}">${b}</text>`, 'a');
        return `<g transform="translate(6 10) scale(1 .62)"><path class="lung" d="M100 36A14 14 0 1 1 128 36A14 14 0 1 1 100 36M114 52Q78 56 72 96L58 180Q56 196 70 196L80 150V300L72 420Q70 432 84 432L104 320L112 420Q114 432 128 432L124 300V150L136 196Q150 196 148 180L134 96Q128 56 114 52Z"/></g>` +
          L('th4', 124, 66, 60, 'Th4', 'Mamille') + L('th6', 128, 78, 110, 'Th6', 'Xiphoid') + L('th10', 130, 94, 160, 'Th10', 'Nabel') + L('l1', 126, 118, 210, 'Th12 bis L1', 'Leiste') + L('s1', 126, 275, 290, 'S1', 'Ferse') +
          box('eroeff', 180, 352, 344, 'Eröffnungsphase: Th10 bis L1, viszeral') +
          box('austreib', 180, 406, 344, 'Austreibung: zusätzlich L2 bis S4, somatisch') +
          box('sectio', 180, 460, 344, 'Sectio: Block bis Th4, mindestens Th6', 'z') +
          box('pda', 180, 516, 344, ['Von S5 bis Th4 sind es rund 17 Segmente'], 'f'); },
      s: {
        th4: ['Th4', 'Mamille. Eine Spinalanästhesie bis hierher betrifft die Sympathikusfasern des Herzens (Th1 bis Th4): Bradykardie und Blutdruckabfall drohen.'],
        th6: ['Th6', 'Schwertfortsatz (Xiphoid).'],
        th10: ['Th10', 'Nabel. Diese Höhe reicht für Eingriffe am Bein und für die Eröffnungsphase der Geburt.'],
        l1: ['Th12 bis L1', 'Leiste. Das Buch ordnet die Leiste L1 zu, die ASIA-Punkte setzen die Mitte des Leistenbands auf Th12 und L1 dazwischen.'],
        s1: ['S1', 'Ferse und Fußaußenrand. S2 bis S4 versorgen den Damm.'],
        eroeff: ['Eröffnungsphase', 'Der Schmerz kommt aus Uteruskontraktion und Muttermunderöffnung. Er läuft über viszerale Fasern in die Segmente Th10 bis L1 und wird dumpf empfunden.'],
        austreib: ['Austreibungsphase', 'Jetzt kommt der somatische Dehnungsschmerz von Scheide und Damm über den N. pudendus (L2 bis S4) dazu. Er ist scharf und gut lokalisierbar.'],
        sectio: ['Sectio', 'Nötig ist eine Ausbreitung bis Th4, weil der Zug am Peritoneum hoch reicht. Das Buch verlangt mindestens Th6.'],
        pda: ['Zahl der Segmente', 'Von den sakralen Segmenten bis Th4 sind rund 17 Segmente zu blockieren. Das erklärt die großen Volumina und den Blutdruckabfall durch die Sympathikusblockade.']
      },
      q: 'Landmarken: Wikipedia Dermatome (ASIA-Punkte), Geburtssegmente aus dem Buch. Zeichnung schematisch, die Dermatome verlaufen in Wirklichkeit schräg und überlappen.' },
    { id: 'anion', t: 'Anionenlücke', sub: 'Welche Azidose die Lücke vergrößert und welche nicht', h: 520, start: 'luecke',
      svg: () => { const sp = (k, x, y, w, h, t, c) => g(k, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle">${t}</text>`, c);
        return '<text class="ft" x="8" y="22">Kationen</text><text class="ft" x="352" y="22" text-anchor="end">Anionen</text>' +
          sp('na', 8, 30, 150, 150, 'Na⁺ 140', 'b') +
          sp('cl', 202, 30, 150, 58, 'Cl⁻ 104', 'z') + sp('hco', 202, 92, 150, 46, 'HCO₃⁻ 24', 'z') + sp('luecke', 202, 142, 150, 38, 'Lücke 12', 'm') +
          box('luecke', 180, 208, 344, ['Lücke = Na⁺ − (Cl⁻ + HCO₃⁻),', 'normal 8 bis 16 mmol/l'], 'f') +
          box('gross', 92, 278, 168, ['Lücke groß:', 'neue Säure'], 'k') + box('normal', 268, 278, 168, ['Lücke normal:', 'Cl⁻ ersetzt HCO₃⁻'], 'k') +
          box('gross', 92, 342, 168, ['Ketoazidose, Laktat,', 'Urämie, Salicylat,', 'Methanol, Glykol'], 'f') +
          box('normal', 268, 342, 168, ['Diarrhö, Pankreas-', 'fistel, Ureter ins', 'Kolon, RTA'], 'f') +
          box('alb', 180, 412, 344, ['Albumin niedrig: Lücke scheinbar normal,', 'je 1 g/dl etwa 2,5 mmol/l dazurechnen'], 'k') +
          box('k', 180, 480, 344, 'Mit K⁺ gerechnet: Normbereich 10 bis 20', 'f'); },
      s: {
        na: ['Natrium', 'Das vorherrschende Kation. Nicht gemessene Kationen wie Kalzium und Magnesium bleiben außen vor.'],
        cl: ['Chlorid', 'Zusammen mit Bikarbonat das gemessene Anion.'],
        hco: ['Bikarbonat', 'Fällt bei jeder metabolischen Azidose.'],
        luecke: ['Anionenlücke', 'Rechnerische Differenz, in Wirklichkeit sind es nicht gemessene Anionen: Albumin, Phosphat, Sulfat, organische Säuren. Normal 8 bis 16 mmol/l.'],
        gross: ['Große Lücke', 'Eine neue Säure kommt dazu. Ihr Anion ersetzt das Bikarbonat und wird nicht mitgemessen, die Lücke wächst. Merkhilfe MUDPILES: Methanol, Urämie, diabetische Ketoazidose, Paraldehyd, Infektion, Laktat, Ethylenglykol, Salicylat.'],
        normal: ['Normale Lücke', 'Hier geht Bikarbonat verloren und Chlorid rückt nach: hyperchlorämische Azidose. Typisch bei Diarrhö, Pankreasfistel, Ureterimplantation ins Kolon, renal tubulärer Azidose und nach viel Kochsalzlösung.'],
        alb: ['Albumin', 'Albumin ist das größte nicht gemessene Anion. Bei niedrigem Albumin, etwa auf der Intensivstation, kann eine echte Lücke normal aussehen. Je 1 g/dl unter 4,4 etwa 2,5 mmol/l addieren.'],
        k: ['Mit oder ohne Kalium', 'Wird Kalium mitgerechnet, verschiebt sich der Normbereich auf etwa 10 bis 20 mmol/l. Das Labor gibt vor, welche Formel gilt.']
      },
      q: 'Formel, Normbereiche, Ursachen und Albuminkorrektur: Wikipedia Anion gap. Werte im Bild sind Beispielwerte.' },
    { id: 'alkalose', t: 'Alkalose durch Magensaftverlust', sub: 'Von der Salzsäure zur Hypokaliämie', h: 520, start: 'hco',
      svg: () => box('verlust', 180, 28, 344, 'Erbrechen oder Magensonde: HCl geht verloren') +
        arr('verlust', [[180, 44], [180, 70]]) +
        box('hco', 180, 94, 240, 'Bikarbonatüberschuss, BE positiv', 'z') +
        arr('hco', [[88, 118], [88, 146]]) + arr('hco', [[272, 118], [272, 146]]) +
        box('resp', 88, 176, 168, ['Kompensation:', 'Hypoventilation,', 'pCO₂ steigt']) +
        box('ca', 272, 176, 168, ['Ca²⁺ bindet an', 'Albumin: ionisiertes', 'Ca²⁺ fällt'], 'k') +
        box('kalium', 88, 256, 168, ['K⁺ in die Zelle:', 'Hypokaliämie'], 'k') + arr('kalium', [[88, 206], [88, 232]]) +
        box('niere', 272, 256, 168, ['Niere tauscht K⁺', 'gegen H⁺: Alkalose', 'hält sich'], 'k') + arr('niere', [[272, 212], [272, 226]]) +
        arr('kalium', [[172, 256], [188, 256]], { beide: true }) +
        box('cl', 180, 334, 344, ['Dazu fehlen Chlorid und Volumen:', 'die Niere kann Bikarbonat nicht ausscheiden'], 'k') +
        arr('cl', [[180, 358], [180, 386]]) +
        box('ther', 180, 414, 344, ['Therapie: NaCl und KCl, selten HCl;', 'Ursache beheben'], 'z') +
        box('para', 180, 480, 344, 'Paradoxe Azidurie trotz Alkalose', 'f'),
      s: {
        verlust: ['Verlust von Magensaft', 'Mit jedem Milliliter Magensaft gehen H⁺ und Cl⁻ verloren. Das Bikarbonat, das die Belegzelle im Gegenzug ins Blut abgibt, bleibt zurück.'],
        hco: ['Metabolische Alkalose', 'Bikarbonat und Basenüberschuss steigen, der BE wird positiv. Erbrechen macht eine Alkalose, Durchfall dagegen eine Azidose.'],
        resp: ['Respiratorische Kompensation', 'Die Atmung wird flacher, der pCO₂ steigt. Erwartet etwa 0,7 mmHg je mmol/l Bikarbonat über der Norm. Vollständig wird die Kompensation nicht, weil die Hypoxie begrenzt.'],
        ca: ['Ionisiertes Kalzium', 'Bei hohem pH bindet Albumin mehr Kalzium. Das Gesamtkalzium bleibt gleich, das wirksame ionisierte fällt: Parästhesien, im Extrem Tetanie.'],
        kalium: ['Hypokaliämie', 'Die Zellen geben H⁺ ab und nehmen K⁺ auf. Dazu kommt der renale Verlust. Faustregel: pH plus 0,1 bedeutet Kalium etwa minus 0,5 mmol/l.'],
        niere: ['Die Niere hält die Alkalose fest', 'Bei Kaliummangel und Hyperaldosteronismus wird im Tubulus Natrium gegen H⁺ getauscht statt gegen K⁺. Die Alkalose bleibt bestehen, obwohl sie es nicht sollte.'],
        cl: ['Chlorid und Volumen', 'Ohne Chlorid kann die Niere Bikarbonat nicht loswerden, denn sie scheidet Bikarbonat nur im Tausch gegen ein anderes Anion aus. Volumenmangel verstärkt das (Kontraktionsalkalose). Das ist die chloridsensible Form, erkennbar am niedrigen Urin-Chlorid.'],
        ther: ['Therapie', 'Kochsalz füllt Volumen und Chlorid auf, Kaliumchlorid den Kaliummangel. Nur bei schwerer Alkalose Salzsäure oder Acetazolamid. Wichtig bleibt die Ursache, etwa die Magensonde.'],
        para: ['Paradoxe Azidurie', 'Trotz alkalischem Blut wird saurer Urin ausgeschieden: Die Niere rettet lieber Natrium und Kalium und gibt dafür H⁺ ab.']
      },
      q: 'Ursachen, Kompensationsformel und chloridsensible Formen: Wikipedia Metabolic alkalosis. Therapie und paradoxe Azidurie: Buch und Fachwissen.' },
    { id: 'digitalis', t: 'Digitalis und Na⁺/K⁺-Pumpe', sub: 'Wirkung, Rhythmus und warum Kalium und Kalzium zählen', h: 532, start: 'pumpe',
      svg: () => g('zelle', '<rect class="lu" x="8" y="56" width="344" height="164" rx="16"/>', 'a') + txt('zelle', 344, 76, 'Herzmuskelzelle', 'end') +
        box('digi', 92, 28, 168, 'Digoxin, Digitoxin', 'm') + arr('digi', [[92, 44], [92, 90]], { zu: true }) +
        box('pumpe', 92, 122, 150, ['Na⁺/K⁺-Pumpe', 'gehemmt']) + arr('pumpe', [[92, 146], [92, 176]]) +
        box('na', 92, 200, 150, 'Na⁺ innen ↑') +
        arr('na', [[167, 200], [193, 200]]) + box('tausch', 272, 200, 150, ['Na⁺/Ca²⁺-Tauscher', 'bremst']) +
        arr('tausch', [[272, 176], [272, 146]]) + box('ca', 272, 122, 150, 'Ca²⁺ innen ↑', 'z') +
        arr('ca', [[272, 98], [272, 44]]) + box('kraft', 272, 28, 150, 'Kontraktilität ↑', 'z') +
        box('vagus', 92, 250, 168, ['Vagal: AV-Knoten', 'langsamer'], 'z') + arr('vagus', [[92, 222], [92, 234]]) +
        box('ekg', 272, 250, 168, ['EKG: PQ lang,', 'QT kurz, Mulde'], 'f') +
        box('hypok', 92, 326, 168, ['Hypokaliämie:', 'mehr Wirkung,', 'mehr Toxizität'], 'k') +
        box('calcium', 272, 326, 168, ['Kalzium i.v.:', 'Kontraktur,', 'stone heart'], 'k') +
        box('diure', 92, 400, 168, ['Diuretika senken', 'K⁺ und Mg²⁺'], 'm') + arr('diure', [[92, 376], [92, 360]]) +
        box('tox', 272, 400, 168, ['Toxisch: Übelkeit,', 'Sehstörung,', 'Arrhythmien'], 'k') +
        box('anti', 180, 472, 344, ['Antidot: Digitalis-Antikörperfragmente;', 'enge therapeutische Breite'], 'z') +
        box('ruhe', 180, 518, 344, 'Pumpe aus: Zelle quillt und depolarisiert langsam', 'f'),
      s: {
        pumpe: ['Na⁺/K⁺-ATPase', 'Sie schafft 3 Na⁺ hinaus und 2 K⁺ hinein und hält damit die Gradienten. Digitalis hemmt sie dosisabhängig. Kalium konkurriert um dieselbe Bindungsstelle.'],
        digi: ['Digitalisglykoside', 'Digoxin wird renal ausgeschieden, Digitoxin überwiegend hepatisch. Die therapeutische Breite ist eng.'],
        na: ['Natrium innen', 'Steigt, weil die Pumpe fehlt.'],
        tausch: ['Na⁺/Ca²⁺-Austauscher', 'Er pumpt Kalzium normalerweise im Tausch gegen einströmendes Natrium hinaus. Ist der Natriumgradient kleiner, arbeitet er schlechter.'],
        ca: ['Kalzium innen', 'Mehr Kalzium im sarkoplasmatischen Retikulum, mehr Freisetzung bei jedem Aktionspotenzial.'],
        kraft: ['Kontraktilität', 'Positiv inotrop, ohne den O₂-Verbrauch stark zu steigern. Beim insuffizienten Herzen steigt das Schlagvolumen, die Frequenz sinkt.'],
        vagus: ['Vagale Wirkung', 'Digitalis verstärkt den Vagotonus am AV-Knoten: langsamere Überleitung, längere Refraktärzeit. Deshalb wirkt es bei Vorhofflimmern mit schneller Überleitung.'],
        ekg: ['EKG', 'Typisch sind muldenförmige ST-Senkung, kurzes QT und verlängertes PQ. Das zeigt nur die Wirkung, nicht die Überdosierung.'],
        hypok: ['Kalium', 'Wenig Kalium bedeutet weniger Konkurrenz an der Pumpe: Die Glykosidwirkung und die Arrhythmiegefahr nehmen zu. Auch Magnesiummangel und Hyperkalzämie machen empfindlicher.'],
        calcium: ['Kalzium intravenös', 'Beim digitalisierten Patienten kann ein Kalziumbolus das Myokard überfluten: Kontraktur, schlechte Compliance, bis zum Herzstillstand in Systole (stone heart).'],
        diure: ['Diuretika', 'Schleifendiuretika und Thiazide senken Kalium und Magnesium und erhöhen so die Digitalistoxizität. Deshalb Kalium kontrollieren und ersetzen.'],
        tox: ['Vergiftung', 'Übelkeit, Erbrechen, Farbsehstörungen, Verwirrtheit, dazu fast jede Rhythmusstörung. Typisch sind Bigeminus und Vorhoftachykardie mit Block. Bei Vergiftung steigt das Kalium im Serum.'],
        anti: ['Antidot', 'Digitalis-Antikörperfragmente binden das Glykosid. Indiziert bei bedrohlichen Rhythmusstörungen oder hoher Hyperkaliämie.'],
        ruhe: ['Membranpotenzial und Volumen', 'Fällt die Pumpe aus, laufen die Gradienten langsam leer: Die Zelle depolarisiert und nimmt Natrium und Wasser auf, sie quillt. Mehr Kalium außen depolarisiert ebenfalls.'],
        zelle: ['Herzmuskelzelle', 'Gezeigt ist der Weg von der Pumpe bis zur Kontraktion.']
      },
      q: 'Mechanismus, EKG, Toxizität und Antidot: Wikipedia Digoxin. Stone heart, Magnesium und Pharmakokinetik: Buch und Fachwissen.' },
    { id: 'dpg', t: 'Phosphat, 2,3-DPG und O₂-Abgabe', sub: 'Nebenweg der Glykolyse im Erythrozyten und die Bindungskurve', h: 552, start: 'dpg', sim: ['o2', 'Bindungskurve ausprobieren'],
      svg: () => { const X = p => 34 + p * 1.5, Y = v => 514 - v * 1.25, kv = f => { let d = ''; for (let p = 0; p <= 100; p += 2) { const v = Math.max(p * f, .01); d += `${d ? 'L' : 'M'}${X(p)} ${Y(100 / (1 + 23400 / (v ** 3 + 150 * v))).toFixed(1)}`; } return d; };
        return box('gap', 96, 28, 176, 'Glycerinaldehyd-3-P') + arr('gapdh', [[96, 44], [96, 126]]) + txt('gapdh', 86, 90, 'GAPDH', 'end') +
          box('mangel', 286, 28, 136, 'Phosphatmangel', 'k') + arr('mangel', [[286, 44], [286, 66]], { zu: true }) +
          box('pi', 286, 86, 136, 'Phosphat (Pᵢ)') + arr('pi', [[218, 86], [102, 86]]) +
          box('bpg', 96, 142, 120, '1,3-BPG') +
          arr('mutase', [[156, 142], [286, 142], [286, 194]]) + txt('mutase', 218, 132, 'BPG-Mutase', 'middle') + box('dpg', 286, 210, 120, '2,3-DPG', 'z') +
          arr('pgk', [[96, 158], [96, 250]]) + txt('pgk', 106, 208, '+ ATP') + box('pg', 96, 266, 120, '3-PG') +
          arr('phos', [[286, 226], [286, 266], [156, 266]]) + txt('phos', 218, 256, 'Phosphatase', 'middle') + txt('phos', 218, 284, 'ohne ATP', 'middle') +
          arr('pg', [[96, 282], [96, 314]]) + txt('pg', 106, 304, '+ ATP') + box('pg', 96, 330, 140, 'Pyruvat, Laktat') +
          `<path class="gr" d="M${X(0)} ${Y(0)}H${X(100)}M${X(0)} ${Y(0)}V${Y(100)}M${X(40)} ${Y(0)}V${Y(100)}"/><text class="ft" x="${X(40)}" y="${Y(0) + 16}" text-anchor="middle">40</text><text class="ft" x="${X(100)}" y="${Y(0) + 16}" text-anchor="end">100</text><text class="ft" x="${X(50)}" y="${Y(0) + 32}" text-anchor="middle">pO₂ in mmHg</text><text class="ft" transform="rotate(-90 18 ${Y(50)})" x="18" y="${Y(50)}" text-anchor="middle">Sättigung</text>` +
          linie('kurve', kv(1), 'kv3') + linie('links', kv(1.3), 'ox') + linie('rechts', kv(.77), 'kv4') +
          box('links', 276, 406, 156, ['Wenig 2,3-DPG:', 'Kurve nach links,', 'O₂ bleibt am Hb'], 'k') + box('rechts', 276, 484, 156, ['Viel 2,3-DPG:', 'Kurve nach rechts,', 'O₂ geht ins Gewebe'], 'z'); },
      s: {
        gap: ['Glycerinaldehyd-3-phosphat', 'Zwischenprodukt der Glykolyse. Der Erythrozyt hat keine Mitochondrien, die Glykolyse ist seine einzige ATP-Quelle.'],
        gapdh: ['GAPDH', 'Die Glycerinaldehyd-3-phosphat-Dehydrogenase baut freies, anorganisches Phosphat ein. Das ist die Stelle, an der Phosphatmangel die Glykolyse bremst.'],
        pi: ['Anorganisches Phosphat', 'Wird hier als Baustoff verbraucht und steckt danach im 2,3-DPG und im ATP.'],
        mangel: ['Phosphatmangel', 'Ursachen: Insulin, parenterale Ernährung, Sepsis und Alkalose ziehen Phosphat in die Zellen, aluminiumhaltige Antazida binden es im Darm, die CRRT filtert es ab.'],
        bpg: ['1,3-Bisphosphoglycerat', 'Verzweigungspunkt: entweder geradeaus weiter mit ATP-Gewinn oder über den Nebenweg zum 2,3-DPG.'],
        mutase: ['BPG-Mutase', 'Verschiebt eine Phosphatgruppe von Position 1 auf Position 2. Der Umweg heißt Rapoport-Luebering-Zyklus, etwa 19 % des Glykolyseflusses im Erythrozyten laufen darüber.'],
        dpg: ['2,3-DPG (2,3-BPG)', 'Trägt zwei Phosphatgruppen. Es lagert sich an Desoxyhämoglobin und stabilisiert es, so gibt Hämoglobin den Sauerstoff leichter ab.'],
        pgk: ['Hauptweg', 'Die Phosphoglyceratkinase überträgt das Phosphat auf ADP und gewinnt ATP. Bei Phosphatmangel fällt deshalb auch das ATP.'],
        pg: ['3-Phosphoglycerat', 'Hier treffen sich Haupt- und Nebenweg wieder. Danach folgen Pyruvat und Laktat.'],
        phos: ['Phosphatase', 'Baut 2,3-DPG zu 3-Phosphoglycerat ab. Der Nebenweg überspringt den ATP-Schritt, der Erythrozyt bezahlt das 2,3-DPG also mit ATP.'],
        kurve: ['Normale Bindungskurve', 'P50 etwa 27 mmHg. Je weiter rechts die Kurve liegt, desto mehr O2 wird beim pO2 im Gewebe frei.'],
        links: ['Linksverschiebung', 'Bei Phosphatmangel oder in lange gelagertem Blut fehlt 2,3-DPG. Hämoglobin hält den Sauerstoff fester, bei gleichem pO2 kommt weniger im Gewebe an.'],
        rechts: ['Rechtsverschiebung', 'Bei Anämie und in der Höhe steigt 2,3-DPG. Der Sauerstoff wird im Gewebe leichter abgegeben.']
      },
      q: 'Nebenweg und 19 %: Wikipedia Luebering–Rapoport pathway. BPG-Mutase: PMC5605442. Wirkung auf die Bindungskurve, Blutkonserve, parenterale Ernährung: MacDonald 1977 (PMID 327846). CRRT: Sharma 2015 (PMC4284404). Weitere Ursachen: Buch. Phosphateinbau durch GAPDH: Fachwissen. Kurven nach Severinghaus, Ausmaß der Verschiebung schematisch.' }
  ];
  const by = Object.fromEntries(BILDER.map(b => [b.id, b]));
  /* Zeichnung mit hervorgehobenem Schritt */
  function zeichne(id, k) { const b = by[id], an = k && k.length ? k : [b.start], s = b.svg().replace(/<g class="e ([^"]*)" data-e="([^"]*)"/g, (m, c, e) => e.split(' ').some(x => an.includes(x)) ? `<g class="e ${c} an" data-e="${e}"` : m); return `<svg viewBox="0 0 ${W} ${b.h}" role="img" aria-label="Schaubild ${b.t}">${s}</svg>`; }
  root.BILDER = BILDER; root.Bild = { by, zeichne };
  if (typeof module !== 'undefined') module.exports = { BILDER, by, zeichne };
})(typeof window !== 'undefined' ? window : globalThis);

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
        txt('p0 k1', 80, 142, ['Phase 0', 'Na⁺ ein'], 'end') + txt('p1', 104, 68, 'Phase 1: K⁺ aus') + txt('p2 k4', 110, 128, ['Phase 2', 'Ca²⁺ ein,', 'K⁺ aus']) + txt('p3 k3', 226, 196, ['Phase 3', 'K⁺ aus'], 'end') + txt('p4 k2', 350, 268, 'Phase 4: Ruhe', 'end') + txt('tdp', 262, 112, 'verlängert') +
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
        txt('prox', 76, 34, 'Proximal', 'middle') + txt('dist', 232, 34, 'Distaler Tubulus: NCC', 'middle') + txt('henle', 136, 300, 'Henle-Schleife', 'middle') + txt('sam', 308, 180, ['Sam-', 'mel-', 'rohr']) +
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
      q: 'NIH StatPearls (NBK500016), Elsevier Complete Anatomy (Plexus brachialis). Reizantworten und Blockaden: Fachwissen.' }
  ];
  const by = Object.fromEntries(BILDER.map(b => [b.id, b]));
  /* Zeichnung mit hervorgehobenem Schritt */
  function zeichne(id, k) { const b = by[id], an = k && k.length ? k : [b.start], s = b.svg().replace(/<g class="e ([^"]*)" data-e="([^"]*)"/g, (m, c, e) => e.split(' ').some(x => an.includes(x)) ? `<g class="e ${c} an" data-e="${e}"` : m); return `<svg viewBox="0 0 ${W} ${b.h}" role="img" aria-label="Schaubild ${b.t}">${s}</svg>`; }
  root.BILDER = BILDER; root.Bild = { by, zeichne };
  if (typeof module !== 'undefined') module.exports = { BILDER, by, zeichne };
})(typeof window !== 'undefined' ? window : globalThis);

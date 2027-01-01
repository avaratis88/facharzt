/* Abkürzungen: Erklärung beim Antippen oder Überfahren.
   Nur eigene Kurzerklärungen (KI), nicht aus dem Buch. */
(function (root) {
  'use strict';
  const A = {
    /* Atmung und Lunge */
    FRC: 'Funktionelle Residualkapazität: Luft in der Lunge nach normaler Ausatmung, ERV + RV',
    TLC: 'Totalkapazität: Lungenvolumen nach maximaler Einatmung',
    VC: 'Vitalkapazität: maximal ein- und wieder ausatembares Volumen',
    IRV: 'Inspiratorisches Reservevolumen: zusätzlich einatembar nach normaler Einatmung',
    ERV: 'Exspiratorisches Reservevolumen: zusätzlich ausatembar nach normaler Ausatmung',
    IC: 'Inspiratorische Kapazität: VT + IRV',
    VT: 'Tidalvolumen: Atemzugvolumen',
    AMV: 'Atemminutenvolumen: Tidalvolumen mal Atemfrequenz',
    PEEP: 'Positiver endexspiratorischer Druck',
    CPAP: 'Kontinuierlicher positiver Atemwegsdruck bei Spontanatmung',
    ARDS: 'Akutes Lungenversagen mit Ödem, Shunt und steifer Lunge',
    COPD: 'Chronisch obstruktive Lungenerkrankung',
    HPV: 'Hypoxische pulmonale Vasokonstriktion: Euler-Liljestrand-Mechanismus',
    ELV: 'Ein-Lungen-Ventilation',
    DLT: 'Doppellumentubus',
    'V/Q': 'Verhältnis von Ventilation zu Perfusion',
    NIV: 'Nichtinvasive Beatmung',
    OSAS: 'Obstruktives Schlafapnoe-Syndrom',
    /* Kreislauf */
    HZV: 'Herzzeitvolumen: Schlagvolumen mal Herzfrequenz',
    SV: 'Schlagvolumen',
    EDV: 'Enddiastolisches Volumen: Vorlast',
    ESV: 'Endsystolisches Volumen',
    EF: 'Ejektionsfraktion: Schlagvolumen geteilt durch enddiastolisches Volumen',
    ZVD: 'Zentraler Venendruck',
    MAP: 'Mittlerer arterieller Druck',
    PAK: 'Pulmonalarterienkatheter (Swan-Ganz)',
    PCWP: 'Pulmonalkapillärer Verschlussdruck (Wedge): spiegelt den linken Vorhofdruck',
    PAWP: 'Pulmonalarterieller Verschlussdruck, gleichbedeutend mit PCWP',
    PAD: 'Diastolischer Pulmonalarteriendruck',
    LAP: 'Linker Vorhofdruck',
    LVEDP: 'Linksventrikulärer enddiastolischer Druck',
    LVEDV: 'Linksventrikuläres enddiastolisches Volumen: die eigentliche Vorlast',
    SVR: 'Systemischer Gefäßwiderstand',
    PVR: 'Pulmonaler Gefäßwiderstand',
    MKS: 'Mitralklappenstenose',
    AKS: 'Aortenklappenstenose',
    TAVI: 'Kathetergestützter Aortenklappenersatz',
    KHK: 'Koronare Herzkrankheit',
    RCA: 'Rechte Koronararterie',
    LAD: 'Ramus interventricularis anterior der linken Koronararterie',
    HLM: 'Herz-Lungen-Maschine',
    IABP: 'Intraaortale Ballonpumpe',
    ACT: 'Aktivierte Gerinnungszeit, Steuerung der Heparinisierung',
    /* EKG und Rhythmus */
    EKG: 'Elektrokardiogramm',
    VHF: 'Vorhofflimmern',
    SVT: 'Supraventrikuläre Tachykardie',
    VT2: '',
    'AV-Block': 'Störung der Überleitung zwischen Vorhof und Kammer',
    WPW: 'Wolff-Parkinson-White-Syndrom: akzessorische Leitungsbahn',
    PTC: 'Posttetanic Count: Reizantworten nach tetanischer Reizung, misst tiefe Blockade',
    TOF: 'Train of four: vier Reize zur Messung der Muskelrelaxierung',
    /* Säure-Basen, Labor, Niere */
    BGA: 'Blutgasanalyse',
    BE: 'Basenüberschuss (base excess)',
    RTA: 'Renal tubuläre Azidose',
    GFR: 'Glomeruläre Filtrationsrate',
    RAAS: 'Renin-Angiotensin-Aldosteron-System',
    ADH: 'Antidiuretisches Hormon (Vasopressin)',
    ANP: 'Atriales natriuretisches Peptid',
    AKI: 'Aortenklappeninsuffizienz (in anderen Texten auch akute Nierenschädigung)',
    MKI: 'Mitralklappeninsuffizienz',
    /* Hämostase und Transfusion */
    PTT: 'Partielle Thromboplastinzeit: intrinsisches System',
    INR: 'International Normalized Ratio: standardisierte Thromboplastinzeit',
    TEG: 'Thrombelastografie',
    ROTEM: 'Rotationsthrombelastometrie',
    DIC: 'Disseminierte intravasale Gerinnung',
    PPSB: 'Prothrombinkomplex mit den Faktoren II, VII, IX und X',
    FFP: 'Gefrorenes Frischplasma',
    EK: 'Erythrozytenkonzentrat',
    TK: 'Thrombozytenkonzentrat',
    TRALI: 'Transfusionsassoziierte akute Lungenschädigung',
    TACO: 'Transfusionsassoziierte Volumenüberladung',
    vWF: 'Von-Willebrand-Faktor',
    HIT: 'Heparininduzierte Thrombozytopenie',
    /* Narkose und Pharmakologie */
    MAC: 'Minimale alveoläre Konzentration: halbe Patientenzahl bewegt sich nicht',
    TIVA: 'Total intravenöse Anästhesie',
    TCI: 'Zielwertgesteuerte Infusion nach berechneter Konzentration',
    PONV: 'Übelkeit und Erbrechen nach der Operation',
    PCA: 'Patientengesteuerte Analgesie',
    NSAR: 'Nichtsteroidale Antirheumatika',
    COX: 'Cyclooxygenase',
    NMDA: 'N-Methyl-D-Aspartat-Rezeptor',
    GABA: 'Gamma-Aminobuttersäure, wichtigster hemmender Transmitter',
    COMT: 'Catechol-O-Methyltransferase: baut Katecholamine ab',
    MAO: 'Monoaminoxidase: baut Katecholamine ab',
    'HWZ': 'Halbwertszeit',
    'Vd': 'Verteilungsvolumen',
    /* Neuro und Sonstiges */
    ICP: 'Intrakranieller Druck',
    CPP: 'Zerebraler Perfusionsdruck: MAP minus ICP',
    CBF: 'Zerebraler Blutfluss',
    SHT: 'Schädel-Hirn-Trauma',
    GCS: 'Glasgow Coma Scale',
    SAB: 'Subarachnoidalblutung',
    PDA: 'Periduralanästhesie',
    SPA: 'Spinalanästhesie',
    LA: 'Lokalanästhetikum',
    MH: 'Maligne Hyperthermie',
    ASA: 'American Society of Anesthesiologists, auch deren Risikoklassifikation',
    BMI: 'Body-Mass-Index',
    KG: 'Körpergewicht',
    IBW: 'Ideales Körpergewicht',
    RSI: 'Rapid Sequence Induction: Blitzeinleitung',
    LMA: 'Larynxmaske',
    CTG: 'Kardiotokografie: Herzfrequenz des Kindes und Wehen',
    HELLP: 'Schwangerschaftskomplikation mit Hämolyse, erhöhten Leberwerten und niedrigen Thrombozyten',
    'CO-Hb': 'Kohlenmonoxidhämoglobin',
    'Met-Hb': 'Methämoglobin: dreiwertiges Eisen, bindet kein O₂',
    '2,3-DPG': '2,3-Diphosphoglycerat: verschiebt die O₂-Bindungskurve nach rechts',
    ATP: 'Adenosintriphosphat',
    NAD: 'Nicotinamid-Adenin-Dinukleotid',
    EDAIC: 'Europäische Facharztprüfung für Anästhesiologie'
  };
  delete A.VT2;
  const K = Object.keys(A).filter(k => A[k]).sort((a, b) => b.length - a.length);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&');
  const RE = new RegExp('(?<![\\wÄÖÜäöüß/])(' + K.map(esc).join('|') + ')(?![\\wÄÖÜäöüß/])', 'g');
  const NEIN = 'ABBR,A,SCRIPT,STYLE,BUTTON,SUMMARY,INPUT,TEXTAREA,CODE'.split(',');

  /* Textknoten, die bearbeitet werden dürfen: nicht in SVG, Knöpfen, Links oder schon Ergänztem */
  const pruef = wurzel => ({
    acceptNode(n) {
      if (!n.nodeValue || n.nodeValue.length < 2) return NodeFilter.FILTER_REJECT;
      for (let p = n.parentElement; p && p !== wurzel.parentElement; p = p.parentElement) {
        if (p.namespaceURI && p.namespaceURI.indexOf('svg') > -1) return NodeFilter.FILTER_REJECT;
        if (NEIN.indexOf(p.tagName) > -1 || p.classList.contains('keinabk') || p.classList.contains('ae')) return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });

  /* Wandelt Textstellen im Baum in <abbr> um. Läuft nur über Textknoten, nie über Markup. */
  function markiere(wurzel) {
    if (!wurzel || !wurzel.querySelectorAll) return;
    const w = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT, pruef(wurzel));
    const tun = []; let n;
    while ((n = w.nextNode())) { RE.lastIndex = 0; if (RE.test(n.nodeValue)) tun.push(n); }
    for (const t of tun) {
      const frag = document.createDocumentFragment(); let i = 0, m; RE.lastIndex = 0;
      while ((m = RE.exec(t.nodeValue))) {
        if (m.index > i) frag.appendChild(document.createTextNode(t.nodeValue.slice(i, m.index)));
        const el = document.createElement('abbr');
        el.className = 'ab'; el.tabIndex = 0; el.title = A[m[1]]; el.dataset.ab = m[1]; el.textContent = m[1];
        frag.appendChild(el); i = m.index + m[1].length;
      }
      if (i < t.nodeValue.length) frag.appendChild(document.createTextNode(t.nodeValue.slice(i)));
      t.parentNode.replaceChild(frag, t);
    }
  }
  /* ---------- Alternativeinheiten ----------
     Der Buchtext bleibt stehen, die gebräuchliche zweite Einheit kommt klein dahinter.
     Umrechnung nur dort, wo sie klinisch üblich ist; erkannt wird der Zusammenhang
     an den Wörtern davor (Hb, Glukose, Partialdruck und so weiter). */
  const ZAHL = '\\d{1,4}(?:,\\d{1,2})?';
  const U = [
    { e: 'g/dl', zu: 'mmol/l', f: x => x / 1.6114, k: 1, wo: /(h(ä|ae)moglobin|\bhb\b|hkt|erythrozyt)/i },
    { e: 'mmol/l', zu: 'g/dl', f: x => x * 1.6114, k: 1, wo: /(h(ä|ae)moglobin|\bhb\b)/i },
    { e: 'mg/dl', zu: 'mmol/l', f: x => x / 18.02, k: 1, wo: /(glukose|glucose|blutzucker|\bbz\b|zucker)/i },
    { e: 'mmol/l', zu: 'mg/dl', f: x => x * 18.02, k: 0, wo: /(glukose|glucose|blutzucker|\bbz\b)/i },
    { e: 'mg/dl', zu: 'µmol/l', f: x => x * 88.4, k: 0, wo: /kreatinin/i },
    { e: 'mmHg', zu: 'kPa', f: x => x * 0.13332, k: 1, wo: /(p[aevx]?o[2₂]|p[aevx]?co[2₂]|partialdruck|dampfdruck|s(ä|ae)ttigungsdruck|horowitz|atmosph(ä|ae)rendruck|umgebungsdruck|luftdruck|alveolargas|blutgas)/i },
    { e: 'cmH₂O', zu: 'mmHg', f: x => x * 0.73556, k: 0 },
    { e: 'kPa', zu: 'mmHg', f: x => x / 0.13332, k: 0 }
  ];
  const zahl = (x, k) => x.toFixed(Math.abs(x) >= 100 ? 0 : k).replace('.', ',');
  const RU = new RegExp('(?<![A-Za-zÄÖÜäöüß\\d,])(' + ZAHL + ')(\\s*(?:bis|–|-)\\s*(' + ZAHL + '))?\\s*(' + U.map(u => u.e.replace(/[/()]/g, '\\$&')).join('|') + ')(?![\\wÄÖÜäöüß])', 'g');

  /* Liefert den Zusatz für eine Fundstelle oder '' */
  function um(vor, a, b, einheit, nach) {
    const u = U.find(u => u.e === einheit && (!u.wo || u.wo.test(vor))); if (!u) return '';
    if ((nach || '').indexOf(u.zu) > -1 || vor.indexOf(u.zu) > -1) return '';   // steht schon da
    if (/^\s*(je|pro|\/)/.test(nach || '')) return '';                              // Rate, kein Messwert
    const z = s => zahl(u.f(parseFloat(s.replace(',', '.'))), u.k);
    if (!isFinite(parseFloat(a.replace(',', '.')))) return '';
    return ' (≈ ' + z(a) + (b ? ' bis ' + z(b) : '') + ' ' + u.zu + ')';
  }

  function einheiten(wurzel) {
    if (!wurzel || !wurzel.querySelectorAll) return;
    const w = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT, pruef(wurzel));
    const tun = []; let n;
    while ((n = w.nextNode())) { RU.lastIndex = 0; if (RU.test(n.nodeValue)) tun.push(n); }
    for (const t of tun) {
      const v = t.nodeValue, frag = document.createDocumentFragment(); let i = 0, m, wasneu = false; RU.lastIndex = 0;
      while ((m = RU.exec(v))) {
        const zus = um(v.slice(Math.max(0, m.index - 70), m.index), m[1], m[3], m[4], v.substr(m.index + m[0].length, 60));
        if (!zus) continue;
        frag.appendChild(document.createTextNode(v.slice(i, m.index + m[0].length)));
        const s = document.createElement('span'); s.className = 'ae'; s.textContent = zus;
        frag.appendChild(s); i = m.index + m[0].length; wasneu = true;
      }
      if (!wasneu) continue;
      if (i < v.length) frag.appendChild(document.createTextNode(v.slice(i)));
      t.parentNode.replaceChild(frag, t);
    }
  }

  root.Abk = { A, markiere, einheiten, text: k => A[k], um };
})(self);

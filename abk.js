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

  /* Wandelt Textstellen im Baum in <abbr> um. Läuft nur über Textknoten, nie über Markup. */
  function markiere(wurzel) {
    if (!wurzel || !wurzel.querySelectorAll) return;
    const w = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue || n.nodeValue.length < 2) return NodeFilter.FILTER_REJECT;
        for (let p = n.parentElement; p && p !== wurzel.parentElement; p = p.parentElement) {
          if (p.namespaceURI && p.namespaceURI.indexOf('svg') > -1) return NodeFilter.FILTER_REJECT;
          if (NEIN.indexOf(p.tagName) > -1 || p.classList.contains('keinabk')) return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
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
  root.Abk = { A, markiere, text: k => A[k] };
})(self);

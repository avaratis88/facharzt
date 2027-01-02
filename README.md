# Facharzt-Lern-App

Lern-App für Richtig/Falsch-Fragen zur Facharzt- und EDAIC-Prüfung. Läuft im Browser und offline vom Home-Bildschirm, ohne Build und ohne fremde Bibliotheken.

**Dieses Repo enthält nur das Gerüst.** Fragen, Kommentare und Lernstand gehören nicht hierher. Die App ist beim ersten Öffnen leer.

## Funktionen

- 5-Minuten-Runde mit Wiedervorlage je Aussage, Antwort „sicher“ oder „geraten“
- Ziel ist ein erster Durchgang, in dem jede Aussage einmal sicher richtig war. Sicher Gewusstes kommt danach nur noch auf Wunsch
- Lernen nach Kapiteln, ab einer Buchseite oder nach Fragennummern („1-25, 40, 57“, verändert nichts außerhalb)
- Aussagen, Fragen und Textstellen merken und markieren
- Simulatoren: O₂-Bindungskurve, Säure-Basen-Haushalt, Frank-Starling, Kapnografie, Train of four, MAC und Alter, Hirndurchblutung, Klappenfehler, Anflutung volatiler Anästhetika, arterielle Druckmessung, laminare und turbulente Strömung
- Schaubilder zu Stoffwechselwegen, Kaskaden und Regelkreisen, einzelne Schritte antippbar; die Zuordnung zu den Fragen steht in der Inhaltsdatei (`#BILDER`)
- Abkürzungen wie FRC, PCWP oder MAC werden im Text erklärt: antippen oder mit der Maus darauffahren zeigt die Bedeutung (`abk.js`, eigene Kurzerklärungen)
- Alternativeinheiten stehen klein hinter dem Wert, wo sie klinisch üblich sind: Hb in mmol/l, Partialdrücke in kPa, Blutzucker in mmol/l, cmH₂O in mmHg (`abk.js`). Der Text selbst bleibt unverändert.
- Vertiefungen („Warum“, grün) stehen an der Karte, wenn das Buch nur das Ergebnis nennt. Quelle: `vertiefung.txt` neben der Notizdatei, Zeile `160a [B] Text || Quelle`, Belegstufe A/B/C wie bei den Notizen.
- Auswertung (Einstellungen, auf der Startseite erst nach dem ersten Durchgang): Trefferquote, Verlauf der letzten 14 Tage, Schwächen je Abschnitt mit Übungsknopf, Fehlerrichtung, „sicher, aber falsch“. Rechnet rückwirkend aus dem gespeicherten Lernstand, Themen unter acht bearbeiteten Aussagen gelten als zu dünn.
- Markieren geht in der Buchbegründung, in der gelben Notiz und im grünen „Warum“ (`S.h[...].f` = c/n/v, Text wird beim Rendern über `markHtml` gesucht).
- Hinweise zum Stichwort: Text auswählen, dann „Hinweise“ neben „Textstelle markieren“, oder der Knopf an der Frage und in der Antwortansicht. Zeigt Abkürzung, schon beantwortete Fundstellen mit Begründung, noch offene Fragen nur als Fundort (verrät also keine Lösung), passende Schaubilder und Simulatoren. Geht auch mit ganzen Passagen: Dann stehen die darin gefundenen Stichwörter zur Auswahl, und die Passage lässt sich als Ganzes ablegen. „Verstehe ich nicht“ legt das Wort mit Aussagen-ID unter `S.w` ab; es steht unter Gemerkt im eigenen Abschnitt „Nicht verstanden“ (blau, Fragezeichen) über den reinen Lesezeichen und geht über stand.json mit auf die anderen Geräte. Erklärungen kommen aus dem Abschnitt `#WORT` der Inhaltsdatei (`woerter.txt`, Zeile `Wort | [B] Text || Quelle`, bei vieldeutigen Wörtern mit Karte und Überschrift `Dies @338a: Titel | …`) und erscheinen am Stichwort und an der Karte; Status „Noch ohne Erklärung“ / „Neu erklärt“ / „Erklärt“.
- Antwortkarte (`buchtext`): Korrigiert eine Notiz die Buchlösung (`!` oder `~`), nennt die Kopfzeile beides („Laut Buch: … Nach Prüfung: …“, bei `~` „Nach heutigem Stand“), und die Reihenfolge ist „Das gilt“, „Warum“, „Das steht im Buch“. Sonst steht der Buchtext zuerst. Der Buchtext trägt immer die Überschrift „Das steht im Buch“ (`buchBlock`), meine Ergänzungen tragen ihre Belegstufe: A an Quelle geprüft, K am Leitlinienkompendium geprüft, B Fachwissen, C Vermutung.
- „Sicher?“: merkt eine Aussage zum Nachprüfen vor (`S.p[aussage] = {z, t, g}`), Liste unter Gemerkt im Abschnitt „Zum Nachprüfen“. Ergebnisse kommen aus dem Abschnitt `#PRUEF` der Inhaltsdatei (Zeile `318c 2027-01-02T16:30 [A] Text || Quelle`, Zeit in UTC) und stehen als „Nachgeprüft“ zuoberst an der Karte.
- Schlagwörter im Fragenstamm sind fett; ausgewählt wird über die Häufigkeit im ganzen Buch, die Antwortaussagen bleiben unangetastet.
- Verwechslungspaare und Prüfungsmodus mit Zeitlimit

Die Simulatoren und Schaubilder sind mit KI erstellte, vereinfachte Lernmodelle. Sie sind nicht für Entscheidungen am Patienten gedacht.

## Einrichten

1. Seite öffnen und zum Home-Bildschirm hinzufügen. Danach nur noch über das Symbol öffnen, weil das iPhone den Speicher trennt.
2. Inhalte laden: entweder die Datei `facharzt-inhalte.txt` auswählen oder ein privates Daten-Repo verbinden.

## Abgleich zwischen Geräten

Ein eigenes **privates** Repo hält `facharzt-inhalte.txt` und `stand.json`. Der Zugangsschlüssel ist ein „Fine-grained personal access token“, nur für dieses eine Repo und nur mit „Contents: Read and write“. Er bleibt auf dem Gerät und geht nur an api.github.com. Ohne Netz lernst du weiter, der Abgleich folgt beim nächsten Öffnen.

## Format der Inhaltsdatei

Der Parser steht in `core.js`, ein erfundenes Beispiel in `tests/test.js`. Notizen zu einer Aussage stehen als `! [A] Text || Quelle` darunter. `[A!]` bedeutet: Die Lösung der Vorlage ist vermutlich falsch. Gewertet wird dann die Korrektur, nicht die Vorlage (`soll()` in `core.js`). `[A!~]` bedeutet: Sie ist heute überholt, die Prüfung kann sie aber noch erwarten. Ein `?` am Ende, etwa `[A!?]`, heißt: Die Korrektur ist nur wahrscheinlich, die App schreibt „vermutlich“ dazu.

## Entwicklung

`node tests/test.js`. Bei Änderungen an App-Dateien die Cache-Version in `sw.js` erhöhen.

Schrift: Atkinson Hyperlegible Next, SIL Open Font License (`fonts/OFL.txt`).

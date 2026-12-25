# Neue Sprache einbauen

Gearbeitet wird im Zweig `sprache/xx` (von `main` aus). Nach `main` kommt nur eine vollständige Sprache, bei der alle Tests bestanden sind. Keine Datenbank ändern, nichts nutzen, das Geld kostet.

1. `git fetch`, dann den Zweig `sprache/xx` auschecken oder von `origin/main` neu anlegen. `source.txt` nicht neu ausgeben, solange die Sprache in Arbeit ist, sonst ändern sich die Nummern. Gibt es `mfit-i18n-xx.js` schon, ist die Sprache fertig.
2. `tools/i18n/source.txt` in Blöcken von etwa 400 Zeilen lesen. Spalten: Nummer, Englisch, bei kurzen Texten Deutsch als Hilfe für den Sinn.
3. Jeden Block selbst übersetzen und als `tools/i18n/parts/xx-01.txt`, `xx-02.txt` … speichern: `Nummer<Tab>Übersetzung`, eine Zeile pro Text. Kein Übersetzungsdienst, kein Skript, das Wörter ersetzt. Nach jeweils 4 Blöcken committen und pushen. Vorhandene Teile weiterverwenden.
4. `tools/i18n/parts/xx-meta.json` anlegen (Beispiel unten).
5. `node tools/i18n/build.cjs check xx`, alles Gemeldete beheben, dann `node tools/i18n/build.cjs build xx`. Unvollständige Sprachen kommen nicht in die App.
6. Test: `NODE_PATH=$(npm root -g) LANGS=xx SHOT=/tmp node tests/mfit-v272-more-languages.cjs`. Bilder von „heute“, „Training“ und „Einstellungen“ ansehen. Zu lange Texte kürzer übersetzen. Danach `tests/mfit-v249-languages.cjs`.
7. `origin/main` hereinholen. Konflikte in `i18n.js` oder `sw.js`: beide Sprachen behalten. Versionsnummer überall um 1 erhöhen (wie im letzten Versions-Commit, auch in den Tests), alle `tests/*.cjs` laufen lassen, dann nach `main` pushen. Schlägt ein Test fehl, nicht nach `main` pushen.

## Regeln für die Texte
- Einfach, freundlich, natürlich, Anrede per Du (die übliche lockere Form der Sprache). So kurz wie das Englische, Knöpfe besonders kurz.
- Fitness-Sinn beachten: Set = Trainingssatz, Rep = Wiederholung, Plate = Hantelscheibe oder Teller (deutsche Hilfe lesen), Rest = Pause, Log = eintragen.
- Platzhalter `{}`, `{1}` und `\n` unverändert behalten. Zahlen, Einheiten, MFit und Markennamen nicht ändern.
- Gesundheits- und Warnhinweise vollständig und genau übersetzen, nichts weglassen.

## Beispiel xx-meta.json (Spanisch)
`plural` braucht alle deutschen Wörter aus `PL` in `i18n.js` mit den Formen, die `Intl.PluralRules` für die Sprache kennt (one, few, many, other …).

    {"name":"Español","locale":"es-ES","date":"d/m/y","title":"MFit Performance — nutrición y fitness",
     "of":"de","row":" seguidos","join":{" und ":" y "," oder ":" o "," mit ":" con "},
     "plural":{"Übung":{"one":"ejercicio","other":"ejercicios"}}}

`extra` (freiwillig) enthält ganze deutsche Texte mit eigener Übersetzung, etwa `"4-Tage-Plan"`, wenn die Wortstellung anders ist, und die Sätze des Coachs. `{}` steht für einen eingesetzten Wert. Was der Coach auf Spanisch versteht, steht in `mfit-free-coach.js` (`spanish`), auf Französisch in `french`. Rezepttexte: `mfit-rtext.js` (`esLine`, `frLine`). Mitteilungen: `DONE` und `PUSH` in `sw.js`.

`rtl: true` für Sprachen von rechts nach links. Für Arabisch die Locale `ar-u-nu-latn` nehmen, damit Zahlen lesbar und rechenbar bleiben.

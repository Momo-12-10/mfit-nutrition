# MFit Performance

Installierbare Fitness- und Ernährungs-Web-App (PWA), gehostet über GitHub Pages.

## Funktionen
- Dashboard, Ernährungstagebuch, Makros, Wasser- und Schrittetracking.
- Barcode-Produktsuche über Open Food Facts sowie Lebensmittelauswahl mit ungefähren österreichischen Durchschnittswerten.
- Rezepte, Mahlzeiten-Favoriten, Wochenmenü und Einkaufsliste.
- Trainingsplanung, Übungsbibliothek, Workout-Logs, Trainingsanalyse und geschätzte Kraftwerte.
- Regenerations-Check-ins mit Wochenübersicht für Schlaf, Energie und Muskelkater.
- Körpermaße, lokale Datenspeicherung, CSV-Export und Backup/Wiederherstellung.
- Supabase-Konto mit bewusst manueller Cloud-Sicherung und Wiederherstellung.
- PWA-Installation und Offline-Grundfunktionen.

## Daten und externe Dienste
Einträge werden lokal im Browser gespeichert. Nach Anmeldung können MFit-Daten auf ausdrückliche Aktion in das private Supabase-Konto gesichert oder von dort wiederhergestellt werden. Es gibt derzeit keine automatische Hintergrund-Synchronisierung.

Bei der Barcode-Produktsuche wird die EAN an Open Food Facts übermittelt. Der Kamera-Barcode-Scan (html5-qrcode) ist in der App enthalten. Rezeptbilder können von externen Bildservern bezogen werden.

## Grenzen und Veröffentlichung
- Lebensmitteldaten und Nährwerte sind Schätzwerte; Verpackungsangaben haben Vorrang.
- Smart-Coach-Hinweise sind regelbasiert und keine generative KI oder medizinische Beratung.
- Geschätzte 1RM-Werte sind keine tatsächlichen Maximaltests.
- Browser-Erinnerungen und Schrittzählung über Gerätesensoren sind abhängig von Browser und Gerät.
- Vor einer öffentlichen Veröffentlichung müssen Datenschutzinformationen, Impressum, Nutzungsbedingungen, Rechte an Bildern und externen Daten sowie Tests auf iOS und Android geprüft werden.
- MFit ist derzeit eine Web-App/PWA und wurde nicht im App Store oder Google Play Store veröffentlicht.

## Version 110
- Korrigiert: Das bereits vorhandene Pro-Modul wird jetzt tatsächlich in der App geladen.
- Österreichische Lebensmittelauswahl und Wochenreport/CSV-Export sind dadurch verfügbar.
- Neue Regenerationsübersicht mit durchschnittlichem Schlaf, Energie, Muskelkater und Anzahl dokumentierter Check-ins der letzten sieben Tage.
- Service-Worker-Cache und PWA-Version aktualisiert.


## Version 111 — Performance Pro Suite

- Live-Workout mit mehreren Übungen, Sätzen, Gewichten und integriertem Pausentimer; abgeschlossene Einheiten werden in den bestehenden Trainingsverlauf übernommen.
- Personal-Records-Übersicht auf Basis der dokumentierten Trainingsdaten.
- Nutrition Pro mit Tagesübersicht der erfassten Makros, flexiblen Mahlzeitenideen und einer persistenten Einkaufsliste.
- Body Analytics mit Gewichtsverlauf und Verknüpfung zu den gespeicherten Körpermaßen.
- Recovery Pro mit zusätzlichem Stress- und Tagesform-Check-in.
- Personalisierbares Home-Dashboard sowie CSV-Monatsbericht und JSON-Export der Pro-Daten.
- Alle neuen Pro-Daten werden lokal auf dem Gerät gespeichert. Die bestehenden Ernährungs-, Trainings-, Profil- und Cloud-Backup-Daten werden nicht zurückgesetzt.

Hinweis: Mahlzeitenideen und Coach-Hinweise sind regelbasiert und keine generative KI. Die Pro-Erweiterung benötigt keinen zusätzlichen API-Schlüssel.


## Version 112 — weitere Performance-Extras

- Ernährungs-Assistent mit kontextbezogenen Antworten aus den heute gespeicherten Einträgen und flexiblen Mahlzeiten-/Regenerationsideen. Die Antworten sind regelbasiert, keine generative KI und keine medizinische Beratung.
- Muskelgruppen-Balance mit dokumentierten Arbeitssätzen der letzten sieben Tage.
- Lokaler Verlauf der letzten erfolgreichen Barcode-Scans mit schneller Wiederverwendung des Produktnamens.
- Trainings-Meilensteine für dokumentierte Aktivität; keine Belohnungen für Kaloriendefizite oder Gewichtsverlust.
- Theme Studio mit sechs Akzentfarben.
- Der Barcode-Scan nutzt weiterhin Open Food Facts und die bereits vorhandene Kamerafunktion. Produkt- und Nährwertangaben sollten mit der Verpackung abgeglichen werden.


## Version 113 — Sicherheitsverbesserungen

- Cloud-Authentifizierung und Backup-Logik auf eine zentrale Implementierung reduziert.
- Lokale MFit-Daten werden auf diesem Gerät einem Cloud-Konto zugeordnet; Uploads in ein anderes Konto werden blockiert.
- Vor Cloud- und Datei-Wiederherstellungen wird ein lokales Sicherheitsbackup erstellt.
- Wiederhergestellte Daten werden vor dem Ersetzen validiert und nach dem Schreiben überprüft; bei Fehlern wird ein Rollback versucht.
- Ein lokales Sicherheitsbackup kann über den Bereich Datensicherung zurückgespielt werden.
- Die Supabase-RLS-Konfiguration muss weiterhin im Supabase-Projekt überprüft und aktiviert werden; sie kann nicht aus dem Frontend bestätigt werden.


Supabase-RLS-Prüfung und Einrichtung: [SUPABASE_SECURITY_SETUP.md](./SUPABASE_SECURITY_SETUP.md).


## Version 179 — Datenschutz und Trainingstools

- Österreichischer Datenschutz-Entwurf und Impressums-Entwurf mit klar markierten Platzhaltern; vor Veröffentlichung müssen Verantwortlicher, Kontaktdaten, tatsächliche Hosting-/Transferdetails, Verträge und Aufbewahrungsfristen ergänzt und rechtlich geprüft werden.
- Ausdrückliche, nicht vorausgewählte Einwilligung für die Verarbeitung und optionale Cloud-Speicherung der selbst eingetragenen Gesundheitsdaten. Cloud-Upload wird ohne aktive Einwilligung blockiert; bestehende Konten müssen vor dem Upload zustimmen.
- Neue Trainingstools: Intervalltimer, Spieltag-Modus mit Packliste, sportartspezifisches Warm-up, Langhantel-Scheibenrechner, RPE-basierte Wochenbelastung, lokales Symptomtagebuch und Saisonphasenplan.
- Neue Fitnesskarten sind standardmäßig eingeklappt. Neue Beschriftungen sind in Englisch und Russisch ergänzt.
- Symptomtagebuch und Belastungsdaten werden lokal gespeichert; ein manueller Cloud-Upload kann sie bei erteilter Einwilligung mit übertragen.
- Keine bestehenden MFit-Datenschlüssel werden bei diesem Update zurückgesetzt.

**Prüfstatus:** JavaScript-Syntax aller sieben neuen Module sowie der zentralen App-Skripte wurde geprüft; das PWA-Manifest ist valides JSON. Ein echter Browser-/iPhone-Funktionstest und die rechtliche Prüfung der Entwürfe stehen noch aus.


## Version 210: neues App-Design

- Neue Startseite „Heute“ mit Wochenleiste, Kalorien-Anzeige, Makros, Trainingskarte, Bereitschaft, Wasser und Mahlzeiten.
- Trainingsmodus im Vollbild (`mfit-session.js`): Satz-Tabelle mit Werten vom letzten Mal, Pausentimer, Zusammenfassung mit Bestleistungen.
- Plus-Taste für schnelle Einträge, Ausdauer-Einheiten, Kraftverlauf und 12-Wochen-Aktivität (`mfit-app.js`).
- Ein Designsystem: `mfit-design.css` bestimmt das Aussehen, ältere Layoutregeln liegen in `mfit-base.css` in `@layer legacy`. Schrift: Sofia Sans (OFL), lokal eingebunden.
- Behoben: Wasser wird täglich zurückgesetzt, Einstellungen sowie Rezepte und Einkauf öffnen richtig, der Calisthenics-Plan ist wieder sichtbar.
- Neue Speicherschlüssel: `mfit_session_v210`, `mfit_active_plan_v210`, `mfit_endurance_v210`, `mfit_water_day`, `mfit_water_history`. Bestehende Daten bleiben erhalten.

## Version 220: 3D-Übungen und App-Gefühl

- Eigene 3D-Figur für alle Übungen mit Bewegung, Drehen per Wisch und markierten Muskeln (`mfit-3d.js`, `mfit-figures.js`, Bilder in `img/ex`). Grundkörper: MakeHuman (CC0), Darstellung: three.js (MIT). Quellen in `tools/3d`. Fremde Übungsfotos wurden entfernt.
- Fester App-Rahmen: Kopfzeile und Navigation bewegen sich nicht, kein Zoomen oder seitliches Verschieben, Startbild, Installationshinweis, neue App-Symbole.
- Konto: neues Formular für Anmelden und Konto erstellen, verständliche Meldungen. Supabase und Barcode-Scanner werden lokal ausgeliefert.
- Updates: alte und neue Dateien werden nicht mehr gemischt, die App lädt sich nach einem Update einmal selbst neu.

## Version 231
- `mfit-session.js`, `mfit-train.js`: eigene Vorlagen, Übung tauschen, Zeitlimit, Aufwärmsätze, Vergleich zum letzten Mal, Vorschläge, Trainer-Stimme (Sprachausgabe des Geräts)
- `mfit-skills.js`: Skill-Pfade und 3D-Muskelkarte
- `mfit-more.js`: Gewohnheiten, Gewichtstrend, Wochen- und Monatsrückblick, Abzeichen, Bild zum Teilen
- `mfit-friends.js`: Challenges per Link oder Code, ohne Server
- Tests: `tests/mfit-v231-training.cjs`, `tests/mfit-v231-more.cjs`

## Versionen 232 bis 244
- `mfit-words.js` Sprüche, `mfit-circuit.js` Zirkel/EMOM/AMRAP und geführte Routinen, `mfit-calendar.js` Kalender und Termine
- `mfit-recipes.js` Rezeptdetails, Essensplan, Einkaufsliste, `mfit-goals.js` Kraftziele, `mfit-football.js` Fußball, `mfit-search.js` Suche
- Bilder: `img/hero` (freigestellte Figuren, `tools/3d/hero.cjs`), `img/food` (Rezepte, `tools/food/food.py` mit Blender)
- Beim Zeichnen wird nur die offene Seite neu aufgebaut (`refresh()` in `mfit-app.js`)

## Produktdaten
`data/produkte.txt`: rund 15.000 Markenprodukte. Contains data from [Open Food Facts](https://world.openfoodfacts.org), made available under the [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Auch die hier gekürzte und bereinigte Fassung steht unter der ODbL 1.0. Der Programmcode ist davon nicht betroffen.

## Freundesgruppe (v259)

Die Bestenliste funktioniert ohne Server per Link. Für den Live-Stand einmal `supabase/friends-setup.sql` im Supabase SQL Editor ausführen. Die App erkennt das von selbst.

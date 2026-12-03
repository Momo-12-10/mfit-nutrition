# MFit v201 – Push-Testplan für Android und iPhone

Der Plan dokumentiert manuelle Gerätetests. Er versendet keine Benachrichtigungen selbst. Für aussagekräftige Ergebnisse sind physische Geräte und ein funktionierendes Push-Backend erforderlich.

## Android – Chrome

1. MFit in Chrome öffnen und über **App installieren** bzw. **Zum Startbildschirm hinzufügen** installieren.
2. Die installierte App starten und Push-Erinnerungen in MFit aktivieren.
3. Den Android-Berechtigungsdialog erlauben. In den App-/Website-Einstellungen die Benachrichtigungsfreigabe prüfen.
4. Eine Testmeldung aus dem vorgesehenen Push-Auslöser senden. Empfang bei geöffneter und im Hintergrund befindlicher App prüfen.
5. MFit vollständig schließen und eine weitere Testmeldung senden.
6. Mitteilung antippen und prüfen, ob MFit geöffnet bzw. fokussiert wird.
7. Push in MFit ausschalten und serverseitig kontrollieren, dass das Geräte-Abo abgemeldet ist.
8. Push erneut aktivieren und prüfen, ob das Abo korrekt neu gespeichert wird.
9. Systemberechtigung verweigern oder entziehen. MFit muss den Zustand korrekt anzeigen.

## iPhone – Safari / Home-Bildschirm-App

1. MFit in Safari öffnen, **Teilen > Zum Home-Bildschirm** wählen und die installierte Web-App starten.
2. Push in der installierten Web-App aktivieren. Web-Push unter iOS/iPadOS setzt ab Version 16.4 eine Home-Bildschirm-Web-App voraus.
3. Den iOS-Berechtigungsdialog erlauben. Unter **Einstellungen > Mitteilungen** die MFit-Web-App und ihre Berechtigungen prüfen.
4. Eine Testmeldung auslösen und Empfang bei geöffneter, im Hintergrund befindlicher und vollständig geschlossener Web-App prüfen.
5. Mitteilung antippen und das Öffnen/Fokussieren von MFit prüfen.
6. Push in MFit ausschalten und die serverseitige Abmeldung kontrollieren.
7. Mitteilungen in iOS widerrufen und prüfen, dass MFit keinen falschen Erfolgsstatus zeigt.
8. Web-App vom Home-Bildschirm entfernen und neu installieren. Prüfen, dass ein altes Abo nicht fälschlich als aktiv gilt.

## Gemeinsame Negativ- und Sicherheitstests

- Doppelte Aktivierung erzeugt keine doppelten Abos desselben Geräts.
- Abmelden, Kontolöschung und lokale Datenlöschung führen die vorgesehene Geräte-Abmeldung aus.
- Ein Gerät kann kein fremdes Abo mit einer anderen Geräteberechtigung löschen oder ändern.
- Push-Payloads enthalten keine Ernährungs-, Gewichts-, Symptom- oder Trainingsdetails.
- Ungültige Endpunkte werden bei Provider-Fehlern erkannt und bereinigt.
- Zeitzone sowie Sommer-/Winterzeit verändern Erinnerungszeiten nicht unerwartet.
- Bei Offline-Zustand wird kein Erfolg angezeigt, solange der Server die Änderung nicht bestätigt hat.
- Mehrere Geräte werden getrennt getestet und einzeln abgemeldet.

## Abnahmekriterien

Ein Test gilt nur dann als bestanden, wenn die Benachrichtigung auf dem physischen Gerät angekommen ist, der Tap die App korrekt öffnet und die serverseitige Abmeldung nachgewiesen wurde. Automatisierte Desktop-Tests oder Screenshots allein belegen keinen erfolgreichen iOS-/Android-Push-Empfang.

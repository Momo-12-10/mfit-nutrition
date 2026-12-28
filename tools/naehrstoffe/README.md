# data/naehrstoffe.txt

Vitamine, Mineralstoffe und Salz (Spalte `salz`, in g) je 100 g für die Lebensmittel aus `mfit-foods.js`.

Quelle: Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 – Deutsche Nährstoffdatenbank. Karlsruhe. DOI 10.25826/Data20251217-134202-0. Lizenz CC BY 4.0.

`zuordnung.json`: MFit-Name → BLS-Code. `A:.6+B:.4` ist eine Mischung nach Gewicht (zum Beispiel Wurstsemmel), `*` heißt: auf die Kalorien des MFit-Lebensmittels umgerechnet (anderer Wassergehalt).

Regeln: Leeres Feld = keine Angabe, nie 0. Spuren und Werte unter der Nachweisgrenze zählen als 0. Vitamin A in RAE, Folat und Niacin als Äquivalente (so wie die Richtwerte). Markenprodukte bekommen keine Werte. Unsichere Zuordnungen bleiben leer.

Salz ist strenger als der Rest, weil es stark davon abhängt, wer würzt. Kein Salzwert steht bei: Gerichten und Mischungen nach BLS-Rezept, belegten Semmeln, berechneten Kuchen und Süßspeisen, Lebensmitteln, die nur einem ähnlichen BLS-Eintrag zugeordnet sind, und Produkten, bei denen es gesalzene und ungesalzene gibt (zum Beispiel Pistazien, passierte Tomaten, Erdnussbutter, Mineralwasser). Rezepte in der App bekommen keinen Wert. Gekochte Nudeln, Reis und Hülsenfrüchte gelten ohne Salz im Kochwasser.

# 3D-Übungsmodelle

- `moves.js`: zwei Körperhaltungen je Übung, Geräte, Muskeln, Kamerawinkel und Zuordnung der Übungsnamen.
- `engine.js`: Figur, Gelenkberechnung, Geräte, Anzeige (three.js, MIT).
- `body.py`: erzeugt den Körper aus MakeHuman (CC0, github.com/makehumancommunity/makehuman, Ordner `mh`), sportliche Form über `SH`. Danach `detail.py`, Ergebnis nach `models/mfit-body.bin`.
- `detail.py`: verstärkt die Muskeln und rechnet weiche Schatten ein (einmal, nach `body.py`).
- `gen.cjs`, `hero.cjs`: rendern `img/ex` und die freigestellten Bilder (danach beschneiden, `img/hero`). `WORK` ist der Ordner mit `m3d.js` (Bündel), `body.bin` und `shot3d.html`.

Bündeln: `esbuild engine.js --bundle --format=esm --minify --outfile=../../mfit-3d.js`

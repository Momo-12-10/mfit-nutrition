# 3D-Übungsmodelle

- `moves.js`: zwei Körperhaltungen je Übung, Geräte, Muskeln, Kamerawinkel und Zuordnung der Übungsnamen.
- `engine.js`: Figur, Gelenkberechnung, Geräte, Anzeige (three.js, MIT).
- `body.py`: erzeugt `models/mfit-body.bin` aus dem MakeHuman-Grundkörper (CC0).
- `gen.cjs`: rendert die Vorschaubilder nach `img/ex`.

Bündeln: `esbuild engine.js --bundle --format=esm --minify --outfile=../../mfit-3d.js`

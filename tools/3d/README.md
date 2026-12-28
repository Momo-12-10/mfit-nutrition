# 3D-Übungsmodelle

- `moves.js`: zwei Körperhaltungen je Übung, Geräte, Muskeln, Kamerawinkel und Zuordnung der Übungsnamen.
- `engine.js`: Figur, Gelenkberechnung, Geräte, Anzeige (three.js, MIT).
- `body.py`: erzeugt den Körper aus MakeHuman (CC0, github.com/makehumancommunity/makehuman, Ordner `mh`), sportliche Form über `SH`. Danach `detail.py`, Ergebnis nach `models/mfit-body.bin`.
- Frau: `SEX=female python body.py`, dann `detail.py`, Ergebnis nach `models/mfit-body-w.bin`; Bilder mit `OUT=img/w/ex` und nach `img/w/hero`. Zopf und Sporttop sind in `engine.js`.
- `detail.py`: verstärkt die Muskeln und rechnet weiche Schatten ein (einmal, nach `body.py`).
- `gen.cjs`, `hero.cjs`: rendern `img/ex` und die freigestellten Bilder (danach beschneiden, `img/hero`). `WORK` ist der Ordner mit `m3d.js` (Bündel), `body.bin` und `shot3d.html`.

- `add.cjs`: rendert nur die genannten neuen Übungen für Mann und Frau, z. B. `WORK=… node add.cjs calfSit,toeRaise`. Alles andere bleibt gleich.
- Muskeln 16 bis 18 (Innenschenkel, Schienbein, seitliche Hüfte) hat das Körpermodell nicht. `engine.js` legt sie nach der Lage darüber (`zone`).
- `moves.js` und `mfit-figures.js` enthalten beide die Zuordnung der Namen (`RX`). Immer beide ändern.

Bündeln: `esbuild engine.js --bundle --format=esm --minify --outfile=../../mfit-3d.js`

# Bilder im Studio-Stil

- `gen.py`: Übungsbilder aus Open Exercise Illustrations (CC0), Aufruf steht in der Datei. Übungen ohne passendes Bild bekommen Kopien von `stand` und stehen in `mfit-figures.js` in `NONE`.
- `muscles/`: Muskelfigur vorne und hinten (`img/ex/muscle-base.webp`) und die Masken der 18 Muskeln (`img/ex/muscle-masks.webp`, 6 x 3 Felder). Grundlage ist der Körper aus `tools/3d` (MakeHuman, CC0). Das fertige 3D-Bündel `mfit-3d.js` und `models/mfit-body.bin` liegen im Stand 30ff9f9 (Zweig training/alles). Als `m3d.js` und `body.bin` neben `shot.html` legen, in `m3d.js` nach `gEye*=1.-lid;}}` einfügen: `if(vM<.5){diffuseColor.rgb=vColor.rgb*min(vA,1.05);gHair=0.;gEye=0.;}`. Dann `node r.cjs`, `python3 post.py ../../../img/ex`.
- `muscles/shotx.html`, `rx.cjs`, `postx.py`: neun eigene Übungsbilder mit derselben Figur (Gesicht und Brust geglättet). Nach `node rx.cjs`: `python3 postx.py <Repo> <images der Sammlung>`.

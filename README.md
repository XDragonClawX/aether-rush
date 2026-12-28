# Aether Rush · Lunar Veil

Three.js-Flugrennspiel · Prototyp 0.2

![Freiflug](Freiflug-0.2.jpg)

## Spielen

[**Im Browser spielen**](https://xdragonclawx.github.io/aether-rush/)


Das Repository herunterladen, das ZIP entpacken und **index.html** in einem Browser mit WebGL 2 öffnen. Alle Spieldaten sind eingebettet. Für den Flug ist keine Internetverbindung erforderlich.

Mit **Enter** beginnt der Zeitflug über 4,8 km. Jedes der 16 verpassten Tore kostet drei Sekunden. Mit **F** startest du den Freiflug ohne Anzeigen und Tore. Ein erneuter Druck startet ein neues Rennen.

| Taste | Funktion |
|---|---|
| A / D | Links und rechts lenken |
| W / S | Steigen und sinken |
| Leertaste | Boost nutzen, unter 6 m Höhe ohne Boost aufladen |
| Q | Grafikqualität wechseln |
| P | Pausieren und fortsetzen |
| R | Rennen neu starten |

## Entwicklung

Mit Node.js 22 und npm im Projektordner ausführen.

```sh
npm ci
node build.cjs
```

Der Build erzeugt index.html aus v2.js, v2.html, vol.bin, cosmos.jpg und puffs.png. Die Lizenz von Three.js liegt in THREE-LICENSE.txt und ist in der HTML-Datei enthalten.

### Texturen neu erzeugen (optional)

Die Texturen sind bereits enthalten. Zum Neuerstellen im Projektordner werden Python 3, NumPy, SciPy und Pillow benötigt. cosmos.py liest dabei sky.py als Vorlage.

```sh
python cosmos.py
python puff.py
python volume.py
node build.cjs
```

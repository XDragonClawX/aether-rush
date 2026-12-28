# Aether Rush · Lunar Veil

Three.js-Flugrennspiel · Prototyp 0.5

![Startfeld auf Lunar Veil](Rennen-0.5.jpg)

Die Kestrel 03 hat zwei Plasmatriebwerke. Im Boost wechseln die Leuchtspuren von Cyan zu Violett. Die Kamera folgt der Schräglage und erweitert beim Beschleunigen das Sichtfeld.

## Spielen

[**Im Browser spielen**](https://xdragonclawx.github.io/aether-rush/)


Das Repository herunterladen, das ZIP entpacken und **index.html** in einem Browser mit WebGL 2 öffnen. Alle Spieldaten sind eingebettet. Für den Flug ist keine Internetverbindung erforderlich.

### Rennen oder Zeitflug

Im Rennen startest du nach einem Countdown von Platz fünf gegen Vega, Echo, Nyx, Sol und Ion. Wähle Einsteiger, Sport oder Profi. Die Piloten steuern selbst, weichen anderen Schiffen aus, wählen an den Gabelungen eigene Linien und nutzen Boost. Die Schiffe können sich ohne Kollisionsschaden passieren.

Die Positionsanzeige zeigt die Reihenfolge auf der Strecke. Positive Meterangaben kennzeichnen einen Vorsprung des Gegners, negative einen Rückstand. An den Gabelungen zählt für den Vergleich der Fortschritt entlang der gemeinsamen Streckenachse. Im Ziel werden die noch offenen Flüge zu Ende simuliert. Die Gesamtzeit inklusive Torstrafen entscheidet über den Rang. Bei Gleichstand zählt die kürzere reine Flugzeit.

Im Zeitflug bleibst du allein und startest sofort.

### Strecken

Wähle die Strecke im Startmenü und starte mit **Enter**. Beide Strecken haben 24 Tore. Pro verpasstem Tor kommen drei Sekunden zur Flugzeit hinzu.

- **1 · Lunar Veil** bietet weite Kurven und stärkere Flughilfe.
- **2 · Nova Rift** hat engere Kurven, weniger Unterstützung und einen Aufstieg bis zum Tor auf 168 m Höhe.

An Tor 6 und 16 teilt sich der Kurs. Fliege durch das türkise Tor links unten für die breite Tiefroute oder durch das pinke Tor rechts oben für die engere Höhenroute. Wenn du das pinke Einstiegstor triffst, erhältst du bis zu 30 Prozentpunkte Boostenergie. Wenn du beide Tore verfehlst, zählt der nähere Weg und du erhältst die normale Zeitstrafe. Die Wege treffen sich an Tor 10 und 20 wieder.

Die Flughilfe folgt einem Teil der Kurven und Höhenänderungen. Mit A/D und W/S korrigierst du die Fluglinie. Mit **F** startest du den Freiflug ohne Anzeigen und Tore. Ein erneuter Druck startet ein neues Rennen.

| Taste | Funktion |
|---|---|
| M | Im Menü zwischen Rennen und Zeitflug wechseln |
| 1 / 2 | Strecke im Menü wählen |
| Esc | Zurück zur Streckenwahl |
| A / D | Links und rechts lenken |
| W / S | Steigen und sinken |
| Leertaste | Boost nutzen, unter 6 m Höhe ohne Boost aufladen |
| C | Zwischen normaler und naher Verfolgerkamera wechseln |
| Q | Grafikqualität wechseln |
| P | Pausieren und fortsetzen |
| R | Rennen neu starten |

## Entwicklung

Mit Node.js 22 und npm im Projektordner ausführen.

```sh
npm ci
node race.test.cjs
node build.cjs
```

Der Build erzeugt index.html aus game.js, race.js, course.js, kestrel.js, game.html, vol.bin, cosmos.jpg und puffs.png. Die Lizenz von Three.js liegt in THREE-LICENSE.txt und ist in der HTML-Datei enthalten.

### Texturen neu erzeugen (optional)

Die Texturen sind bereits enthalten. Zum Neuerstellen im Projektordner werden Python 3, NumPy, SciPy und Pillow benötigt. cosmos.py liest dabei sky.py als Vorlage.

```sh
python cosmos.py
python puff.py
python volume.py
node build.cjs
```

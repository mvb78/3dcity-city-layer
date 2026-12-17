# 3DCITY.LIVE — Bedienungsanleitung (Deutsch)

> [English](MANUAL-en.md) · [Français](MANUAL-fr.md) · [Nederlands](MANUAL-nl.md).

## 1. Was ist 3DCITY.LIVE?

[3DCITY.LIVE](https://3dcity.live) sind spielbare 3D-Welten realer Städte, die **komplett im Browser** laufen — ohne
Download, ohne Konto, ohne Installation. Du läufst oder fliegst als gewählte Figur durch die
Gassen, erlebst die Stadt live um dich herum und kannst andere Besucher in Echtzeit sehen.

Live-Städte:

| Stadt | Website | 3D-Welt |
|---|---|---|
| Aachen | [aachen.3dcity-live](https://aachen.3dcity.live) | [world.aachen.3dcity.live](https://world.aachen.3dcity.live) |
| Düsseldorf | [duesseldorf.3dcity.live](https://duesseldorf.3dcity.live) | [world.duesseldorf.3dcity.live](https://world.duesseldorf.3dcity.live) |
| Utrecht | [utrecht.3dcity.live](https://utrecht.3dcity.live)  | [world.utrecht.3dcity.live](https://world.utrecht.3dcity.live) |

Die Welten entstehen aus **freien, offenen Daten** (OpenStreetMap, amtliche 3D-
Gebäudemodelle, Fahrpläne, Wetterstationen, …).

## 2. Voraussetzungen

- Aktueller Desktop-Browser (Chrome, Edge, Firefox, Safari) — der Standardmodus nutzt WebGL.
- Smartphones/Tablets funktionieren ebenfalls: Die Welt schaltet automatisch auf den leichteren
  Modus („lite").
- Optional: WebGPU (neueste Chrome/Edge/Safari) für einen neueren Rendering-Pfad — siehe §8.
- Eine Internetverbindung; der erste Download lädt die Stadt (einige Dutzend MB), danach
  zwischenspeichert der Browser viel davon (offline für alles, was schon geladen ist).

## 3. Erste Schritte

1. Öffne die Stadtwebsite und drücke den Button **„3D-Welt betreten"** (oder gehe direkt auf
   die `world.`-Adresse). Du landest auf der **Startkarte**: ein Stadtbild, Schnellreise-Ziele
   und ein **„Los geht's"**-Button.
2. Drücke **Los geht's** — der Browser fragt nach der Maussteuerung („Zeigersperre"). Klicke
   jederzeit ins Bild, um die Maus zurückzuholen; **Esc** gibt sie frei.
3. Beim allerersten Besuch erklärt eine kurze **Einführung** (vier Karten) die Grundlagen.
   Du kannst sie im Menü erneut öffnen (☰ → Hilfe).

## 4. Steuerung

### Tastatur & Maus (PC)

| Taste / Aktion | Wirkung |
|---|---|
| `W A S D` / Pfeiltasten | gehen |
| `Shift` (halten) | rennen |
| Maus | umsehen (Empfindlichkeit unter ☰ → Steuerung) |
| `Leertaste` | springen (beim Fliegen: aufsteigen) |
| `F` | Fliegen an/aus |
| `E` / `Q` | auf / ab beim Fliegen |
| `V` | Ansicht: Augen / Figur von hinten |
| Mausrad | Karte zoomen (in der Figurenansee mit `Ctrl`: Kameradistanz) |
| `/` | Ort suchen |
| `R` | Route zum Suchziel gehen |
| Klick auf die Karte | dorthin gehen (bei freier Maus: `Alt` halten und klicken) |
| `W A S D` beim Autogehen | Autogehen beenden |
| `K` | Karte an/aus · `N` Karte drehen / Nord oben · `+` `−` Karte zoomen |
| `G` | „Max"-Grafik an/aus (lädt neu) |
| `M` | Ton an/aus |
| `I` | Technik-Info (FPS, Draw Calls, GPU-Zeiten) |
| `X` | Kollisionswände einblenden |
| `H` | Hilfe (alle Tasten, Buttons, Gesten) |
| `Esc` / `Tab` | Schnelles Menü (die Welt läuft weiter) |
| `Alt` (halten) | Maus kurz freimachen (auch Mittel-Maus-Taste) |
| `P` | Spieler: Name, Figur, wer online ist |
| `Enter` | am Bahnhofs-Eingang: Halle betreten oder verlassen |
| `1`–`6` | Emotes (6 = „Ich bin hier") |

### Touch (Smartphone/Tablet)

- **Linker Stick** — gehen; je weiter du drückst, desto schneller; am Rand rennst du.
- **Rechter Stick** — umsehen; je weiter, desto schneller.
- **Finger ziehen** über den freien Bildschirm — umsehen (mit etwas Trägheit).
- **Auf die Straße tippen** — deine Figur läuft den Gehwegen dorthin.
- **Kneifen** — zoomen (in der Figurenansee: Kameradistanz); **zwei Finger drehen** — Ansicht drehen.
- Buttons: ⤒ springen, 🕊 fliegen, 👁 Ansicht, und ein Kontext-Button neben dem Sprung (Tafel
  lesen, dorthin gehen, stoppen).
- Obere rechte Leiste: 🗺 Karte · 🔍 Suche · ☰ Menü. 👥 öffnet die Spielerliste.

### Gamepad (Standardbelegung)

Linker Stick gehen · rechter Stick umsehen · `A` springen · `B`/`R3` Ansicht · `X` fliegen ·
`Y` Karte · `LB`/`RB` ab/auf beim Fliegen · `LT` oder `L3` rennen · `Start` Hilfe.

## 5. Fortbewegung

- **Autogehen**: Ort suchen (`/`), Ergebnis wählen, `R` drücken — oder auf die Karte tippen /
  auf Touch eine Stelle antippen. Deine Figur läuft das echte Wegenetz zum Ziel; jede
  Bewegungstaste bricht es ab.
- **Schnellreise**: Die Startkarte und ☰ → Reisen listen bekannte Orte (Dom, Rathaus, Bahnhof,
  Plätze …). Ein Sprung endet mit dem Ziel im Blick.
- **GPS**: ☰ → Reisen → „Starte an meinem Standort" nutzt deine Browser-Position **einmalig,
  nur auf Zuruf** — sie verlässt deinen Browser nie und bewegt dich nur in der Welt.
- **Fliegen**: `F` drücken, um den Boden zu verlassen — praktisch, um die Stadt von oben zu
  überblicken.

## 6. Eine Stadt, die lebt

Die Welt ist kein statisches Modell — sie zeigt **echte, aktuelle Daten**, wo es sie gibt:

- **Wetter & Jahreszeit**: Regen, Schnee, Wolken, nasse Straßen, Schneedecke und Frost folgen
  **gemessenen** Wetterstationsdaten; Laub, Blüte und Herbstfarben folgen dem echten Datum.
  Tag und Nacht laufen nach Stadtzeit (Glocken läuten zur richtigen Stunde).
- **Verkehr**: Autos fahren das OSM-Straßennetz; Ampeln laufen nach abgeleiteten Zyklen
  (klar als solche gekennzeichnet). Leihräder und E-Scooter erscheinen live aus den Sharing-
  Diensten. Parkleitsysteme zeigen die **live freien Plätze** der Garagen.
- **Öffentlicher Verkehr**: Busse folgen dem amtlichen Fahrplan (Positionen zwischen Halten
  sind fahrplan-abgeleitet — es gibt keinen Live-Funk); Züge laufen auf den Geleisen; die
  Hauptbahnhof-Halle hat eine Abfahrtsanzeige (am Eingang `Enter` drücken, um hinein zu gehen).
- **Flugzeuge**: Luftverkehr über der Stadt, live per ADS-B.
- **Fußball**: nächste und aktuelle Spiele, Tore mit Minute und Schütze, live von OpenLigaDB
  — und wie viele Fans im Altstadtviertel die Vereinsfarben tragen (abgeleitet, gekennzeichnet).
- **Alltagsstadt**: an Abfuhrtagen stehen die Tonnen am Straßenrand und ein Truck fährt die
  Straße ab; Mensa-Speisepläne (OpenMensa), Banken/Geldautomaten/Geldwechsel, Spielplätze,
  Sportplätze und Defibrillatoren, öffentliche Gebäude mit Öffnungszeiten **und deren Basis**.
- **Sehen & Kultur**: Infotafeln an Denkmälern mit Texten aus Wikipedia (CC BY-SA),
  Stolpersteine, Wahrzeichen (Aachen Dom, Rathaus, Elisenbrunnen), Plakate und
  **Stempel-Touren** — geführte Spaziergänge mit Entdeckeraufgaben und Stempel-Pass.
- **Klang**: aufgenommene Stadtklängen in der Welt platziert (Regen, Vögel, Stadt, Baustelle …),
  gesteuert von denselben Live-Daten wie das Bild; optional lokales Radio live (standardmäßig
  aus, im Klangpanel wählbar).
- **Menschen**: simulierte Fußgänger laufen die Gehwege ab (im Menü abschaltbar).

## 7. Andere Besucher (Multiplayer)

- Du kannst andere Besucher in derselben Stadt sehen: ihren gewählten Namen, Figur, Position
  und **sechs Emotes** (Tasten `1`–`6`; `P` öffnet das Spieler-Panel).
- Bis zu 200 Spieler pro Stadt; Positionen werden 5-m pro Sekunde gesendet.
- Multiplayer abschalten mit `?mp=0` in der URL oder im Menü („Mitspieler").

## 8. Einstellungen & Grafik

Öffne das Menü mit `Esc`/`Tab` oder ☰. Reiter: **Reisen · Grafik · Welt · Klang · Steuerung ·
Hilfe**. Alles Gespeicherte bleibt erhalten (localStorage); ein URL-Parameter gewinnt weiterhin.

Grafik-Auswahl:

- **auto** — die Welt entscheidet (Handys bekommen lite-Modus).
- **lite** — erzwungener Low-Modus für Phones/Tablets: kleinere Texturen, drei Qualitäts-
  Zwischenstufen (basis/plus/hoch), die sich automatisch an dein Gerät anpassen.
- **normal** — Desktop-Standard.
- **max** — für eine dedizierte GPU der RTX-4070-Klasse (`G`-Taste schaltet um, lädt neu):
  höhere Auflösung, weiche Schatten (PCSS), Ambient Occlusion, Screen-Space-Reflexionen,
  Lichtschächte. Nie automatisch aktiviert — es würde Laptops schaden.
- **webgpu / webgpu-max** — opt-in experimenteller Rendering-Pfad (neueste Browser): dieselbe
  Stadt durch WebGPU statt WebGL. Manche Effekte können weiterhin als neutrale Platzhalter-
  Farben erscheinen, solange Ports abgeschlossen werden (die Statuszeile sagt dir, welche
  Programme offen sind).

Weitere Einstellungen: Look-/Stil-Presets, Sprache, Lautstärke, Maus-Empfindlichkeit & invertierte
Umsehen, einzelne Live-Daten-Module an/aus (Busse, Flugzeuge, Spieler, Fußgänger, Autos,
Fernblick, …).

## 9. Sprache & Barrierefreiheit

- Die Welt spricht **Deutsch, Englisch, Französisch und Niederländisch** — Wähle die Sprache im
  Menü; die Websites und die Welten jeder Stadt folgen der Standardsprache der Stadt (Utrecht:
  Niederländisch).
- **H** öffnet das vollständige Hilfe-Overlay (jede Taste, jeder Button, jede Geste).
- Kontext-Hinweise erscheinen nur, wenn sie passen (fliegen, freie Maus, Route gesetzt, vor
  einer Infotafel) und verschwinden nach einigen Sekunden.
- Touch-Nutzer bekommen virtuelle Sticks, große Buttons und Tap-to-Walk; Gamepads werden
  unterstützt.

## 10. Privatsphäre & Daten

- **Kein Konto, keine Registrierung, keine Tracking-Cookies.** Multiplayer-Daten (Name,
  Position, Emotes) leben nur im Speicher und sind weg, wenn du gehst. Es gibt keinen Chat.
- Die GPS-Funktion sendet deine Position niemals irgendwohin — sie wird nur lokal in deinem
  Browser benutzt.
- Alle Karten-/Gebäudedaten stammen aus freien, offen lizenzierten Quellen (OpenStreetMap
  ODbL, amtliche Geobasisdaten, DWD-Wetter, GTFS-Fahrpläne, CC0/CC-BY-Assets).
  Nennung erfolgt in den Credits jeder Welt und auf den Websites.

## 11. Fehlerbehebung

| Problem | Was versuchen |
|---|---|
| Welt ist langsam / ruckelt | Menü → Grafik → lite; oder warten — die Welt misst deine FPS und senkt die Qualität von selbst. `I` zeigt die Technik-Info. |
| Schwarzer Bildschirm oder Rendering-Fehler | Die Welt hat einen **Safe Mode**: Nach einem Absturz senkt sie beim nächsten Start automatisch die Grafikstufe. Einmal neu laden; wenn es bleibt, eine niedrigere Stufe im Menü wählen. |
| Maus sieht nicht umher | Klicke ins Bild, um die Maus zu fangen; `Alt` gibt sie wieder frei. |
| Kein Ton | `M` schaltet Ton um; prüfe den Klang-Reiter (Radio ist standardmäßig aus). |
| Handy zeigt nichts / Browser-Tab stirbt | Nutze lite-Modus (`?lite=1`); die Handy-GPU hat wenig Speicher — die Welt verkleinert Texturen in lite automatisch. |
| Multiplayer stört dich | `?mp=0` oder Menü → Welt → Spieler aus. |
| WebGPU-Pfad zeigt graue Blöcke | Manche Shader-Programme sind noch nicht portiert — sie rendern als neutrale Farben und werden in der Statusmeldung gelistet. Nutze `?gfx=normal` für den vollen Look. |


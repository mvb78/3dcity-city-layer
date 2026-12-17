# 3DCITY.LIVE — Gebruikershandleiding (Nederlands)

> Begeleidend document bij `TECHNICAL.md` (zelfde map). Ook beschikbaar in
> [English](MANUAL-en.md) · [Deutsch](MANUAL-de.md) · [Français](MANUAL-fr.md).

## 1. Wat is 3DCITY.LIVE?

3DCITY.LIVE zijn speelbare 3D-werelden van echte steden die **volledig in je browser** draaien —
zonder download, zonder account, zonder installatie. Je loopt of vliegt als gekozen figuur door
de straten, ziet de stad levend om je heen en kunt andere bezoekers in realtime zien.

Live steden:

| Stad | Website | 3D-wereld |
|---|---|---|
| Aken | [aachen.3dcity-live](https://aachen.3dcity.live) | [world.aachen.3dcity.live](https://world.aachen.3dcity.live) |
| Düsseldorf | [duesseldorf.3dcity.live](https://duesseldorf.3dcity.live) | [world.duesseldorf.3dcity.live](https://world.duesseldorf.3dcity.live) |
| Utrecht | [utrecht.3dcity.live](https://utrecht.3dcity.live)  | [world.utrecht.3dcity.live](https://world.utrecht.3dcity.live) |

De werelden zijn gebouwd uit **vrije, open data** (OpenStreetMap, officiële 3D-
gebouwmodellen, openbaar vervoer tijdschema's, weergegevens, …).

## 2. Vereisten

- Een actuele desktopbrowser (Chrome, Edge, Firefox, Safari) — de standaardmodus gebruikt WebGL.
- Smartphones/tablets werken ook: de wereld schakelt automatisch naar de lichtere modus
  ("lite").
- Optioneel: WebGPU (nieuwste Chrome/Edge/Safari) voor een nieuwer renderingpad — zie §8.
- Een internetverbinding; de eerste laadbeurt downloadt de stad (een paar tientallen MB),
  daarna cachet de browser veel ervan (offline werkt voor wat al geladen is).

## 3. Eerste stappen

1. Open de stadswebsite en druk op de knop **"Betreed de 3D-wereld"** (of ga rechtstreeks naar
   het `world.`-adres). Je komt op de **startkaart**: een stadsfoto, snelreis-doelen en een
   **"Let's go"**-knop.
2. Druk op **Let's go** — de browser vraagt om muursturing ("pointer lock"). Klik op elk moment
   in de afbeelding om de muis terug te pakken; **Esc** maakt hem vrij.
3. Bij je eerste bezoek legt een korte **introductie** (vier kaarten) de basics uit. Je kunt
   hem opnieuw openen uit het menu (☰ → Help).

## 4. Besturing

### Toetsenbord & muis (pc)

| Toets / actie | Effect |
|---|---|
| `W A S D` / pijltjes | lopen |
| `Shift` (ingedrukt) | rennen |
| muis | rondkijken (gevoeligheid onder ☰ → Besturing) |
| `Spatie` | springen (tijdens vliegen: omhoog) |
| `F` | vliegen aan/uit |
| `E` / `Q` | omhoog / omlaag tijdens vliegen |
| `V` | zicht: ogen / figuur van achteren |
| scrollwiel | kaart zoomen (in figuurweergave met `Ctrl`: camera-afstand) |
| `/` | een plek zoeken |
| `R` | het pad naar het zoekdoel lopen |
| klik op de kaart | daarheen lopen (vrije muis: `Alt` ingedrukt houden en klikken) |
| `W A S D` tijdens auto-walk | auto-walk stoppen |
| `K` | kaart aan/uit · `N` kaart draaien / noord boven · `+` `−` kaart zoomen |
| `G` | "max"-graphics aan/uit (herlaadt) |
| `M` | geluid aan/uit |
| `I` | techninfo (fps, draw calls, GPU-tijden) |
| `X` | botsingsmuren tonen |
| `H` | help (alle toetsen, knoppen, gebaren) |
| `Esc` / `Tab` | snelmenu (de wereld loopt door) |
| `Alt` (ingedrukt) | muis kort vrijmaken (ook middelste muisknop) |
| `P` | spelers: naam, figuur, wie online is |
| `Enter` | bij de stationsingang: de zaal in of uit |
| `1`–`6` | emotes (6 = "Ik ben er") |

### Touch (smartphone/tablet)

- **Linker stick** — lopen; hoe verder je duwt, hoe sneller; aan de rand ren je.
- **Rechter stick** — rondkijken; hoe verder, hoe sneller.
- **Vinger slepen** over het vrije scherm — rondkijken (met een beetje inertie).
- **Tik op de straat** — je figuur loopt daarheen over het voetpadennetwerk.
- **Knijpen** — zoomen (in figuurweergave: camera-afstand); **twee vingers draaien** — het
  zicht draaien.
- Knoppen: ⤒ springen, 🕊 vliegen, 👁 zicht, en een contextknop naast springen (bord lezen,
  daarheen lopen, stoppen).
- Werkbalk rechtsboven: 🗺 kaart · 🔍 zoeken · ☰ menu. 👥 opent de spelerslijst.

### Gamepad (standaardindeling)

Linker stick lopen · rechter stick rondkijken · `A` springen · `B`/`R3` zicht · `X` vliegen ·
`Y` kaart · `LB`/`RB` omlaag/omhoog tijdens vliegen · `LT` of `L3` rennen · `Start` help.

## 5. Verplaatsen

- **Auto-walk**: zoek een plek (`/`), kies een resultaat, druk op `R` — of tik op de kaart /
  tik op touch een plek aan. Je figuur loopt het echte voetpadennetwerk naar het doel; elke
  bewegingstoets breekt het af.
- **Snelreizen**: de startkaart en ☰ → Reizen noemen bekende plekken (domkerk, stadhuis,
  station, pleinen …). Een sprong eindigt met het doel in beeld.
- **GPS**: ☰ → Reizen → "Start op mijn locatie" gebruikt je browserpositie **eenmalig, op
  verzoek** — hij verlaat je browser nooit en beweegt je alleen in de wereld.
- **Vliegen**: druk op `F` om de grond te verlaten; handig om de stad van boven te zien.

## 6. Een stad die leeft

De wereld is geen statisch model — hij toont **echte, actuele data** waar die er is:

- **Weer & seizoen**: regen, sneeuw, wolken, natte straten, sneeuwlaag en vorst volgen
  **gemeten** weergegevens van het meetstation; bladeren, bloesem en herfstkleuren volgen de
  echte datum. Dag en nacht lopen op stadstijd (bellen luiden op het juiste uur).
- **Verkeer**: auto's rijden het OSM-wegennet; verkeerslichten draaien op afgeleide cycli
  (duidelijk als zodanig gemarkeerd). Deel-fietsen en e-scooters verschijnen live uit de
  deelservices. Parkeerinformatieborden tonen het **live vrije aantal** van de garages.
- **Openbaar vervoer**: bussen volgen het officiële tijdschema (posities tussen haltes zijn
  uit het tijdschema afgeleid — er is geen livefeed); treinen rijden op de sporen; de zaal van
  het hoofdstation heeft een vertrekbord (druk op `Enter` bij de ingang om naar binnen te
  gaan).
- **Vliegtuigen**: het luchtverkeer boven de stad, live via ADS-B.
- **Voetbal**: volgende en huidige wedstrijden, doelpunten met minuut en scorer, live van
  OpenLigaDB — en hoeveel fans in de binnenstad de clubkleuren dragen (afgeleid, gemarkeerd).
- **Stadsleven**: op ophaaldagen staan de vuilnisbakken aan de kant en werkt een vrachtwagen
  de straat af; mensa-menu's (OpenMensa), banken/geldautomaten/wisselkantoren, speelplaatsen,
  sportvelden en defibrillators, openbare gebouwen met openingstijden **en de onderbouwing
  daarvan**.
- **Zienswaardigheden & cultuur**: infoborden bij monumenten met teksten van Wikipedia
  (CC BY-SA), stolpersteinen, bekende gebouwen (Aken Dom, stadhuis, Elisenbrunnen), posters en
  **stempelrondleidingen** — begeleide wandelingen met ontdekingstaken en een stempelboek.
- **Geluid**: opgenomen stadsgeluiden in de wereld geplaatst (regen, vogels, stad, bouw …)
  gestuurd door dezelfde live data als het beeld; optionele lokale radio live (standaard uit,
  kies een zender in het geluidspaneel).
- **Mensen**: gesimuleerde voetgangers lopen het voetpadennetwerk af (in het menu uit te
  schakelen).

## 7. Andere bezoekers (multiplayer)

- Je kunt andere bezoekers in dezelfde stad zien: hun gekozen naam, figuur, positie en **zes
  emotes** (toetsen `1`–`6`; `P` opent het spelerpaneel).
- Tot 200 spelers per stad; posities worden 5× per seconde verzonden.
- Schakel multiplayer uit met `?mp=0` in de URL of in het menu ("Spelers").

## 8. Instellingen & graphics

Open het menu met `Esc`/`Tab` of ☰. Tabbladen: **Reizen · Graphics · Wereld · Geluid ·
Besturing · Help**. Alles wat je instelt wordt onthouden (localStorage); een URL-parameter
wint altijd.

Graphics-keuzes:

- **auto** — de wereld beslist ( telefoons krijgen de lite-modus).
- **lite** — geforceerde lage modus voor telefoons/tablets: kleinere texturen, drie
  kwaliteitsstappen (basis/plus/hoch) die automatisch aan je apparaat aanpassen.
- **normal** — desktopstandaard.
- **max** — voor een dedicated GPU van RTX-4070-klasse (`G`-toets wisselt, herlaadt): hogere
  resolutie, zachte schaduwen (PCSS), ambient occlusion, screen-space reflecties, lichtstralen.
  Nooit automatisch ingeschakeld — dat zou laptops schaden.
- **webgpu / webgpu-max** — opt-in experimenteel renderingpad (nieuwste browsers): dezelfde
  stad via WebGPU in plaats van WebGL. Sommige effecten kunnen nog als neutrale
  vervangingskleuren verschijnen zolang ports worden afgemaakt (de statusregel zegt welke
  programma's open zijn).

Andere instellingen: look/stijl-presets, taal, volume, muisgevoeligheid & omgekeerd kijken,
losse live-data-modules aan/uit (bussen, vliegtuigen, spelers, voetgangers, auto's, verre
zicht, …).

## 9. Taal & toegankelijkheid

- De wereld spreekt **Duits, Engels, Frans en Nederlands** — kies de taal in het menu; de
  websites en werelden van elke stad volgen de standaardtaal van de stad (Utrecht: Nederlands).
- **H** opent de volledige help-overlay (elke toets, knop en gebaar).
- Contexthints verschijnen alleen wanneer ze passen (vliegen, vrije muis, pad gezet, voor een
  infobord) en verdwijnen na enkele seconden.
- Touchgebruikers krijgen virtuele sticks, grote knoppen en tik-om-te-lopen; gamepads worden
  ondersteund.

## 10. Privacy & data

- **Geen account, geen registratie, geen tracking-cookies.** Multiplayer-data (naam, positie,
  emotes) leeft alleen in het geheugen en is weg wanneer je vertrekt. Er is geen chat.
- De GPS-functie stuurt je positie nergens heen — die wordt alleen lokaal in je browser
  gebruikt.
- Alle kaart- en gebouwgegevens komen uit vrije, open gelicentieerde bronnen (OpenStreetMap ODbL,
  officiële geobasisdata, DWD-weer, GTFS-tijdschema's, CC0/CC-BY-assets). Vermelding staat in
  de credits van elke wereld en op de websites.

## 11. Probleemoplossing

| Probleem | Wat proberen |
|---|---|
| Wereld is traag / haperen | Menu → Graphics → lite; of wacht — de wereld meet je fps en verlaagt de kwaliteit vanzelf. `I` toont de techninfo. |
| Zwart scherm of renderfout | De wereld heeft een **safe modus**: na een crash verlaagt hij bij de volgende start automatisch het graphicsniveau. Eens herladen; blijft het, kies dan een lager niveau in het menu. |
| Muis kijkt niet rond | Klik in de afbeelding om de muis te vangen; `Alt` maakt hem weer vrij. |
| Geen geluid | `M` wisselt geluid; controleer het tabblad Geluid (radio staat standaard uit). |
| Telefoon toont niets / tab sterft | Gebruik de lite-modus (`?lite=1`); de telefoon-GPU heeft weinig geheugen — de wereld verkleint texturen in lite automatisch. |
| Multiplayer stoort je | `?mp=0` of Menu → Wereld → Spelers uit. |
| Het WebGPU-pad toont grijze blokken | Sommige shaderprogramma's zijn nog niet geporteerd — ze renderen als neutrale kleuren en staan in het statusbericht. Gebruik `?gfx=normal` voor de volledige look. |

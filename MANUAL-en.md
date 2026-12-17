# 3DCITY.LIVE — End-User Manual (English)

> Companion to `TECHNICAL.md` (same folder). Also available in
> [Deutsch](MANUAL-de.md) · [Français](MANUAL-fr.md) · [Nederlands](MANUAL-nl.md).

## 1. What is 3DCITY.LIVE?

[3DCITY.LIVE](https://3dcity.live) are playable 3D worlds of real cities that run **entirely in your browser** — no
download, no account, no installation. You walk or fly through the streets as a chosen figure,
watch the city live around you, and can see other visitors in real time.

Live cities:

| City | Website | 3D world |
|---|---|---|
| Aachen | [aachen.3dcity-live](https://aachen.3dcity.live) | [world.aachen.3dcity.live](https://world.aachen.3dcity.live) |
| Düsseldorf | [duesseldorf.3dcity.live](https://duesseldorf.3dcity.live) | [world.duesseldorf.3dcity.live](https://world.duesseldorf.3dcity.live) |
| Utrecht | [utrecht.3dcity.live](https://utrecht.3dcity.live)  | [world.utrecht.3dcity.live](https://world.utrecht.3dcity.live) |

The worlds are built from **free and open data** (OpenStreetMap, official 3D
building models, public transport timetables, weather stations, …).

## 2. Requirements

- A current desktop browser (Chrome, Edge, Firefox, Safari) — the default mode uses WebGL.
- Smartphones/tablets work too: the world automatically switches to a lighter mode ("lite").
- Optional: WebGPU (newest Chrome/Edge/Safari) for a newer rendering path — see §8.
- An internet connection; the first load downloads the city (a few dozen MB), afterwards the
  browser caches much of it (works offline for what was already loaded).

## 3. First steps

1. Open the city website and press the **"Enter the 3D world"** button (or go directly to the
   `world.` address). You arrive at the **start card**: a picture of the city, quick-travel
   places and a **"Let's go"** button.
2. Press **Let's go** — the browser asks for mouse control ("pointer lock"). Click into the
   image any time to capture the mouse again; **Esc** frees it.
3. On the very first visit a short **introduction** (four cards) explains the basics. You can
   open it again from the menu (☰ → Help).

## 4. Controls

### Keyboard & mouse (PC)

| Key / action | Effect |
|---|---|
| `W A S D` / arrow keys | walk |
| `Shift` (hold) | run |
| mouse | look around (sensitivity in ☰ → Controls) |
| `Space` | jump (while flying: up) |
| `F` | flying on/off |
| `E` / `Q` | up / down while flying |
| `V` | view: eyes / character from behind |
| mouse wheel | zoom map (in character view with `Ctrl`: camera distance) |
| `/` | search for a place |
| `R` | walk the route to the search destination |
| click on the map | walk there (with free mouse: hold `Alt` and click) |
| `W A S D` while auto-walking | stop auto-walking |
| `K` | map on/off · `N` rotate map / north up · `+` `−` zoom map |
| `G` | "max" graphics on/off (reloads) |
| `M` | sound on/off |
| `I` | tech info (FPS, draw calls, GPU timings) |
| `X` | show collision walls |
| `H` | help (all keys, buttons, gestures) |
| `Esc` / `Tab` | quick menu (the world keeps running) |
| `Alt` (hold) | free the mouse briefly (also middle mouse button) |
| `P` | players: name, character, who is online |
| `Enter` | at the station entrance: enter or leave the hall |
| `1`–`6` | emotes (6 = "I'm here") |

### Touch (smartphone/tablet)

- **Left stick** — walk; the further you push, the faster; at the rim you run.
- **Right stick** — look around; the further, the faster.
- **Drag a finger** over the free screen — look around (with a little inertia).
- **Tap** the street — your character walks there along the footpaths.
- **Pinch** — zoom (in character view: camera distance); **rotate two fingers** — turn the view.
- Buttons: ⤒ jump, 🕊 fly, 👁 view, and a context button next to jump (read a board, walk
  there, stop).
- Top-right toolbar: 🗺 map · 🔍 search · ☰ menu. 👥 opens the player list.

### Gamepad (standard mapping)

Left stick walk · right stick look · `A` jump · `B`/`R3` view · `X` fly · `Y` map ·
`LB`/`RB` down/up while flying · `LT` or `L3` run · `Start` help.

## 5. Getting around

- **Auto-walk**: search for a place (`/`), pick a result, press `R` — or tap the map / tap a
  spot on touch. Your figure walks the real footway network to the target; any movement key
  cancels it.
- **Quick travel**: the start card and ☰ → Travel list famous places (cathedral, town hall,
  station, squares …). A jump ends with the sight in view.
- **GPS**: ☰ → Travel → "Start at my location" uses your browser position **once, on request** —
  it never leaves your browser and only moves you in the world.
- **Flying**: press `F` to leave the ground; handy to see the city layout from above.

## 6. A city that is alive

The world is not a static model — it shows **real, current data** where it exists:

- **Weather & season**: rain, snow, clouds, wet streets, snow cover and frost follow the
  **measured** weather station data; leaves, blossom and autumn colours follow the real date.
  Day and night run on city local time (bells ring at the right hour).
- **Traffic**: cars drive the OSM road network; traffic lights run on inferred cycles (clearly
  marked as such). Rental bikes and e-scooters appear live from the sharing services. Parking
  guidance signs show the **live free count** of the garages.
- **Public transport**: buses follow the official timetable (positions between stops are
  timetable-inferred — there is no live feed); trains run on the rails; the Hauptbahnhof hall has
  a departure board (press `Enter` at the entrance to go inside).
- **Planes**: aircraft overhead, live from ADS-B.
- **Football**: the next and current matches, goals with minute and scorer, live from
  OpenLigaDB — and how many fans in the old town wear the club colours (inferred, labelled).
- **Everyday city life**: on waste-collection days the bins stand at the kerb and a truck works
  through the street; canteen menus (OpenMensa), banks/ATMs/exchanges, playgrounds, sport
  grounds and defibrillators, public buildings with opening hours **and the basis of those
  hours**.
- **Sights & culture**: info boards at monuments with texts from Wikipedia (CC BY-SA),
  Stolpersteine, landmark buildings (Aachen Dom, Rathaus, Elisenbrunnen), posters, and
  **stamp tours** — guided walks with discovery tasks and a stamp passport.
- **Sound**: recorded city soundscapes placed in the world (rain, birds, city, construction …)
  driven by the same live data as the picture; optional live local radio (off by default, pick a
  station in the sound panel).
- **People**: simulated pedestrians walk the footways (they can be switched off in the menu).

## 7. Other visitors (multiplayer)

- You can see other visitors in the same city: their chosen name, figure, position and **six
  emotes** (keys `1`–`6`; press `P` for the player panel).
- Up to 200 players per city; positions are sent 5 times per second.
- Switch multiplayer off with `?mp=0` in the URL or in the menu ("Mitspieler"/Players).

## 8. Settings & graphics

Open the menu with `Esc`/`Tab` or ☰. Tabs: **Travel · Graphics · World · Sound · Controls ·
Help**. Everything you set is remembered (localStorage); a URL parameter still wins.

Graphics choices:

- **auto** — the world decides (phones get lite mode).
- **lite** — forced low mode for phones/tablets: smaller textures, three quality sub-steps
  (basis/plus/hoch) that adapt to your device automatically.
- **normal** — desktop default.
- **max** — for a dedicated GPU of RTX 4070 class (`G` key toggles, reloads): higher resolution,
  soft shadows (PCSS), ambient occlusion, screen-space reflections, light shafts. Never enabled
  automatically — it would hurt laptops.
- **webgpu / webgpu-max** — opt-in experimental rendering path (newest browsers): the same city
  through WebGPU instead of WebGL. Some effects may still show as neutral placeholder colours
  while ports are being completed (the status line tells you which programs are open).

Other settings: look/style presets, language, sound volume, mouse sensitivity & inverted look,
individual live-data modules on/off (buses, planes, players, pedestrians, cars, far view, …).

## 9. Language & accessibility

- The world speaks **German, English, French and Dutch** — pick the language in the menu; the
  websites and the worlds of each city follow the city's default language (Utrecht: Dutch).
- **H** opens the full help overlay (every key, button and gesture).
- Context hints appear only when they fit (flying, free mouse, route set, in front of an info
  board) and disappear after a few seconds.
- Touch users get virtual sticks, big buttons and tap-to-walk; gamepads are supported.

## 10. Privacy & data

- **No account, no registration, no cookies for tracking.** Multiplayer data (name, position,
  emotes) lives only in memory and is gone when you leave. There is no chat.
- The GPS feature never sends your position anywhere — it is only used locally in your browser.
- All map/building data comes from free, openly licensed sources (OpenStreetMap ODbL, official
  geobasis data, DWD weather, GTFS timetables, CC0/CC-BY assets). Attribution is shown in the
  credits of each world and on the websites.

## 11. Troubleshooting

| Problem | What to try |
|---|---|
| World is slow / stutters | Menu → Graphics → lite; or wait — the world measures your FPS and lowers quality by itself. `I` shows the tech info. |
| Black screen or rendering error | The world has a **safe mode**: after a crash it automatically lowers the graphics tier on the next start. Reload once; if it persists, choose a lower tier in the menu. |
| Mouse doesn't look around | Click into the image to capture the mouse; `Alt` frees it again. |
| No sound | `M` toggles sound; check the Sound tab (radio is off by default). |
| Phone shows nothing / browser tab dies | Use lite mode (`?lite=1`); the phone GPU has little memory — the world shrinks textures automatically in lite. |
| Multiplayer bothers you | `?mp=0` or Menu → World → Players off. |
| WebGPU path shows grey blocks | Some shader programs are not ported yet — they render as neutral colours and are listed in the status message. Use `?gfx=normal` for the full look. |

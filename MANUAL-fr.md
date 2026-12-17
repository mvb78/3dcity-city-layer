# 3DCITY.LIVE — Manuel de l'utilisateur (Français)

> Document compagnon de `TECHNICAL.md` (même dossier). Aussi disponible en
> [English](MANUAL-en.md) · [Deutsch](MANUAL-de.md) · [Nederlands](MANUAL-nl.md).

## 1. Qu'est-ce que 3DCITY.LIVE ?

3DCITY.LIVE sont des mondes 3D jouables de villes réelles qui fonctionnent **entièrement dans
votre navigateur** — sans téléchargement, sans compte, sans installation. Vous marchez ou volez
dans les rues en tant que figurine choisie, regardez la ville vivre autour de vous et pouvez
voir d'autres visiteurs en temps réel.

Villes en ligne :

| Ville | Site web | Monde 3D |
|---|---|---|
| Aix-la-Chapelle | [aachen.3dcity-live](https://aachen.3dcity.live) | [world.aachen.3dcity.live](https://world.aachen.3dcity.live) |
| Düsseldorf | [duesseldorf.3dcity.live](https://duesseldorf.3dcity.live) | [world.duesseldorf.3dcity.live](https://world.duesseldorf.3dcity.live) |
| Utrecht | [utrecht.3dcity.live](https://utrecht.3dcity.live)  | [world.utrecht.3dcity.live](https://world.utrecht.3dcity.live) |

Les mondes sont construits à partir de **données libres et ouvertes**
(OpenStreetMap, modèles 3D officiels du bâtiment, horaires de transports, stations météo, …).

## 2. Prérequis

- Un navigateur desktop actuel (Chrome, Edge, Firefox, Safari) — le mode par défaut utilise
  WebGL.
- Les smartphones/tablettes fonctionnent aussi : le monde bascule automatiquement en mode
  allégé (« lite »).
- Optionnel : WebGPU (Chrome/Edge/Safari les plus récents) pour un chemin de rendu plus
  récent — voir §8.
- Une connexion internet ; le premier chargement télécharge la ville (quelques dizaines de
  Mo), puis le navigateur met beaucoup en cache (fonctionne hors ligne pour ce qui est déjà
  chargé).

## 3. Premiers pas

1. Ouvrez le site de la ville et appuyez sur le bouton **« Entrer dans le monde 3D »** (ou
   allez directement à l'adresse `world.`). Vous arrivez sur la **carte de départ** : une image
   de la ville, des lieux de voyage rapide et un bouton **« C'est part »**.
2. Appuyez sur **C'est part** — le navigateur demande le contrôle de la souris (« verrouillage
   du pointeur »). Cliquez dans l'image à tout moment pour récupérer la souris ; **Esc** la
   libère.
3. À la toute première visite, une brève **introduction** (quatre cartes) explique les bases.
   Vous pouvez la rouvrir depuis le menu (☰ → Aide).

## 4. Commandes

### Clavier & souris (PC)

| Touche / action | Effet |
|---|---|
| `W A S D` / flèches | marcher |
| `Maj` (maintenir) | courir |
| souris | regarder (sensibilité dans ☰ → Commandes) |
| `Espace` | sauter (en vol : monter) |
| `F` | vol on/off |
| `E` / `Q` | monter / descendre en vol |
| `V` | vue : yeux / personnage vu de dos |
| molette | zoom de la carte (en vue personnage avec `Ctrl` : distance caméra) |
| `/` | chercher un lieu |
| `R` | marcher le trajet jusqu'à la destination cherchée |
| clic sur la carte | y aller (souris libre : maintenir `Alt` et cliquer) |
| `W A S D` pendant la marche auto | arrêter la marche auto |
| `K` | carte on/off · `N` tourner la carte / nord en haut · `+` `−` zoom carte |
| `G` | graphismes « max » on/off (recharge) |
| `M` | son on/off |
| `I` | infos techniques (IPS, draw calls, temps GPU) |
| `X` | afficher les murs de collision |
| `H` | aide (toutes les touches, boutons, gestes) |
| `Esc` / `Tab` | menu rapide (le monde continue) |
| `Alt` (maintenir) | libérer brièvement la souris (aussi bouton central) |
| `P` | joueurs : nom, personnage, qui est en ligne |
| `Entrée` | à l'entrée de la gare : entrer ou sortir du hall |
| `1`–`6` | émoticones (6 = « Je suis là ») |

### Toucher (smartphone/tablette)

- **Stick gauche** — marcher ; plus vous poussez, plus vite ; au bord, vous courez.
- **Stick droit** — regarder ; plus loin, plus vite.
- **Glisser un doigt** sur l'écran libre — regarder (avec un peu d'inertie).
- **Toucher la rue** — votre figurine y marche le long des trottoirs.
- **Pincer** — zoomer (en vue personnage : distance caméra) ; **tourner deux doigts** —
  tourner la vue.
- Boutons : ⤒ sauter, 🕊 voler, 👁 vue, et un bouton de contexte près du saut (lire un panneau,
  y aller, arrêter).
- Barre en haut à droite : 🗺 carte · 🔍 recherche · ☰ menu. 👥 ouvre la liste des joueurs.

### Manette (mappage standard)

Stick gauche marcher · stick droit regarder · `A` sauter · `B`/`R3` vue · `X` voler ·
`Y` carte · `LB`/`RB` descendre/monter en vol · `LT` ou `L3` courir · `Start` aide.

## 5. Se déplacer

- **Marche auto** : cherchez un lieu (`/`), choisissez un résultat, appuyez sur `R` — ou
  touchez la carte / un point sur l'écran tactile. Votre figurine marche le vrai réseau de
  trottoirs jusqu'à la cible ; n'importe quelle touche de mouvement l'annule.
- **Voyage rapide** : la carte de départ et ☰ → Voyages listent les lieux connus (cathédrale,
  hôtel de ville, gare, places …). Un saut se termine avec le point de vue sur le lieu.
- **GPS** : ☰ → Voyages → « Démarre à ma position » utilise votre position du navigateur
  **une seule fois, à la demande** — elle ne quitte jamais votre navigateur et ne sert qu'à
  vous déplacer dans le monde.
- **Voler** : appuyez sur `F` pour quitter le sol ; pratique pour voir la structure de la ville
  de haut.

## 6. Une ville vivante

Le monde n'est pas un modèle statique — il affiche des **données réelles et actuelles** quand
elles existent :

- **Météo & saison** : pluie, neige, nuages, rues mouillées, manteau neigeux et gel suivent les
  données **mesurées** de la station météo ; feuilles, floraison et couleurs d'automne suivent
  la vraie date. Jour et nuit tournent à l'heure locale de la ville (les cloches sonnent à la
  bonne heure).
- **Trafic** : les voitures empruntent le réseau routier OSM ; les feux suivent des cycles
  inférés (clairement signalés comme tels). Les vélos en location et trottinettes électriques
  apparaissent en direct depuis les services de partage. Les panneaux d'information parking
  affichent le **nombre de places libres en direct** des garages.
- **Transports publics** : les bus suivent l'horaire officiel (les positions entre les arrêts
  sont déduites de l'horaire — il n'y a pas de flux en direct) ; les trains circulent sur les
  rails ; le hall de la gare centrale a un tableau des départs (appuyez sur `Entrée` à
  l'entrée pour y entrer).
- **Avions** : le trafic aérien au-dessus de la ville, en direct via ADS-B.
- **Football** : les prochains et les matchs en cours, buts avec minute et buteur, en direct
  depuis OpenLigaDB — et combien de fans dans la vieille ville portent les couleurs du club
  (inféré, signalé).
- **La vie quotidienne** : les jours de collecte des déchets, les poubelles sont alignées au
  bord de la chaussée et un camion parcourt la rue ; menus de la cantine (OpenMensa),
  banques/GAB/bureaux de change, terrains de jeux, terrains de sport et défibrillateurs,
  bâtiments publics avec horaires d'ouverture **et la base de ces horaires**.
- **Monuments & culture** : panneaux d'information aux monuments avec des textes de Wikipedia
  (CC BY-SA), Stolpersteine, monuments remarquables (cathédrale d'Aix, hôtel de ville,
  Elisenbrunnen), affiches et **tours à tampons** — des marches guidées avec des défis de
  découverte et un carnet de tampons.
- **Son** : des ambiances sonores de ville enregistrées placées dans le monde (pluie, oiseaux,
  ville, chantier …) pilotées par les mêmes données en direct que l'image ; radio locale en
  direct optionnelle (désactivée par défaut, choisissez une station dans le panneau de son).
- **Personnages** : des piétons simulés marchent les trottoirs (désactivables dans le menu).

## 7. Autres visiteurs (multijoueur)

- Vous pouvez voir d'autres visiteurs dans la même ville : leur nom choisi, leur figurine,
  leur position et **six émoticones** (touches `1`–`6` ; `P` ouvre le panneau joueurs).
- Jusqu'à 200 joueurs par ville ; les positions sont envoyées 5 fois par seconde.
- Désactivez le multijoueur avec `?mp=0` dans l'URL ou dans le menu (« Joueurs »).

## 8. Réglages & graphismes

Ouvrez le menu avec `Esc`/`Tab` ou ☰. Onglets : **Voyages · Graphismes · Monde · Son ·
Commandes · Aide**. Tout ce que vous réglez est mémorisé (localStorage) ; un paramètre d'URL
l'emporte toujours.

Choix graphiques :

- **auto** — le monde décide (les téléphones ont le mode lite).
- **lite** — mode bas forcé pour smartphones/tablettes : textures plus petites, trois
  sous-étapes de qualité (basis/plus/hoch) qui s'adaptent automatiquement à votre appareil.
- **normal** — défaut desktop.
- **max** — pour un GPU dédié de classe RTX 4070 (touche `G` bascule, recharge) : résolution
  plus élevée, ombres douces (PCSS), occlusion ambiante, réflexions écran, rais de lumière.
  Jamais activé automatiquement — cela nuirait aux portables.
- **webgpu / webgpu-max** — chemin de rendu expérimental opt-in (navigateurs les plus récents) :
  la même ville via WebGPU au lieu de WebGL. Certains effets peuvent encore s'afficher en
  couleurs neutres de substitution tant que les ports ne sont pas terminés (la ligne de statut
  indique quels programmes sont ouverts).

Autres réglages : préréglages de look/style, langue, volume, sensibilité souris & inversion de
la vue, modules de données en direct individuel on/off (bus, avions, joueurs, piétons,
voitures, vue lointaine, …).

## 9. Langue & accessibilité

- Le monde parle **allemand, anglais, français et néerlandais** — choisissez la langue dans le
  menu ; les sites et les mondes de chaque ville suivent la langue par défaut de la ville
  (Utrecht : néerlandais).
- **H** ouvre l'aide complète (chaque touche, bouton et geste).
- Les indices de contexte n'apparaissent que lorsqu'ils correspondent (vol, souris libre,
  trajet fixé, devant un panneau d'info) et disparaissent après quelques secondes.
- Les utilisateurs tactiles ont des sticks virtuels, de gros boutons et le tap-pour-marcher ;
  les manettes sont prises en charge.

## 10. Vie privée & données

- **Pas de compte, pas d'inscription, pas de cookies de suivi.** Les données multijoueur
  (nom, position, émoticones) ne vivent qu'en mémoire et disparaissent quand vous partez. Il
  n'y a pas de chat.
- La fonction GPS n'envoie jamais votre position nulle part — elle n'est utilisée que localement
  dans votre navigateur.
- Toutes les données cartographiques/bâtiment proviennent de sources libres et sous licences
  ouvertes (OpenStreetMap ODbL, données géographiques officielles, météo DWD, horaires GTFS,
  ressources CC0/CC-BY). L'attribution est affichée dans les crédits de chaque monde et sur
  les sites.

## 11. Dépannage

| Problème | Quoi essayer |
|---|---|
| Le monde est lent / saccade | Menu → Graphismes → lite ; ou attendez — le monde mesure vos IPS et baisse la qualité tout seul. `I` affiche les infos techniques. |
| Écran noir ou erreur de rendu | Le monde a un **mode sécurité** : après un plantage, il abaisse automatiquement le niveau graphique au prochain démarrage. Rechargez une fois ; si ça persiste, choisissez un niveau plus bas dans le menu. |
| La souris ne regarde pas | Cliquez dans l'image pour capturer la souris ; `Alt` la libère à nouveau. |
| Pas de son | `M` bascule le son ; vérifiez l'onglet Son (la radio est désactivée par défaut). |
| Le téléphone n'affiche rien / l'onglet meurt | Utilisez le mode lite (`?lite=1`) ; le GPU du téléphone a peu de mémoire — le monde réduit les textures en lite automatiquement. |
| Le multijoueur vous dérange | `?mp=0` ou Menu → Monde → Joueurs off. |
| Le chemin WebGPU montre des blocs gris | Certains programmes shaders ne sont pas encore portés — ils se rendent en couleurs neutres et sont listés dans le message de statut. Utilisez `?gfx=normal` pour le look complet. |

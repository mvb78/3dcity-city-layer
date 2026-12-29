/**
 * What a 3D world shows live, derived from its city profile (`/cityprofile.json`).
 * Every entry decides from the profile alone whether the city has it and which source it reads,
 * so a city never lists data it does not have. Rules mirror web/src/*.ts of 3dcity-engine.
 *
 * Licences were checked on the pages of the providers (2026-12-22). `license: null` means the
 * provider publishes the data but names no open licence; the page says so.
 */

const CC0 = { license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' }
const CCBY = { license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' }
const ODBL = { license: 'ODbL 1.0', licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/' }
const DBCL = { license: 'DbCL 1.0', licenseUrl: 'https://opendatacommons.org/licenses/dbcl/1-0/' }
const DLBY = { license: 'dl-de/by-2-0', licenseUrl: 'https://www.govdata.de/dl-de/by-2-0' }
const DLZERO = { license: 'dl-de/zero-2-0', licenseUrl: 'https://www.govdata.de/dl-de/zero-2-0' }
const NONE = { license: null, licenseUrl: null }

const every = {
  minute: { de: 'jede Minute', en: 'every minute', fr: 'chaque minute', nl: 'elke minuut' },
  min3: { de: 'alle 3 Minuten', en: 'every 3 minutes', fr: 'toutes les 3 minutes', nl: 'elke 3 minuten' },
  min5: { de: 'alle 5 Minuten', en: 'every 5 minutes', fr: 'toutes les 5 minutes', nl: 'elke 5 minuten' },
  min10: { de: 'alle 10 Minuten', en: 'every 10 minutes', fr: 'toutes les 10 minutes', nl: 'elke 10 minuten' },
  min15: { de: 'alle 15 Minuten, von der Stadt täglich gepflegt', en: 'every 15 minutes, maintained daily by the city', fr: 'toutes les 15 minutes, mis à jour chaque jour par la ville', nl: 'elke 15 minuten, dagelijks bijgehouden door de stad' },
  min30: { de: 'alle 30 Minuten (Stundenwerte)', en: 'every 30 minutes (hourly values)', fr: 'toutes les 30 minutes (valeurs horaires)', nl: 'elke 30 minuten (uurwaarden)' },
  live15: { de: 'alle 15 Minuten', en: 'every 15 minutes', fr: 'toutes les 15 minutes', nl: 'elke 15 minuten' },
  build: { de: 'beim Bau der Welt aus den Daten der Stadt', en: 'taken from the city’s data when the world is built', fr: 'repris des données de la ville à la construction du monde', nl: 'uit de gegevens van de stad bij het bouwen van de wereld' },
  hour: { de: 'stündlich', en: 'every hour', fr: 'toutes les heures', nl: 'elk uur' },
  hours6: { de: 'alle 6 Stunden', en: 'every 6 hours', fr: 'toutes les 6 heures', nl: 'elke 6 uur' },
  daily: { de: 'stündlich geprüft, täglich neue Vorhersage', en: 'checked hourly, new forecast every day', fr: 'vérifié toutes les heures, nouvelle prévision chaque jour', nl: 'elk uur gecontroleerd, dagelijks een nieuwe verwachting' },
  counts: { de: 'Stundenwerte, etwa eine Woche später veröffentlicht', en: 'hourly values, published about a week later', fr: 'valeurs horaires, publiées environ une semaine plus tard', nl: 'uurwaarden, ongeveer een week later gepubliceerd' },
  timetable: { de: 'Fahrplan im Sekundentakt, keine Echtzeitdaten', en: 'timetable played second by second, no real-time data', fr: 'horaires joués à la seconde, sans données en temps réel', nl: 'dienstregeling per seconde afgespeeld, geen realtimedata' },
  calendar: { de: 'Abfuhrkalender, tagesgenau', en: 'collection calendar, by day', fr: 'calendrier de collecte, au jour près', nl: 'afvalkalender, per dag' },
  match: { de: 'alle 10 Minuten, während eines Spiels jede Minute', en: 'every 10 minutes, every minute during a match', fr: 'toutes les 10 minutes, chaque minute pendant un match', nl: 'elke 10 minuten, elke minuut tijdens een wedstrijd' }
}

const isAachen = p => p.slug === 'aachen'
const off = (p, key) => (p.disabledModules || []).includes(key)

/** GTFS source: Aachen's feed (AVV) is built into the engine, other cities name theirs. */
function timetable(p) {
  if (isAachen(p)) return { name: 'AVV Open Data (GTFS)', provider: 'Aachener Verkehrsverbund', url: 'https://opendata.avv.de/', ...CC0 }
  const g = p.sources?.gtfs
  if (!g?.url) return null
  const license = /CC0/i.test(g.license || '') ? CC0 : /CC BY 4/i.test(g.license || '') ? CCBY : NONE
  const known = g.url.includes('gtfs.de')
    ? { name: 'GTFS.DE', provider: 'GTFS.DE / DELFI', url: 'https://gtfs.de/' }
    : g.url.includes('ovapi.nl')
      ? { name: 'GTFS-NL', provider: 'OVapi / NDOV (OpenOV)', url: 'https://gtfs.ovapi.nl/nl/' }
      : { name: 'GTFS', provider: g.provider || p.name, url: g.url }
  return { ...known, ...license }
}

/** `files` says what the running world has: { trams, trains, waste, events }; `names` the city's name by language where it differs. */
export function liveFeatures(p, files, names = {}) {
  const city = p.name
  const fr = names.fr || city, nl = names.nl || city
  const deFr = /^[aeiouyàâéèêëîïôœùû]/i.test(fr) ? `d’${fr}` : `de ${fr}`
  const src = p.sources || {}
  const gtfs = timetable(p)
  const german = p.timezone === 'Europe/Berlin'
  const out = []
  const add = (slug, icon, group, interval, title, description, sources) =>
    out.push({ slug, icon, group, order: (out.length + 1) * 10, title, description, interval: every[interval], sources })

  add('wetter', 'i-lucide-cloud-sun', 'environment', 'min10',
    { de: 'Wetter und Sonnenstand', en: 'Weather and sun', fr: 'Météo et soleil', nl: 'Weer en zonnestand' },
    {
      de: `Temperatur, Wolken, Wind, Regen und Schnee in ${city} bestimmen Himmel, Licht und nasse Straßen. Die Sonne steht nach der echten Uhrzeit.`,
      en: `Temperature, clouds, wind, rain and snow in ${city} drive the sky, the light and wet streets. The sun follows the real clock.`,
      fr: `Température, nuages, vent, pluie et neige à ${fr} déterminent le ciel, la lumière et les rues mouillées. Le soleil suit l’heure réelle.`,
      nl: `Temperatuur, wolken, wind, regen en sneeuw in ${nl} bepalen de lucht, het licht en natte straten. De zon volgt de echte klok.`
    },
    [
      { name: 'Open-Meteo', provider: 'Open-Meteo', url: 'https://open-meteo.com/', ...CCBY },
      ...(p.weather?.station
        ? [{ name: `DWD-Station ${p.weather.station.name}`, provider: 'Deutscher Wetterdienst', url: 'https://opendata.dwd.de/', ...CCBY }]
        : [])
    ])

  const uba = src.air?.ubaStationId
  const luchtmeetnet = src.air?.provider === 'luchtmeetnet' && src.air.station
  if (uba || luchtmeetnet) {
    const station = src.air.ubaStationName || src.air.stationName
    add('luftqualitaet', 'i-lucide-wind', 'environment', 'min30',
      { de: 'Luftqualität', en: 'Air quality', fr: 'Qualité de l’air', nl: 'Luchtkwaliteit' },
      {
        de: `Feinstaub (PM2,5 und PM10) und Stickstoffdioxid der amtlichen Messstation ${station}. Hohe Werte trüben in der Welt die Fernsicht.`,
        en: `Fine dust (PM2.5 and PM10) and nitrogen dioxide from the official station ${station}. High values make distant views hazy in the world.`,
        fr: `Particules fines (PM2,5 et PM10) et dioxyde d’azote de la station officielle ${station}. Des valeurs élevées voilent l’horizon dans le monde 3D.`,
        nl: `Fijnstof (PM2,5 en PM10) en stikstofdioxide van het officiële meetstation ${station}. Hoge waarden maken het verre zicht in de wereld waziger.`
      },
      [uba
        ? { name: `Luftdaten, Station ${station}`, provider: 'Umweltbundesamt mit Daten der Messnetze der Länder und des Bundes', url: 'https://www.umweltbundesamt.de/daten/luft/luftdaten', ...DLBY }
        : { name: `Luchtmeetnet, station ${station}`, provider: 'RIVM / Luchtmeetnet', url: 'https://www.luchtmeetnet.nl/', ...NONE }])
  }

  if (src.gauge?.station && !off(p, 'pegel')) {
    add('pegel', 'i-lucide-waves', 'environment', 'min10',
      { de: 'Wasserstand am Flusspegel', en: 'River water level', fr: 'Niveau du fleuve', nl: 'Waterstand van de rivier' },
      {
        de: `Der Wasserstand vom amtlichen Pegel in ${city} steht in der Welt in den Live-Daten, mit der Einordnung niedrig, normal oder hoch. Am Pegel selbst erscheint eine Karte dazu. Die Wasserfläche der Welt bleibt unverändert.`,
        en: `The level of the official river gauge in ${city} appears in the world's live data, rated low, normal or high. A card shows up at the gauge itself. The water surface of the world does not move.`,
        fr: `Le niveau relevé par l’échelle officielle à ${fr} figure dans les données en direct du monde 3D, classé bas, normal ou haut. Une fiche apparaît à l’échelle même. La surface de l’eau du monde ne bouge pas.`,
        nl: `De waterstand van het officiële peilstation in ${nl} staat in de wereld bij de live gegevens, met de inschatting laag, normaal of hoog. Bij het station zelf verschijnt een kaart. Het wateroppervlak in de wereld verandert niet.`
      },
      [{ name: 'PEGELONLINE', provider: 'Wasserstraßen- und Schifffahrtsverwaltung des Bundes (WSV)', url: 'https://www.pegelonline.wsv.de/', ...DLZERO }])
  }

  if (src.climate?.wfs && !off(p, 'climate')) {
    add('klimasensoren', 'i-lucide-thermometer', 'environment', 'min10',
      { de: 'Klimamessnetz der Stadt', en: 'City climate sensors', fr: 'Capteurs climatiques de la ville', nl: 'Klimaatsensoren van de stad' },
      {
        de: `Die Messmasten der Stadt ${city} stehen in der Welt an ihren Orten, mit Temperatur, Luftfeuchte und Wind. Das Wetterfeld zeigt die Temperatur des nächsten Masts.`,
        en: `The sensor masts of the city of ${city} stand in the world at their places, with temperature, humidity and wind. The weather chip shows the temperature of the nearest mast.`,
        fr: `Les mâts de mesure de la ville ${deFr} sont placés dans le monde à leurs emplacements, avec température, humidité et vent. La météo affiche la température du mât le plus proche.`,
        nl: `De meetmasten van de stad ${nl} staan in de wereld op hun eigen plek, met temperatuur, luchtvochtigheid en wind. Het weervak toont de temperatuur van de dichtstbijzijnde mast.`
      },
      [{ name: src.climate.name || 'Klimamessnetz', provider: `Stadt ${city}`, url: src.climate.url || src.climate.wfs, ...(src.climate.license === 'dl-de/by-2-0' ? DLBY : NONE) }])
  }

  if (src.bikeCounters?.dataset && !off(p, 'bikeCounters')) {
    add('radzaehlstellen', 'i-lucide-bike', 'mobility', 'counts',
      { de: 'Radzählstellen', en: 'Bicycle counters', fr: 'Compteurs vélo', nl: 'Fietstellers' },
      {
        de: `Zählsäulen an den Messstellen der Stadt ${city} mit dem letzten vollen Tag und der Jahressumme. Radfahrer fahren im üblichen Takt für Wochentag und Stunde vorbei.`,
        en: `Posts at the counting sites of the city of ${city} show the last full day and the year's total. Riders pass at the usual rate for the weekday and hour.`,
        fr: `Aux points de comptage de la ville ${deFr}, des bornes affichent le dernier jour complet et le total de l’année. Des cyclistes passent au rythme habituel du jour et de l’heure.`,
        nl: `Zuilen op de telpunten van de stad ${nl} tonen de laatste volle dag en het jaartotaal. Fietsers komen voorbij in het gebruikelijke tempo voor de weekdag en het uur.`
      },
      [{ name: src.bikeCounters.name || 'Radzählstellen', provider: `Stadt ${city}`, url: src.bikeCounters.url || src.bikeCounters.portal,
        ...(src.bikeCounters.license === 'dl-de/zero-2-0' ? { license: 'dl-de/zero-2-0', licenseUrl: 'https://www.govdata.de/dl-de/zero-2-0' } : NONE) }])
  }

  // The engine asks for one fixed box around Aachen (web/src/sensors.ts).
  if (isAachen(p)) {
    add('feinstaub-sensoren', 'i-lucide-radio', 'environment', 'min5',
      { de: 'Bürgersensoren für Feinstaub', en: 'Citizen dust sensors', fr: 'Capteurs citoyens de particules', nl: 'Fijnstofsensoren van burgers' },
      {
        de: 'Messwerte der privaten Feinstaub-Sensoren in und um die Altstadt ergänzen die amtliche Station.',
        en: 'Readings from privately run dust sensors in and around the old town complement the official station.',
        fr: 'Les mesures des capteurs privés de la vieille ville et de ses environs complètent la station officielle.',
        nl: 'Metingen van particuliere fijnstofsensoren in en rond de oude stad vullen het officiële station aan.'
      },
      [{ name: 'Sensor.Community', provider: 'Sensor.Community', url: 'https://sensor.community/', ...DBCL }])
  }

  if (german && !off(p, 'pollen')) {
    add('pollenflug', 'i-lucide-flower', 'environment', 'daily',
      { de: 'Pollenflug', en: 'Pollen', fr: 'Pollen', nl: 'Pollen' },
      {
        de: 'Der Pollenflug-Gefahrenindex für die Region. An starken Tagen schweben sichtbare Flusen in der Sonne.',
        en: 'The pollen hazard index for the region. On heavy days you see fluff drifting in the sun.',
        fr: 'L’indice de risque pollinique de la région. Les jours chargés, des peluches flottent au soleil.',
        nl: 'De pollenindex voor de regio. Op zware dagen zie je pluisjes in de zon zweven.'
      },
      [{ name: 'Pollenflug-Gefahrenindex', provider: 'Deutscher Wetterdienst', url: 'https://www.dwd.de/DE/leistungen/gefahrenindizespollen/gefahrenindexpollen.html', ...CCBY }])
  }

  if ((src.warnings?.ars || isAachen(p)) && !off(p, 'warn')) {
    add('warnungen', 'i-lucide-triangle-alert', 'environment', 'min5',
      { de: 'Amtliche Warnungen', en: 'Official warnings', fr: 'Alertes officielles', nl: 'Officiële waarschuwingen' },
      {
        de: 'Aktive Warnungen für die Region: Bevölkerungsschutz, Unwetter, Hochwasser und Polizei.',
        en: 'Active warnings for the region: civil protection, severe weather, floods and police.',
        fr: 'Alertes en cours pour la région : protection civile, intempéries, crues et police.',
        nl: 'Actieve waarschuwingen voor de regio: bevolkingsbescherming, noodweer, hoogwater en politie.'
      },
      [{ name: 'NINA / warnung.bund.de', provider: 'Bundesamt für Bevölkerungsschutz und Katastrophenhilfe', url: 'https://warnung.bund.de/', ...NONE }])
  }

  if (gtfs) {
    add('bus', 'i-lucide-bus', 'mobility', 'timetable',
      files.trams
        ? { de: 'Busse und Straßenbahnen', en: 'Buses and trams', fr: 'Bus et tramways', nl: 'Bussen en trams' }
        : { de: 'Busse', en: 'Buses', fr: 'Bus', nl: 'Bussen' },
      {
        de: 'Jede Fahrt des Tages fährt nach Fahrplan auf ihrer echten Strecke, mit Liniennummer, Ziel und Abfahrtstafel an der Haltestelle.',
        en: 'Every trip of the day runs to schedule on its real route, with line number, destination and departure board at the stop.',
        fr: 'Chaque course du jour suit l’horaire sur son vrai trajet, avec numéro de ligne, destination et tableau des départs à l’arrêt.',
        nl: 'Elke rit van de dag rijdt volgens de dienstregeling op de echte route, met lijnnummer, bestemming en vertrekbord bij de halte.'
      }, [gtfs])
    if (files.trains) {
      add('bahn', 'i-lucide-train-front', 'mobility', 'timetable',
        { de: 'Züge', en: 'Trains', fr: 'Trains', nl: 'Treinen' },
        {
          de: 'Züge fahren nach Fahrplan auf den Gleisen aus OpenStreetMap, mit Bahnsteigen und Bahnübergängen.',
          en: 'Trains run to schedule on the tracks from OpenStreetMap, with platforms and level crossings.',
          fr: 'Les trains circulent selon l’horaire sur les voies d’OpenStreetMap, avec quais et passages à niveau.',
          nl: 'Treinen rijden volgens de dienstregeling over de sporen uit OpenStreetMap, met perrons en overwegen.'
        },
        [gtfs, { name: 'OpenStreetMap', provider: 'OpenStreetMap contributors', url: 'https://www.openstreetmap.org/copyright', ...ODBL }])
    }
  }

  const apag = isAachen(p) && src.parking?.apiUrl
  const wfs = src.parking?.wfsUrl // the city's own parking guidance system (Freiburg)
  if (!off(p, 'parking') && (apag || wfs || src.parking?.parkApiSourceId)) {
    add('parken', 'i-lucide-square-parking', 'mobility', 'minute',
      { de: 'Freie Parkplätze', en: 'Free parking spaces', fr: 'Places de parking libres', nl: 'Vrije parkeerplaatsen' },
      {
        de: 'Schilder an den Parkhäusern zeigen, wie viele Plätze gerade frei sind.',
        en: 'Signs at the car parks show how many spaces are free right now.',
        fr: 'Des panneaux devant les parkings indiquent le nombre de places libres en ce moment.',
        nl: 'Borden bij de parkeergarages tonen hoeveel plaatsen er nu vrij zijn.'
      },
      [wfs
        ? { name: 'Parkleitsystem (WFS)', provider: `Stadt ${city}`, url: new URL(wfs).origin, ...DLBY }
        : apag
        ? { name: 'APAG Parkhausbelegung', provider: 'Aachener Parkhaus GmbH (APAG)', url: 'https://www.apag.de/', ...NONE }
        : { name: 'ParkAPI', provider: city === 'Düsseldorf' ? 'Landeshauptstadt Düsseldorf' : city, url: 'https://api.park-api.de/', ...NONE }])
  }

  if ((isAachen(p) || p.bikesGbfs) && !off(p, 'bikes')) {
    add('leihraeder', 'i-lucide-bike', 'mobility', 'minute',
      { de: 'Leihräder', en: 'Rental bikes', fr: 'Vélos en libre-service', nl: 'Deelfietsen' },
      {
        de: 'An den Stationen stehen so viele Räder, wie dort gerade verfügbar sind, dazu frei abgestellte Räder.',
        en: 'Each station shows as many bikes as are available there right now, plus bikes parked freely.',
        fr: 'Chaque station montre autant de vélos qu’il y en a de disponibles, ainsi que les vélos garés librement.',
        nl: 'Bij elk station staan zoveel fietsen als er nu beschikbaar zijn, plus los geparkeerde fietsen.'
      },
      [{ name: isAachen(p) ? 'euregiobike (nextbike GBFS)' : 'nextbike (GBFS)', provider: 'nextbike', url: isAachen(p) ? 'https://www.euregiobike.eu/de' : 'https://www.nextbike.de/', ...CC0 }])
  }

  // Aachen's scooter feed is also the engine's built-in default; other cities name theirs.
  const scooters = src.scooters?.length ? src.scooters.map(o => o.name) : isAachen(p) ? ['Dott'] : []
  if (scooters.length && !off(p, 'scooters')) {
    const by = scooters.join(', ')
    add('e-scooter', 'i-lucide-zap', 'mobility', 'minute',
      { de: 'E-Scooter', en: 'E-scooters', fr: 'Trottinettes électriques', nl: 'E-steps' },
      {
        de: `Leih-Scooter von ${by} stehen dort, wo sie in Wirklichkeit abgestellt sind, mit Akkustand und Reichweite.`,
        en: `${by} rental scooters stand where they are parked in reality, with battery level and range.`,
        fr: `Les trottinettes ${by} se trouvent là où elles sont réellement garées, avec batterie et autonomie.`,
        nl: `Deelsteps van ${by} staan waar ze in het echt geparkeerd zijn, met accustand en bereik.`
      },
      scooters.map(name => ({ name: `${name} GBFS`, provider: name, url: name === 'Dott' ? 'https://ridedott.com/' : 'https://gbfs.org/', ...NONE })))
  }

  const works = src.roadworks
  if ((isAachen(p) || works?.wfs) && !off(p, 'works')) {
    const licence = /zero/i.test(works?.license || '') ? DLZERO : DLBY
    add('baustellen', 'i-lucide-traffic-cone', 'mobility', isAachen(p) ? 'min15' : 'live15',
      { de: 'Baustellen', en: 'Roadworks', fr: 'Travaux', nl: 'Wegwerkzaamheden' },
      {
        de: 'Baustellen und Sperrungen der Stadt stehen mit Baken, Bauzäunen und Schildern an ihrem echten Ort.',
        en: 'The city’s roadworks and closures appear at their real location with beacons, fences and signs.',
        fr: 'Les travaux et fermetures de la ville apparaissent à leur emplacement réel, avec balises, clôtures et panneaux.',
        nl: 'Werkzaamheden en afsluitingen van de stad staan op hun echte plek, met bakens, hekken en borden.'
      },
      [isAachen(p)
        ? { name: 'Baustellen Stadt Aachen', provider: 'Stadt Aachen', url: 'https://offenedaten.aachen.de/dataset/baustellen-stadtgebiet-aachen', ...DLBY }
        : { name: 'Baustellen (WFS)', provider: `Stadt ${city}`, url: new URL(works.wfs).origin, ...licence }])
  }

  if (!off(p, 'planes')) {
    add('flugzeuge', 'i-lucide-plane', 'mobility', 'min3',
      { de: 'Flugzeuge am Himmel', en: 'Aircraft in the sky', fr: 'Avions dans le ciel', nl: 'Vliegtuigen in de lucht' },
      {
        de: `Flugzeuge im Umkreis von rund 55 km um ${city} fliegen dort, wo sie wirklich sind, bei Bedarf mit Kondensstreifen.`,
        en: `Aircraft within about 55 km of ${city} fly where they really are, with contrails when conditions fit.`,
        fr: `Les avions à moins de 55 km environ ${deFr} volent à leur position réelle, avec traînées si les conditions s’y prêtent.`,
        nl: `Vliegtuigen binnen ongeveer 55 km van ${nl} vliegen waar ze echt zijn, met condenssporen als het weer ernaar is.`
      },
      [
        { name: 'adsb.lol', provider: 'adsb.lol', url: 'https://www.adsb.lol/', ...ODBL },
        { name: 'OpenSky Network', provider: 'The OpenSky Network', url: 'https://opensky-network.org/', ...NONE, fallback: true }
      ])
  }

  const own = (cfg) => ({ name: `Geoportal (WFS)`, provider: `Stadt ${city}`, url: new URL(cfg.url).origin,
    ...(/zero/i.test(cfg.license || '') ? DLZERO : DLBY) })

  if (p.drinkingWater) {
    add('trinkwasser', 'i-lucide-glass-water', 'city', 'build',
      { de: 'Trinkwasser', en: 'Drinking water', fr: 'Eau potable', nl: 'Drinkwater' },
      {
        de: 'Öffentliche Trinkbrunnen erscheinen auf der Minikarte, mit Infokarte und in der Suche.',
        en: 'Public water taps show on the minimap, with an info card and in the search.',
        fr: 'Les points d’eau potable publics figurent sur la mini-carte, avec une fiche et dans la recherche.',
        nl: 'Openbare watertappunten staan op de minikaart, met een infokaart en in de zoekfunctie.'
      },
      [
        ...(src.drinkingWater ? [own(src.drinkingWater)] : []),
        { name: 'OpenStreetMap', provider: 'OpenStreetMap contributors', url: 'https://www.openstreetmap.org/copyright', ...ODBL }
      ])
  }

  if (src.toilets?.url) {
    add('toiletten', 'i-lucide-toilet', 'city', 'build',
      { de: 'Öffentliche Toiletten', en: 'Public toilets', fr: 'Toilettes publiques', nl: 'Openbare toiletten' },
      {
        de: 'Die Toiletten der Stadt erscheinen auf der Minikarte, mit Infokarte und in der Suche.',
        en: 'The city’s public toilets show on the minimap, with an info card and in the search.',
        fr: 'Les toilettes publiques de la ville figurent sur la mini-carte, avec une fiche et dans la recherche.',
        nl: 'De openbare toiletten van de stad staan op de minikaart, met een infokaart en in de zoekfunctie.'
      },
      [own(src.toilets)])
  }

  if (p.events?.sources?.length && files.events) {
    add('veranstaltungen', 'i-lucide-calendar-days', 'city', 'hours6',
      { de: 'Veranstaltungen', en: 'Events', fr: 'Événements', nl: 'Evenementen' },
      {
        de: 'Die nächsten Termine der Häuser hängen als Plakate an den Litfaßsäulen der Stadt.',
        en: 'Upcoming dates of the venues hang as posters on the city’s advertising columns.',
        fr: 'Les prochaines dates des salles sont affichées sur les colonnes publicitaires de la ville.',
        nl: 'De komende data van de podia hangen als affiches op de reclamezuilen van de stad.'
      },
      p.events.sources.map(s => ({ name: s.name, provider: s.name, url: new URL(s.url).origin + '/', ...NONE })))
  }

  if (isAachen(p) && !off(p, 'mensa')) {
    add('mensa', 'i-lucide-utensils', 'city', 'hour',
      { de: 'Mensa-Speisepläne', en: 'Student canteen menus', fr: 'Menus des restaurants universitaires', nl: 'Menu’s van de studentenkantines' },
      {
        de: 'Vor den Mensen des Studierendenwerks siehst du, was es heute zu essen gibt.',
        en: 'In front of the student canteens you see what is on the menu today.',
        fr: 'Devant les restaurants universitaires, vous voyez le menu du jour.',
        nl: 'Voor de studentenkantines zie je wat er vandaag op het menu staat.'
      },
      [{ name: 'OpenMensa', provider: 'OpenMensa / Studierendenwerk Aachen', url: 'https://openmensa.org/', ...NONE }])
  }

  if (files.waste && !off(p, 'waste')) {
    add('muellabfuhr', 'i-lucide-trash-2', 'city', 'calendar',
      { de: 'Müllabfuhr', en: 'Waste collection', fr: 'Collecte des déchets', nl: 'Afvalinzameling' },
      {
        de: 'Am Abfuhrtag stehen in jeder Straße die richtigen Tonnen am Rand, und das Müllauto fährt vorbei.',
        en: 'On collection day the right bins stand at the kerb in every street, and the truck comes by.',
        fr: 'Le jour de la collecte, les bons bacs sont sortis dans chaque rue et le camion passe.',
        nl: 'Op de ophaaldag staan in elke straat de juiste bakken aan de stoep en komt de vuilniswagen langs.'
      },
      [{ name: 'Abfuhrkalender', provider: 'Aachener Stadtbetrieb', url: 'https://www.aachen.de/', ...NONE }])
  }

  if ((isAachen(p) || p.football) && !off(p, 'liga')) {
    const club = p.football?.name || 'Alemannia Aachen'
    add('fussball', 'i-lucide-trophy', 'city', 'match',
      { de: `Fußball: ${club}`, en: `Football: ${club}`, fr: `Football : ${club}`, nl: `Voetbal: ${club}` },
      {
        de: 'Spieltermine, Spielstand und Tore. An Spieltagen tragen Menschen in der Stadt Schals in den Vereinsfarben.',
        en: 'Fixtures, score and goals. On match days people in the city wear scarves in the club colours.',
        fr: 'Calendrier, score et buts. Les jours de match, des passants portent l’écharpe du club.',
        nl: 'Speeldata, stand en doelpunten. Op wedstrijddagen dragen mensen in de stad sjaals in de clubkleuren.'
      },
      [{ name: 'OpenLigaDB', provider: 'OpenLigaDB', url: 'https://www.openligadb.de/', ...ODBL }])
  }

  return out
}

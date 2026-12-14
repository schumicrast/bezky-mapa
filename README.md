# Běžky ve 3D

3D mapa běžeckých tratí v českých horách. Ukazuje úseky, ke kterým běžkaři psali hlášení na [KamZaSněhem.cz](https://www.kamzasnehem.cz/bezky), a umí naplánovat trasu z A do B s délkou, převýšením a výškovým profilem.

- `index.html` – celá aplikace (MapLibre GL, OpenFreeMap / OpenTopoMap, Terrarium DEM, stopy z OpenStreetMap přes Overpass API).
- `trails/*.json` – předpočítané stopy z OSM pro každou oblast (GitHub Action `trails.yml` jednou týdně, ručně přes *Run workflow*). Mapa je stáhne hned po startu; živý Overpass dotaz jen jako záloha a pro tlačítko „načíst výřez“.
- `comments.json` – hlášení; každé 3 hodiny je obnoví GitHub Action `scrape.yml`.
- `scraper/scrape.mjs` – stahování hlášení. Ukládá jen zkrácený text a odkaz na originál, jak vyžadují podmínky KamZaSněhem.cz.

Čas poslední úpravy rolbou zveřejňuje jen Mapy.cz bez veřejného API; mapa na něj u každého úseku odkazuje.

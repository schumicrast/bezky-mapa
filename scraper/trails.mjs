// Předpočítá běžecké stopy z OpenStreetMap (Overpass API) pro celé Česko
// a uloží je jako kompaktní statické dlaždice trails/t/<lat>_<lon>.json + přehled trails/index.json.
// Prohlížeč pak nemusí čekat desítky sekund na živý Overpass dotaz.
// Formát: {v:1, updated, n:[lon,lat,lon,lat,…], w:[[osmId,název,úprava,správce,[indexy uzlů; -1 = mezera]],…], g:[[název,lon,lat],…]}
import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

// Celé Česko v dlaždicích 0,5° × 0,5° (jméno = jihozápadní roh, např. 50.5_15.0).
// Berou se jen dlaždice, které zasahují do hrubého obrysu ČR; stopy přes hranici zůstanou celé.
const STEP = 0.5;
const CZ = [[12.09,50.25],[12.5,50.4],[13.0,50.5],[13.5,50.73],[14.3,51.06],[14.8,50.9],[15.0,51.02],[15.4,50.8],[16.0,50.65],[16.4,50.68],[16.2,50.4],[16.6,50.1],[17.0,50.45],[17.7,50.35],[18.0,50.08],[18.6,49.95],[18.86,49.5],[18.55,49.45],[18.1,49.08],[17.6,48.82],[17.1,48.8],[16.9,48.6],[16.5,48.78],[15.0,49.0],[14.7,48.58],[14.0,48.58],[13.8,48.8],[13.4,49.0],[12.9,49.35],[12.5,49.6],[12.4,49.9],[12.09,50.25]];
function inCZ(x, y) { let c = false; for (let i = 0, j = CZ.length - 1; i < CZ.length; j = i++) { const [xi, yi] = CZ[i], [xj, yj] = CZ[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
// oblasti s hlášeními na mapě (index.html REGIONS) – jejich dlaždice bereme vždy celé
const REGIONS = [[50.72,15.0,50.9,15.45],[50.62,15.38,50.8,15.92],[50.0,16.9,50.25,17.35],[50.36,12.85,50.8,13.85],[50.02,16.25,50.38,16.72],[48.93,13.38,49.1,13.62],[49.62,15.9,49.8,16.15]];
const TILES = {};
for (let la = 48.5; la < 51.1; la += STEP) for (let lo = 12.0; lo < 19.0; lo += STEP) {
  let hit = false;
  for (let a = 0; a <= 6 && !hit; a++) for (let b = 0; b <= 6 && !hit; b++) hit = inCZ(lo + STEP * b / 6, la + STEP * a / 6);
  if (!hit) hit = REGIONS.some(r => la < r[2] && la + STEP > r[0] && lo < r[3] && lo + STEP > r[1]);
  if (hit) TILES[la.toFixed(1) + '_' + lo.toFixed(1)] = [la, lo, +(la + STEP).toFixed(1), +(lo + STEP).toFixed(1)];
}
const OVP = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const UA = `bezky-mapa/1.0 (+https://github.com/${process.env.GITHUB_REPOSITORY || 'schumicrast/bezky-mapa'})`;
const args = process.argv.slice(2);
const missingOnly = args.includes('--missing'); // jen dlaždice, které ještě nemají soubor
const only = args.filter(a => !a.startsWith('--'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r5 = x => Math.round(x * 1e5) / 1e5;

function query(b) {
  const B = b.join(',');
  return `[out:json][timeout:180];relation["piste:type"="nordic"](${B})->.r;(way["piste:type"="nordic"](${B});way(r.r);)->.w;.w out body geom;.r out body;(node["name"]["tourism"~"^(information|alpine_hut|wilderness_hut|viewpoint|hotel|chalet|guest_house)$"](${B});node["name"]["natural"~"^(peak|saddle|spring)$"](${B});node["name"]["place"~"^(village|hamlet|isolated_dwelling|locality|neighbourhood|suburb)$"](${B});node["name"]["amenity"~"^(restaurant|pub|shelter|parking)$"](${B});node["name"]["waterway"="dam"](${B});way["name"]["natural"="water"](${B});)->.n;.n out center;`;
}

async function overpass(b) {
  let err;
  // hlavní server je nejspolehlivější, při chybě (502/504) se zkouší znovu s rostoucí pauzou
  for (let attempt = 0; attempt < 4; attempt++) {
    for (const u of attempt % 2 ? OVP : OVP.slice(0, 1)) {
      try {
        const r = await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(query(b)), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA } });
        if (!r.ok) throw new Error(`${u}: HTTP ${r.status}`);
        const txt = await r.text();
        if (!txt.startsWith('{')) throw new Error(`${u}: odpověď není JSON: ${txt.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 200)}`);
        return JSON.parse(txt);
      } catch (e) { err = e; console.warn(String(e), e.cause ? String(e.cause) : ''); await sleep(5000); }
    }
    await sleep(30000 * 2 ** attempt);
  }
  throw err;
}

function compact(js) {
  const relOf = new Map();
  for (const e of js.elements) if (e.type === 'relation') for (const m of e.members || []) if (m.type === 'way') { const a = relOf.get(m.ref) || []; a.push(e.tags || {}); relOf.set(m.ref, a); }
  const n = [], idx = new Map(), w = [], g = [], seenW = new Set(), seenG = new Set();
  const node = (lon, lat) => { lon = r5(lon); lat = r5(lat); const k = lon + ',' + lat; let i = idx.get(k); if (i === undefined) { i = n.length / 2; idx.set(k, i); n.push(lon, lat); } return i; };
  for (const e of js.elements) {
    if (e.type === 'way' && e.geometry && !seenW.has(e.id) && (e.tags?.['piste:type'] === 'nordic' || relOf.has(e.id))) {
      seenW.add(e.id);
      const t = e.tags || {}, rels = relOf.get(e.id) || [];
      const name = t['piste:name'] || (t['piste:type'] === 'nordic' ? t.name : '') || rels.map(r => r.name || r['piste:name']).filter(Boolean).join(' / ') || '';
      const groom = t['piste:grooming'] || rels.map(r => r['piste:grooming']).find(Boolean) || '';
      const op = t['piste:operator'] || t.operator || rels.map(r => r.operator).find(Boolean) || '';
      const v = [];
      for (const p of e.geometry) { if (!p) { if (v.length && v[v.length - 1] !== -1) v.push(-1); continue; } const i = node(p.lon, p.lat); if (v[v.length - 1] !== i) v.push(i); }
      if (v.filter(i => i >= 0).length > 1) w.push([e.id, name, groom, op, v]);
    } else if ((e.type === 'node' || e.type === 'way') && e.tags?.name) {
      const lon = e.lon ?? e.center?.lon, lat = e.lat ?? e.center?.lat; if (lon == null) continue;
      const k = e.tags.name + '|' + r5(lon) + '|' + r5(lat); if (seenG.has(k)) continue; seenG.add(k);
      g.push([e.tags.name, r5(lon), r5(lat)]);
    }
  }
  return { v: 1, updated: new Date().toISOString(), n, w, g: nearTrails(n, g) };
}

// místa slouží jen k napárování hlášení na stopu (mapa hledá uzel do 1,5 km), vzdálenější nemá smysl posílat
function nearTrails(n, g, maxM = 2000) {
  const cell = 0.02, cells = new Set();
  for (let i = 0; i < n.length; i += 2) cells.add(Math.floor(n[i] / cell) + ',' + Math.floor(n[i + 1] / cell));
  const r = Math.ceil(maxM / 1400); // 0,02° ≈ 1,4 km (zeměpisná délka v ČR), bereme konzervativně
  return g.filter(([, lon, lat]) => {
    const x = Math.floor(lon / cell), y = Math.floor(lat / cell);
    for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (cells.has((x + dx) + ',' + (y + dy))) return true;
    return false;
  });
}

await mkdir('trails/t', { recursive: true });
const keys = Object.keys(TILES);
console.log(`${keys.length} dlaždic`);
let failed = 0, done = 0;
for (const [k, b] of Object.entries(TILES)) {
  if (only.length && !only.includes(k)) continue;
  const f = `trails/t/${k}.json`;
  if (missingOnly && await access(f).then(() => true, () => false)) continue;
  const t0 = Date.now();
  try {
    const out = compact(await overpass(b));
    out.b = b;
    // prázdná odpověď u dlaždice, která dřív stopy měla, je spíš chyba serveru – starý soubor necháme
    if (!out.w.length) { const old = await readFile(f, 'utf8').then(JSON.parse, () => null); if (old?.w?.length) throw new Error('prázdná odpověď, nechávám starý soubor'); }
    const s = JSON.stringify(out);
    await writeFile(f, s); done++;
    console.log(`${k}: ${out.w.length} úseků, ${out.n.length / 2} uzlů, ${out.g.length} míst, ${(s.length / 1024).toFixed(0)} kB, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  } catch (e) { failed++; console.error(`${k}: ${e.message}`); }
  await sleep(4000);
}
// přehled hotových dlaždic (mapa podle něj ví, co stáhnout a kde nemusí volat Overpass)
const idx = {};
for (const f of (await readdir('trails/t')).filter(f => f.endsWith('.json'))) {
  const j = JSON.parse(await readFile('trails/t/' + f, 'utf8'));
  idx[f.slice(0, -5)] = { b: j.b, w: j.w.length, kb: Math.round(JSON.stringify(j).length / 1024) }; // i prázdné: mapa pak ví, že tam nemusí volat Overpass
}
await writeFile('trails/index.json', JSON.stringify({ v: 2, updated: new Date().toISOString(), step: STEP, tiles: idx }));
console.log(`hotovo ${done}, chyb ${failed}, v indexu ${Object.keys(idx).length} dlaždic`);
if (failed && !done) process.exit(1);

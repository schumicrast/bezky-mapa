// Předpočítá běžecké stopy z OpenStreetMap (Overpass API) pro každou oblast mapy
// a uloží je jako kompaktní statické soubory trails/<oblast>.json.
// Prohlížeč pak nemusí čekat desítky sekund na živý Overpass dotaz.
// Formát: {v:1, updated, n:[lon,lat,lon,lat,…], w:[[osmId,název,úprava,správce,[indexy uzlů; -1 = mezera]],…], g:[[název,lon,lat],…]}
import { access, mkdir, writeFile } from 'node:fs/promises';

const REGIONS = {
  jiz: [50.72, 15.0, 50.9, 15.45],
  krk: [50.62, 15.38, 50.8, 15.92],
  jes: [50.0, 16.9, 50.25, 17.35],
  kru: [50.36, 12.85, 50.8, 13.85],
  orl: [50.02, 16.25, 50.38, 16.72],
  sum: [48.93, 13.38, 49.1, 13.62],
  vys: [49.62, 15.9, 49.8, 16.15],
};
const OVP = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const UA = `bezky-mapa/1.0 (+https://github.com/${process.env.GITHUB_REPOSITORY || 'schumicrast/bezky-mapa'})`;
const args = process.argv.slice(2);
const missingOnly = args.includes('--missing'); // jen oblasti, které ještě nemají soubor
const only = args.filter(a => !a.startsWith('--'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r5 = x => Math.round(x * 1e5) / 1e5;

function query(b) {
  const B = b.join(',');
  return `[out:json][timeout:180];relation["piste:type"="nordic"](${B})->.r;(way["piste:type"="nordic"](${B});way(r.r);)->.w;.w out body geom;.r out body;(node["name"]["tourism"~"^(information|alpine_hut|wilderness_hut|viewpoint|hotel|chalet|guest_house)$"](${B});node["name"]["natural"~"^(peak|saddle|spring)$"](${B});node["name"]["place"~"^(village|hamlet|isolated_dwelling|locality|neighbourhood|suburb)$"](${B});node["name"]["amenity"~"^(restaurant|pub|shelter|parking)$"](${B});node["name"]["waterway"="dam"](${B});way["name"]["natural"="water"](${B});)->.n;.n out center;`;
}

async function overpass(b) {
  let err;
  for (let attempt = 0; attempt < 2; attempt++) {
    for (const u of OVP) {
      try {
        const r = await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(query(b)), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA } });
        if (!r.ok) throw new Error(`${u}: HTTP ${r.status}`);
        const txt = await r.text();
        if (!txt.startsWith('{')) throw new Error(`${u}: odpověď není JSON: ${txt.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 200)}`);
        return JSON.parse(txt);
      } catch (e) { err = e; console.warn(String(e), e.cause ? String(e.cause) : ''); await sleep(5000); }
    }
    await sleep(30000);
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
  return { v: 1, updated: new Date().toISOString(), n, w, g };
}

await mkdir('trails', { recursive: true });
let failed = 0;
for (const [r, b] of Object.entries(REGIONS)) {
  if (only.length && !only.includes(r)) continue;
  if (missingOnly && await access(`trails/${r}.json`).then(() => true, () => false)) continue;
  const t0 = Date.now();
  try {
    const out = compact(await overpass(b));
    if (!out.w.length) throw new Error('žádné stopy – nechávám starý soubor');
    const s = JSON.stringify(out);
    await writeFile(`trails/${r}.json`, s);
    console.log(`${r}: ${out.w.length} úseků, ${out.n.length / 2} uzlů, ${out.g.length} míst, ${(s.length / 1024).toFixed(0)} kB, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  } catch (e) { failed++; console.error(`${r}: ${e.message}`); }
  await sleep(3000);
}
if (failed === Object.keys(REGIONS).length) process.exit(1);

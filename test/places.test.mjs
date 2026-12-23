// Skutečné formulace z hlášení → místa a úseky na stopách. Spuštění: node --test test/places.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import '../places.js';

const G = { lon: [], lat: [], adj: [], wayInfo: new Map() }, gaz = [], ids = new Map();
const rad = Math.PI / 180;
const dist = (a, b) => { const h = Math.sin((b[1] - a[1]) * rad / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin((b[0] - a[0]) * rad / 2) ** 2; return 2 * 6371008.8 * Math.asin(Math.sqrt(h)); };
const node = (lon, lat) => { const k = lon + ',' + lat; let i = ids.get(k); if (i === undefined) { i = G.lon.length; ids.set(k, i); G.lon.push(lon); G.lat.push(lat); G.adj.push([]); } return i; };
const dir = new URL('../trails/', import.meta.url);
for (const f of readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.json'))) {
  const j = JSON.parse(readFileSync(new URL(f, dir)));
  for (const [n, lon, lat] of j.g || []) gaz.push({ n, p: [lon, lat] });
  for (const [id, name, , , v] of j.w || []) {
    if (G.wayInfo.has(id)) continue; G.wayInfo.set(id, { name });
    let p = -1;
    for (const k of v) { if (k < 0) { p = -1; continue; } const i = node(j.n[2 * k], j.n[2 * k + 1]); if (p >= 0 && p !== i) { const d = dist([G.lon[p], G.lat[p]], [G.lon[i], G.lat[i]]); G.adj[p].push([i, d, id]); G.adj[i].push([p, d, id]); } p = i; }
  }
}
const C = { orl: [16.38, 50.3], jiz: [15.22, 50.81], jes: [17.03, 50.19], kru: [13.73, 50.71], krk: [15.45, 50.76], sum: [13.58, 49.02] };
const run = (r, t, o) => Places.match({ t, c: C[r], src: 'kzs', ...o }, r, { G, gaz, dist }).segs;
const names = segs => segs.map(s => s.names.join(' > '));
const near = (p, q, m) => assert.ok(dist(p, q) < m, `${p} je ${Math.round(dist(p, q))} m od ${q}`);

test('5cestí: hlášení se rozdělí na úseky a vede na Pěticestí, ne k Zieleńci', () => {
  const t = 'Ze Mlýna na 5cesti, sníh ubývá, od včerejška malý poprašek, na Bukacce pozor na strouhu ve vrchní části...na Serlichu 18 aut, na srubu+2, tvrdší, možná lepší na klasiku, zvlášť od Jelenky k Homoli trošku bramboračka...od Homole k 5C nová vymrzla úprava, parádní manšestr obě cesty';
  const s = run('orl', t);
  assert.deepEqual(names(s), ['Šerlišský mlýn > Pěticestí', 'Bukačka', 'Šerlich', 'Velká Deštná – srub', 'Pod Jelenkou > Pod Homolí', 'Pod Homolí > Pěticestí']);
  const last = s.at(-1); assert.ok(last.routed);
  near(last.lines.at(-1).at(-1), [16.454, 50.242], 200);
  assert.match(t.slice(last.from, last.to), /^od Homole k 5C nová vymrzla úprava/);
});
test('zkratky a přezdívky', () => {
  for (const [r, t, n] of [
    ['orl', 'Okruh kolem VD, tvrdý', 'Velká Deštná'], ['orl', 'na ČVS dost blbý', 'Červenovodské sedlo'],
    ['kru', 'Z DL dolů po silnici', 'Dlouhá Louka'], ['jiz', 'U Blataku trochu ledovate', 'Blatný rybník'],
    ['jes', 'po Cervené na C. Boudu', 'Císařská bouda'], ['krk', 'Stoupání na Čerťák už stopu má', 'Čertova hora'],
  ]) assert.deepEqual(names(run(r, t)), [n], t);
});
test('skloňování a psaní bez diakritiky', () => {
  assert.deepEqual(names(run('krk', 'Z lisci diry na studenov, rucicky, dvoracky')), ['Liščí díra > Studenov > Ručičky > Dvoračky']);
  assert.deepEqual(names(run('jes', 'Dnes na Paprsku inverze. Stopa je mezi Palaší a Císařskou.')), ['Paprsek', 'Palaš > Císařská bouda']);
  assert.deepEqual(names(run('kru', 'Louky na Cínovci samá tráva')), ['Cínovec']);
});
test('běžná slova nejsou místa', () => {
  for (const [r, t] of [['kru', 'Pouze slunce vylepšilo skóre, v lese pohoda.'], ['jiz', 'Dnes to bylo v Jizerkách krásné'], ['jiz', 'Parkoviště na louce nefunguje'], ['orl', 'Raději běžte na pivo. Ale počasí krásný'], ['sum', 'teploty jsou v rozmezí 0,8°C']])
    assert.deepEqual(names(run(r, t)), [], t);
});
test('citovaný dotaz se použije, jen když odpověď sama žádné místo neuvádí', () => {
  assert.deepEqual(names(run('orl', 'Do Luisina v pohodě (Odpověď na dotaz uživatele Z: Lze sjet ze Šerlichu?)')), ['Luisino údolí']);
  assert.deepEqual(names(run('kru', 'Upraveno. (Odpověď na dotaz uživatele I: jaké jsou stopy na Dlouhe louce?)')), ['Dlouhá Louka']);
});
test('stejnojmenná místa se rozliší podle okolí', () => {
  const s = run('jes', 'Mravencovka - Alfrédka - Ostružná - pod Ztracenými kameny');
  assert.equal(s.length, 1); for (const l of s[0].lines) for (const p of l) near(p, [17.21, 50.01], 8000);
});
test('úseky předpočítané z nezkráceného textu', () => {
  const s = run('orl', 'Ze Šerlichu…', { x: [[0, 10, 'Šerlich (sedlo)', 'Pod Homolí'], [300, 340, 'Pod Homolí', 'Pěticestí']] });
  assert.deepEqual(names(s), ['Šerlich > Pod Homolí', 'Pod Homolí > Pěticestí']); assert.ok(s.every(x => x.routed));
});

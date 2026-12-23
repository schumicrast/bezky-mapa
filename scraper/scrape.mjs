// Stáhne nejnovější hlášení běžkařů z KamZaSněhem.cz a uloží je do comments.json.
// Podmínky webu dovolují převzetí zpráv s viditelným zdrojem a aktivním odkazem:
// ukládáme jen zkrácený text + odkaz na originál.
import { load } from 'cheerio';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import '../places.js'; // globalThis.Places – rozpoznání míst v textu, stejné jako v mapě

const BASE = 'https://www.kamzasnehem.cz/bezky/';
const UA = `bezky-mapa/1.0 (+https://github.com/${process.env.GITHUB_REPOSITORY || 'schumicrast/bezky-mapa'})`;
const REGIONS = {
  jiz: 'jizerske-hory', krk: 'krkonose', jes: 'jeseniky',
  kru: 'krusne-hory', orl: 'orlicke-hory', sum: 'sumava',
};
// náhradní body [lon, lat] pro dílčí oblasti, když se v textu nenajde žádné místo
const CENTERS = {
  'jizerske-hory/bedrichov-jizerska-magistrala': [15.22, 50.81], 'jizerske-hory/jakuszyce': [15.42, 50.815],
  'krkonose/misecky-spindleruv-mlyn': [15.56, 50.74], 'krkonose/harrachov-rokytnice': [15.45, 50.76],
  'krkonose/pec-pod-snezkou-janske-lazne': [15.75, 50.67], 'krkonose/podkrkonosi-jilemnice-vrchlabi': [15.60, 50.63],
  'krkonose/upa-rychory': [15.83, 50.70],
  'jeseniky/hruby-jesenik': [17.22, 50.08], 'jeseniky/rychlebske-hory': [17.03, 50.19], 'jeseniky/nizky-jesenik': [17.35, 49.85],
  'krusne-hory/lesna-kliny-bournak-telnice': [13.73, 50.71], 'krusne-hory/klinovec-bozi-dar': [12.93, 50.41],
  'orlicke-hory/destne-v-orlickych-horach': [16.38, 50.30], 'orlicke-hory/cenkovice-suchy-vrch': [16.66, 50.06],
  'sumava/modrava-srni': [13.49, 49.02], 'sumava/zadov-kvilda': [13.58, 49.02], 'sumava/zelezna-ruda-spicak': [13.22, 49.17],
};
const RC = { jiz: [15.25, 50.82], krk: [15.6, 50.73], jes: [17.12, 50.12], kru: [13.73, 50.71], orl: [16.38, 50.28], sum: [13.5, 49.02] };
const MAX_LEN = 450, KEEP_DAYS = 120, MAX_PER_REGION = 40;
const cut = t => (t.length > MAX_LEN ? t.slice(0, MAX_LEN).replace(/\s+\S*$/, '') + '…' : t);
const sleep = ms => new Promise(r => setTimeout(r, ms));

function parseDate(s) {
  const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2})/.exec(s || '');
  if (!m) return null;
  const p = n => String(n).padStart(2, '0');
  return `${m[3]}-${p(m[2])}-${p(m[1])}T${p(m[4])}:${m[5]}`;
}

async function scrapeRegion(r, slug) {
  const res = await fetch(BASE + slug, { headers: { 'User-Agent': UA, 'Accept-Language': 'cs' } });
  if (!res.ok) throw new Error(`${slug}: HTTP ${res.status}`);
  const $ = load(await res.text());
  const out = [];
  // první blok .posts patří oblasti; další blok na stránce jsou zprávy z celé ČR
  $('.posts').first().find('.post[id^="post"]').each((_, el) => {
    const p = $(el);
    if (p.find('.badge-post-question').length) return; // dotazy nejsou hlášení
    const id = p.attr('id').slice(4);
    const content = p.find('.post-content').first().clone();
    content.find('.post-images-gallery, script, style').remove();
    const t = content.text().replace(/\s+/g, ' ').trim();
    if (t.length < 15) return;
    const link = p.find('.post-links a').first();
    const href = (link.attr('href') || '/bezky/' + slug).replace(/^\/bezky\//, '');
    const d = parseDate(p.find('.post-created').text());
    if (!d) return;
    out.push({
      pid: id, src: 'kzs', r, a: link.text().trim() || slug, u: `${href}#post${id}`,
      au: p.find('.post-author').first().text().trim() || 'anonym', d, t, c: CENTERS[href] || RC[r],
    });
  });
  return out;
}


const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

// Ukládáme jen zkrácený text, trasa se ale často dočte až za zkrácením. Proto si z celého textu
// vypíšeme rozpoznané úseky: x = [[od, do, 'místo', 'místo', …], …]
let NAMES = null;
async function trailNames() {
  const gaz = [], ways = new Set(), dir = new URL('../trails/', import.meta.url);
  for (const f of await readdir(dir, { recursive: true })) {
    if (!f.endsWith('.json')) continue;
    const j = JSON.parse(await readFile(new URL(f, dir), 'utf8'));
    for (const [n, lon, lat] of j.g || []) gaz.push({ n, p: [lon, lat] });
    for (const w of j.w || []) if (w[1]) ways.add(w[1]);
  }
  return { gaz, ways };
}
const INDEX = {};
async function segments(r, full) {
  if (full.length <= MAX_LEN) return undefined;
  try {
    NAMES ??= await trailNames();
    const ix = INDEX[r] ??= Places.buildIndex(r, NAMES.gaz, NAMES.ways);
    const x = Places.extract(full, ix).map(s => [s.from, s.to, ...s.pls.flatMap(p => p.list || [p.n])]);
    return x.length ? x : undefined;
  } catch (e) { console.error('místa: ' + e); }
}
async function finish(list) { for (const c of list) { c.x = await segments(c.r, c.t); c.t = cut(c.t); } return list; }

// ---------- Bílá stopa Šumava: denní hlášení správce (veřejné WordPress REST API) ----------
async function scrapeBilaStopa() {
  const res = await fetch('https://bilastopa.cz/wp-json/wp/v2/posts?per_page=8&_fields=id,date,link,title,content', { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const posts = await res.json();
  return posts.map(p => {
    const t = load(p.content?.rendered || '').root().text().replace(/\s+/g, ' ').trim();
    const area = load(p.title?.rendered || '').root().text().trim() || 'Šumava';
    const c = fold(area).startsWith('kvild') ? [13.58, 49.02] : fold(area).includes('modrav') ? [13.49, 49.02] : RC.sum;
    return { pid: 'bs-' + p.id, src: 'bs', ofi: 1, r: 'sum', a: area, u: p.link, au: 'Bílá stopa Šumava', d: String(p.date).slice(0, 16), t, c };
  }).filter(c => c.t.length > 10);
}

// ---------- Jizerská o.p.s.: oznámení o úpravě stop (veřejná stránka, robots.txt Crawl-Delay 3) ----------
async function scrapeJops() {
  const base = 'https://www.jizerskaops.cz';
  const res = await fetch(base + '/zimni-info/aktualni-uprava-stop-1/', { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const $ = load(await res.text());
  const items = $('.event-message__item').slice(0, 3).map((_, el) => {
    const e = $(el);
    return { id: (e.attr('id') || '').replace('event-', ''), href: e.find('a.event-message__link').attr('href'),
      title: e.find('.event-message__heading').text().trim(), date: e.find('.event-message__date-value').first().text().trim() };
  }).get().filter(x => x.href && x.id);
  const out = [];
  for (const it of items) {
    await sleep(3000);
    let t = it.title;
    try {
      const $d = load(await (await fetch(base + it.href, { headers: { 'User-Agent': UA } })).text());
      $d('script, style, nav, header, footer, svg').remove();
      const h = $d('h1').first();
      const box = h.closest('article, main, .content, section');
      const body = (box.length ? box.first() : h.parent()).find('p, li').map((_, p) => $d(p).text().trim()).get().filter(Boolean).join(' ');
      if (body.length > 20) t = body.replace(/\s+/g, ' ');
    } catch {}
    const m = /(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/.exec(it.date);
    if (!m) continue;
    const p = n => String(n).padStart(2, '0');
    out.push({ pid: 'jops-' + it.id, src: 'jops', ofi: 1, r: 'jiz', a: it.title, u: base + it.href, au: 'Jizerská o.p.s.',
      d: `${m[3]}-${p(m[2])}-${p(m[1])}T12:00`, t, c: [15.20, 50.80] });
  }
  return out;
}
const EXTRA = { 'Bílá stopa Šumava': scrapeBilaStopa, 'Jizerská o.p.s.': scrapeJops };

const file = new URL('../comments.json', import.meta.url);
let old = [];
try { old = JSON.parse(await readFile(file, 'utf8')).comments || []; } catch {}
const byId = new Map(old.filter(c => c.pid).map(c => [c.pid, c]));
let ok = 0;
for (const [r, slug] of Object.entries(REGIONS)) {
  try {
    const list = await finish(await scrapeRegion(r, slug));
    for (const c of list) byId.set(c.pid, { ...byId.get(c.pid), ...c });
    console.log(`${slug}: ${list.length} hlášení`); ok++;
  } catch (e) { console.error(String(e)); }
  await sleep(2500);
}
for (const [name, fn] of Object.entries(EXTRA)) {
  try {
    const list = await finish(await fn());
    for (const c of list) byId.set(c.pid, { ...byId.get(c.pid), ...c });
    console.log(`${name}: ${list.length} hlášení`); ok++;
  } catch (e) { console.error(name + ': ' + e); }
  await sleep(1500);
}
// ruční hlášení z Facebooku (fb.json) – scraper je jen přimíchá, nikdy je nepřepisuje
try {
  const fb = JSON.parse(await readFile(new URL('../fb.json', import.meta.url), 'utf8')).comments || [];
  for (const [k, c] of byId) if (c.src === 'fb') byId.delete(k);
  for (const c of fb) byId.set(c.pid, { src: 'fb', ...c });
  console.log(`Facebook (ručně): ${fb.length} hlášení`);
} catch (e) { console.error('fb.json: ' + e); }
if (!ok) { console.error('Nic se nestáhlo, comments.json nechávám beze změny.'); process.exit(1); }
const cutoff = Date.now() - KEEP_DAYS * 864e5;
const all = [...byId.values()].sort((a, b) => b.d.localeCompare(a.d));
const per = {};
const comments = all.filter(c => {
  per[c.r] = (per[c.r] || 0) + 1;
  // u oblastí bez letošních zpráv (např. Šumava) nechej aspoň 5 nejnovějších
  return per[c.r] <= MAX_PER_REGION && (new Date(c.d).getTime() >= cutoff || per[c.r] <= 5);
});
await writeFile(file, JSON.stringify({ updated: new Date().toISOString(), source: 'https://www.kamzasnehem.cz/bezky', comments }, null, 1) + '\n');
console.log(`Uloženo ${comments.length} hlášení.`);

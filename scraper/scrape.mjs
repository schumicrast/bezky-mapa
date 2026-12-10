// Stáhne nejnovější hlášení běžkařů z KamZaSněhem.cz a uloží je do comments.json.
// Podmínky webu dovolují převzetí zpráv s viditelným zdrojem a aktivním odkazem:
// ukládáme jen zkrácený text + odkaz na originál.
import { load } from 'cheerio';
import { readFile, writeFile } from 'node:fs/promises';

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
    let t = content.text().replace(/\s+/g, ' ').trim();
    if (t.length < 15) return;
    if (t.length > MAX_LEN) t = t.slice(0, MAX_LEN).replace(/\s+\S*$/, '') + '…';
    const link = p.find('.post-links a').first();
    const href = (link.attr('href') || '/bezky/' + slug).replace(/^\/bezky\//, '');
    const d = parseDate(p.find('.post-created').text());
    if (!d) return;
    out.push({
      pid: id, r, a: link.text().trim() || slug, u: `${href}#post${id}`,
      au: p.find('.post-author').first().text().trim() || 'anonym', d, t, c: CENTERS[href] || RC[r],
    });
  });
  return out;
}

const file = new URL('../comments.json', import.meta.url);
let old = [];
try { old = JSON.parse(await readFile(file, 'utf8')).comments || []; } catch {}
const byId = new Map(old.filter(c => c.pid).map(c => [c.pid, c]));
let ok = 0;
for (const [r, slug] of Object.entries(REGIONS)) {
  try {
    const list = await scrapeRegion(r, slug);
    for (const c of list) byId.set(c.pid, { ...byId.get(c.pid), ...c });
    console.log(`${slug}: ${list.length} hlášení`); ok++;
  } catch (e) { console.error(String(e)); }
  await sleep(2500);
}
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

/* Názvosloví: rozpoznání míst a tras v textu hlášení („5cesti“, „VD“, „od Homole k 5C“) a jejich umístění na stopy.
   Běží v prohlížeči (index.html) i v Node (scraper/scrape.mjs, test/places.test.mjs).

   Postup: text → zmínky míst (slovník ALIASES + názvy z OSM, tolerantní k diakritice a skloňování)
           → úseky (co na sebe v textu navazuje) → body na stopách → trasa po stopách.

   Když se nějaký místní název nerozpozná, stačí ho doplnit do ALIASES. */
(() => {
'use strict';

/* ---------- slovník místních názvů ----------
   'jak to lidé píšou | další varianta': cíl
   cíl:  'Název'                    místo z OSM (musí být v datech stop)
         {n:'Název', p:[lon,lat]}   pevný bod z OSM (když název v OSM chybí nebo je nejednoznačný)
         {n:'Název', way:'…'}       pojmenovaná cesta z OSM
         ['A','B',…]                celý okruh (rozepíše se na místa)
         null                       slovo známe, ale na mapu ho umístit neumíme (nesmí se splést s něčím jiným)
   Diakritika, velikost písmen ani pád nerozhodují. */
const ALIASES = {
  jiz: {
    'stadion | bedřichov stadion': 'Bedřichov - stadion',
    'bedřichov': { n: 'Bedřichov', p: [15.143, 50.795] },
    'NL | louka | u nové louky': 'Nová Louka',
    'rozmezí | na rozmezí': 'Rozmezí', 'frýdlantsko': null,
    'smědava': 'Smědava', 'paličník': 'Paličník', 'předěl': 'Předěl', 'hřebínek': { n: 'Hřebínek', p: [15.160, 50.839] }, 'točna': 'Točna', 'vládní': 'Vládní',
    'mořina': 'Mořina', 'kůrovec': 'Kůrovec', 'holubník | pod holubníkem': 'Holubník',
    'kasárenská': { n: 'Kasárenská', way: 'Kasárenská' }, 'knížecí | knížecí cesta': { n: 'Knížecí cesta', way: 'Knížecí cesta' }, 'jezdecká | jezdecká cesta': { n: 'Jezdecká cesta', way: 'Jezdecká cesta' },
    'u křížku': null,
    'knajpa | knejpa | na knajpě | u knajpy | kneipa': 'Knajpa',
    'máří | krásná máří | krásná marie | vyhlídka máří': 'Krásná Máří',
    'žďárek | na žďárku': 'Na Žďárku',
    'blaťák | blatný rybník | blatný': 'Blatný rybník',
    'bunkr | u bunkru': 'Promenádní - u bunkru',
    'kiosk | kiosek | kiosk na promenádní': { n: 'Kiosk na Promenádní', p: [15.295, 50.841] },
    'jezírko | jezírko černá smědá | černá smědá': 'Černá Smědá',
    'vlašák | vlašský hřeben': 'Vlašský hřeben',
    'protržená | protrženka | protržená přehrada': 'Protržená přehrada',
    'souš | přehrada souš': { n: 'Souš', p: [15.319, 50.796] },
    'VS | václavíkova studánka | václavíkovi studánky': 'Václavíkova studánka',
    'polubný | horní polubný': 'Polubný',
    'čihadla | čihadlo': 'Čihadla',
    'tetřeví boudy | tetřeví bouda | tetřevky': 'U Tetřeví boudy',
    'olivetská | pod olivetskou': 'Pod Olivetskou horou',
    'přehrada | za přehradou | za přehradu': 'Za přehradou',
    'kristiánov | kristanov': 'Kristiánov',
    'královka': 'Královka',
    'kaplička': null,
    'prezidentská | prezidentská chata | pod prezidentskou': 'Pod Prezidentskou',
    'šámalka | šámalova chata': 'Šámalova chata',
    'gregorův kříž | gregor | gregorák': 'Gregorův kříž',
    'pešákovna | panský dům': { n: 'Jizerka', p: [15.346, 50.819] },
    'jizerka': { n: 'Jizerka', p: [15.346, 50.819] },
    'soušská | soušská silnice': { n: 'Soušská', way: 'Soušská' },
    'darrská | darská | darrská cesta | darská cesta': { n: 'Darrská cesta', p: [15.319, 50.796] },
    'promenádní | promenádní cesta': { n: 'Promenádní cesta', way: 'Promenádní cesta' },
    'hraniční | hraniční cesta': { n: 'Hraniční', p: [15.291, 50.841] },
    'štolpišská | stolpišská | štolpišská silnice': { n: 'Štolpišská silnice', way: 'Štolpišská silnice' },
    'jizerská | jizerská magistrála | magistrála': null,
    'jizerská 50 | jizerská padesátka | ČEZ jizerská 50': null,
    'pod černým vrchem | černý vrch': { n: 'Pod Černým vrchem', p: [15.299, 50.832] },
    'malý okruh | malý okruh magenta | magenta | magentová stopa': ['Bedřichov - stadion', 'Nová Louka', 'Hřebínek', 'Kristiánov', 'Nová Louka', 'Bedřichov - stadion'],
    'buk | u buku | bílé buky': null, // jediné „U Buku“ v OSM je jinde (Jablonec)
    'samolot': 'Samolot', 'jakuszyce | jakusyzce | jakušice': 'Jakuszyce', 'orle': 'Orle',
    'martinské údolí | martinsko': 'Martinské údolí',
    'mariánská hora | mariánskohorské boudy': 'Mariánskohorské boudy',
    'maliník': 'Sedlo Maliník', 'harrachov': 'Harrachov',
    'krásná | u kříže | od kříže | kříž': null,
    'panelka': null, 'klára': null, 'studánka': 'Václavíkova studánka', 'závory': 'Závory',
  },
  orl: {
    'mlýn | šerlišský mlýn': 'Šerlišský mlýn',
    '5cestí | 5 cestí | 5C | 5 C | pěticestí | na pěticestí | pětcestí | pesticestí': 'Pěticestí',
    'VD | velká deštná': 'Velká Deštná',
    'srub': { n: 'Velká Deštná – srub', p: [16.400, 50.302] },
    'kiosek | kiosk | bufet': null,
    'šerlich | sedlo šerlich | parkoviště šerlich': 'Šerlich (sedlo)',
    'masarykova chata | masarka | masaryčka | masar chata': 'Šerlich (Masarykova chata)',
    'jelenka | sedlo pod jelenkou | pod jelenkou': 'Pod Jelenkou',
    'homole | pod homolí | sedlo pod homolí | pod homole': 'Pod Homolí',
    'bukačka': 'Bukačka', 'bunkrovka': { n: 'Bunkrovka', way: 'Bunkrovka' },
    'luisino údolí | luisin | luisino | luisina údolí': 'Luisino údolí',
    'vrchmezí': 'Vrchmezí', 'mezivrší | na mezivrší': 'Mezivrší (rozc.)',
    'anenský vrch | anenský | anenský vrchu': 'Anenský vrch',
    'hanička': { n: 'Hanička', p: [16.514, 50.196] },
    'panské pole | panské pole parkoviště': 'Panské Pole',
    'černý kříž | sedloňovský černý kříž': 'Sedloňovský černý kříž',
    'sedloňovský vrch | sedl vrch': 'Sedloňovský vrch',
    'národní dům': 'Deštné (hotel Národní dům)',
    'deštné | deštná v orlických horách': 'Deštné v Orlických horách',
    'polom | polomské sedlo': 'Polomské sedlo',
    'kozí chlívek': 'Kozí chlívek', 'korunka': 'Korunka', 'čihalka': 'Čihalka', 'valinův pramen': 'Valinův pramen',
    'orlické záhoří | záhoří': 'Orlické Záhoří', 'zdobnice': 'Zdobnice', 'bedřichovka': null,
    'říčky | skicentrum | středisko říčky': 'Říčky v Orlických horách',
    'ČVS | červenovodské sedlo': 'Červenovodské sedlo',
    'suchák | suchý vrch': 'Suchý vrch (rozhledna)',
    'hvězda': { n: 'Hvězda', p: [16.699, 50.043] },
    '5 bratří | pět bratří | u pěti bratří': 'U Pěti bratří',
    'bukovka | buková hora': { n: 'Buková hora', p: [16.711, 50.015] },
    'kozlov | kozlovský kopec': { n: 'Kozlov', p: [16.420, 49.882] },
    'karlow | karlów': null, 'bělá': null,
  },
  krk: {
    'vrbatka | vrbatova | vrbatova bouda | vrbatova chata | vrbatovka': 'Vrbatova bouda',
    'mísečky | horní mísečky | stadion': { n: 'Horní Mísečky', p: [15.569, 50.736] },
    'vosecká | vosecká bouda': 'Vosecká bouda', 'labská | labská bouda': 'Labská bouda',
    'pramen labe | prameny labe': 'Pramen Labe',
    'snídaně | krakonošova snídaně': 'Krakonošova snídaně',
    'čerťák | čertova hora': 'Čertova hora', 'kládovka | kládová | kládová cesta': 'Kládová cesta',
    'liščí díra': 'Liščí díra (rozc.)', 'studenov': { n: 'Studenov', p: [15.449, 50.749] },
    'mumlava | mumlavský vodopád | mumlavské vodopády': { n: 'Mumlavský vodopád', p: [15.453, 50.771] },
    'kotelské sedlo': null, 'norma': null,
    'ručičky | ručiček': 'Ručičky', 'dvoračky': { n: 'Dvoračky', p: [15.513, 50.748] },
    'harrachov': 'Harrachov (bus)', 'rokytnice': 'Rokytnice nad Jizerou',
    'moravanka | chata moravanka': null,
    'horní malá úpa': 'Horní Malá Úpa', 'dolní malá úpa': 'Dolní Malá Úpa',
    'horní albeřice': 'Horní Albeřice', 'lysečinská bouda': 'Lysečinská bouda',
    'cestník | cestík': 'Cestník', 'žacléř': 'Žacléř', 'haida': { n: 'Haida', p: [15.802, 50.732] },
    'tetřevky | tetřeví boudy': 'Tetřeví Boudy', 'hoffmannovy boudy | hoffmannových bud | hoffmannova bouda | hofmanky': 'Hoffmannova bouda',
    'zrcadlovky | zrcadlové boudy': 'Zrcadlovky', 'špindl | špindlerův mlýn': 'Špindlerův Mlýn',
    'benecko | penzion na začátku': { n: 'Benecko', p: [15.562, 50.673] }, 'rovinka': { n: 'Rovinka', p: [15.564, 50.686] },
    'masarykova silnice': { n: 'Masarykova silnice', way: 'Masarykova silnice' },
    'vejsplachy': { n: 'Vejsplachy', p: [15.587, 50.620] }, 'kněžice': { n: 'Kněžice', p: [15.587, 50.637] },
    'hraběnka': { n: 'Hraběnka', p: [15.498, 50.600] }, 'kozí hřbet': null, 'vrchlabí': null,
    'lomnice nad popelkou': { n: 'Lomnice nad Popelkou', p: [15.374, 50.531] },
  },
  jes: {
    'ČHS | červenohorské sedlo': 'Červenohorské sedlo',
    'praděd': 'Praděd', 'sedlo pod pradědem | sedlo p pradědem': 'Praděd (rozc.)',
    'švýcárna': { n: 'Švýcárna', p: [17.214, 50.102] }, 'ovčárna': 'Ovčárna', 'jelení studánka | jelení': 'Jelení studánka',
    'alfrédka | alfédka | alfredka': { n: 'Alfrédka', p: [17.213, 50.020] },
    'NV | nová ves': { n: 'Nová Ves', p: [17.275, 49.991] }, 'stará ves': { n: 'Stará Ves', p: [17.230, 49.972] },
    'zelené kameny | pod zelenými kameny': 'Pod Zelenými kameny', 'malý kotel': 'Malý kotel',
    'ztracené kameny | pod ztracenými kameny': 'Pod Ztracenými kameny',
    'karlov': 'Karlov', 'žlutý potok | stříbrný potok | katr': null, 'mravencovka': 'Mravencovka',
    'ostružná': { n: 'Ostružná', p: [17.052, 50.185] }, // u Alfrédky je druhá „Ostružná“ – rozliší se podle okolních míst
    'výrovka': 'U Výrovky', 'kamzík': { n: 'Kamzík', p: [17.191, 50.106] }, 'petrovka': 'Petrovka',
    'pod hřbety': 'Pod Hřbety', 'kouty | kouty nad desnou': 'Kouty nad Desnou',
    'skřítek': { n: 'Skřítek', p: [17.155, 49.999] }, 'rabštejn': { n: 'Rabštejn', p: [17.150, 49.952] },
    'hvězda': null, 'výhledy': { n: 'Výhledy', p: [17.200, 49.965] }, 'janovice': { n: 'Janovice', p: [17.249, 49.947] },
    'rýmařov': { n: 'Rýmařov', p: [17.271, 49.931] }, 'čertův kámen': null, 'prabába': null,
    'paprsek': 'Paprsek', 'petříkov': 'Petříkov', 'palaš': 'Palaš', 'trkač': 'Trkač', 'rampa': 'Rampa',
    'císařská | císařská bouda | císařka | C bouda': { n: 'Císařská bouda', p: [17.019, 50.212] },
    'černý potok': 'Černý potok', 'brousek | bousek': 'Brousek', 'mates | útulna mates': 'Mates',
    'malý šengen': 'Malý Šengen', 'velký šengen | velký schengen': null, 'pohádka': null,
    'kunčický hřbet': { n: 'Kunčický hřbet', p: [16.962, 50.238] }, 'horní lipová | lipová': 'Horní Lipová',
    'ramzová': 'Ramzová', 'travná hora': 'Travná hora', 'smrk': { n: 'Smrk', p: [17.025, 50.232] },
    'staré město': { n: 'Staré Město', p: [16.947, 50.162] }, 'štěpánov': 'Nad Štěpánovem', 'štvanice': { n: 'Štvanice', p: [16.903, 50.179] },
    'kladské sedlo': { n: 'Kladské sedlo', p: [16.922, 50.226] }, 'medvědí bouda | medvědí b | medvědí': { n: 'Medvědí bouda', p: [16.975, 50.226] },
    'slaměnka': { n: 'Slaměnka', p: [16.833, 50.151] }, 'dolní morava': { n: 'Dolní Morava', p: [16.813, 50.154] },
    'zbojnická | zbojnická chata': { n: 'Zbojnická chata', p: [16.816, 50.182] },
    'růžovka': { n: 'Růžovka', way: 'Růžovka' }, 'milíře': { n: 'Milíře', way: 'Milíře' },
  },
  kru: {
    'DL | dlouhá louka': { n: 'Dlouhá Louka', p: [13.647, 50.650] },
    'moldava': { n: 'Moldava', p: [13.657, 50.721] },
    'tři páni | tří pánů | třípanský vrch | vrch tří pánů': 'Vrch tří pánů',
    'pod vrchem tří pánů | pod vrchem tři panu': 'Pod vrchem Tří pánů',
    'větrníky | vrtule | větrné elektrárny': 'Větrná farma u Tří Pánů',
    'vilejšov': { n: 'Vilejšov', p: [13.645, 50.681] }, 'pastviny | patviny': { n: 'Pastviny', p: [13.631, 50.706] },
    'oldřiš': 'Oldřišský vrch', 'mackov': 'Mackov', 'žebrácký roh': 'Žebrácký roh',
    'cínovec': { n: 'Cínovec', p: [13.764, 50.725] }, 'vitiška': { n: 'Vitiška', p: [13.718, 50.699] }, 'zinnwald': { n: 'Zinnwald', p: [13.751, 50.732] },
    'nové město | nové město trafo': 'Nové Město v Krušných hor.', 'loučná': { n: 'Loučná', p: [13.610, 50.649] },
    'klíny': 'Klíny', 'klínská branka': null, 'mníšek': { n: 'Mníšek', p: [13.500, 50.629] }, 'mračný vrch': 'Mračný vrch',
    'schwartenbergloipe': { n: 'Schwartenbergloipe', p: [13.466, 50.655] }, 'altenberg': { n: 'Altenberg', p: [13.743, 50.759] },
    'flájský okruh': { n: 'Flájský okruh', way: '[Z] Ski Fláje' }, 'seiffen': null,
    'abertamy | albertamy': { n: 'Abertamy', p: [12.818, 50.369] }, 'pernink': { n: 'Pernink', p: [12.784, 50.366] },
    'bludná': { n: 'Bludná', p: [12.806, 50.401] }, 'horní blatná': { n: 'Horní Blatná', p: [12.771, 50.390] },
    'boží dar | božím daru | božího daru | božímu daru': { n: 'Boží Dar', p: [12.922, 50.409] },
    'myslivny': { n: 'Myslivny', p: [12.869, 50.415] }, 'fichtelberg': { n: 'Fichtelberg', p: [12.955, 50.429] },
    'most': null, 'krmelec': null,
  },
  sum: {
    'kvilda | kvildsko': { n: 'Kvilda', p: [13.579, 49.019] }, 'horská kvilda': 'Horská Kvilda',
    'modrava | modravsko': { n: 'Modrava', p: [13.495, 49.024] }, 'srní': { n: 'Srní', p: [13.481, 49.087] },
    'prameny vltavy | pramen vltavy | prameny | pramenů': 'Pramen Vltavy',
    'pod černou horou | černá hora': { n: 'Černá hora', p: [13.544, 48.976] },
    'stráž': { n: 'Stráž', p: [13.580, 48.976] }, 'bučina': { n: 'Bučina', p: [13.592, 48.967] },
    'signálka': { n: 'Signálka', way: 'Signálka', p: [13.573, 48.992] }, 'tetřeví | tetřeví cesta': { n: 'Tetřeví cesta', p: [13.550, 49.016] },
    'jezerní slať | pod jezerní slatí': 'Jezerní slať', 'finsterau': { n: 'Finsterau', p: [13.574, 48.941] },
    'knížecí pláně': 'Knížecí pláně', 'filipova huť | filipovka': { n: 'Filipova Huť', p: [13.521, 49.030] },
    'březník': 'Březník', 'pod březníkem': 'Březník', 'rybárna': 'Rybárna', 'tříjezerní slať': 'Tříjezerní slať', 'javoří pila': 'Javoří Pila',
    'na ztraceném': 'Na Ztraceném', 'ptačí nádrž': 'Ptačí nádrž', 'černohorská nádrž': 'Černohorská nádrž',
    'modravský most': { n: 'Modravský most', p: [13.500, 49.006] }, 'zhůří': { n: 'Zhůří', p: [13.558, 49.081] },
    'roklanský potok | údolí roklanského potoka': null, 'danielova cesta': { n: 'Danielova cesta', p: [13.572, 49.051] },
    'zadov | zadov u lenců | u lenců': { n: 'Zadov', p: [13.622, 49.065] }, 'churáňov': { n: 'Churáňov', p: [13.618, 49.070] },
    'pod churáňovským vrchem': 'Pod Churáňovským vrchem', 'zlatá studna': 'Zlatá Studna',
    'pláně | plání': { n: 'Pláně', p: [13.633, 49.055] },
    'železná ruda | žel ruda | železnorudsko': { n: 'Železná Ruda', p: [13.235, 49.138] }, 'špičák': { n: 'Špičák', p: [13.227, 49.158] },
    'borová lada | borových lad | borovoladsko': { n: 'Borová Lada', p: [13.659, 48.990] }, 'židovská cesta | židovská': { n: 'Židovská cesta', p: [13.639, 48.970] },
    'vlasatá cesta | vlasatá': { n: 'Vlasatá cesta', p: [13.613, 48.998] }, 'furik': { n: 'Furík', p: [13.611, 48.957] },
    'svatý tomáš': { n: 'Svatý Tomáš', p: [14.104, 48.640] }, 'pasečná | běžky pasečná | resort pasečná': { n: 'Pasečná', p: [14.108, 48.610] },
    'schöneben': { n: 'Schöneben', p: [13.948, 48.706] }, 'hochficht': { n: 'Hochficht', p: [13.921, 48.737] },
    'moldaublick': { n: 'Moldaublick', p: [13.965, 48.696] },
  },
  vys: { 'svratka': { n: 'Svratka', p: [16.031, 49.709] } },
};

/* názvy z OSM, které jsou zároveň běžná slova nebo označují celé pohoří – v textu skoro nikdy nemyslí to místo */
const COMMON = `louka les v lese les slunce pozor sport pohoda pohodlí začínáme poledník stránce stranná údolí udoli parkoviště odbočka
 hospoda chata bouda sedlo vrch hora potok kámen kamenec kameny skála na skále skály most rybník studánka pramen kaple kaplička kostel rozcestí rozhledna
 vyhlídka výhled výhledy hřeben hřebeny vlek sjezdovka lanovka horská služba krkonoše jizerské hory jizera krušné hory orlické hory jeseníky šumava
 cesta silnice stezka trať tratě okruh začátek konec střed centrum končiny vlek jezdec kocour medvěd liška jelen tetřev zámek zámky mlýn pila lom důl jezírko přehrada nádrž
 sever jih východ západ dlouhá krátká horní dolní nová stará bílá černá červená zelená modrá žlutá magistrála místo na místě hrad peklo ráj relax domeček
 nádraží na nádraží město obec náměstí škola hřiště areál restaurace penzion hotel bufet info slovan bosna novina mír eliška sokol javor buk dub smrk jedle
 bučina kóta mezi trniště světlá bukovina hřbitov na kopci kopec na začátku na konci cihelna sluneční pláň na pláni planina nahoře dole na louce plán nad lesem u lesa pod lesem
 informace turistické trasy naučná stezka běžecké trasy krajina zima sníh hvězda milenium merkur maják rolba mladá suchá studená veselá krásný krásná krásná vyhlídka křížek kříž u kříže rozmezí hory
 poslední konečná hranice hraniční přechod státní hranice velká malá úsek trasa vysílač věž závod chalupa tábor nakraji louky lesní bufet rampa klára lesica stopa ale`;

/* ---------- texty ---------- */
const foldCh = c => { const d = c.normalize('NFD')[0].toLowerCase(); return d === 'ł' ? 'l' : d.length === 1 ? d : c; };
const fold = s => { let o = ''; for (let i = 0; i < s.length; i++) o += foldCh(s[i]); return o; }; // zachová délku, indexy sedí na původní text
const IRREG = { vsi: 'ves', dolu: 'dul', dole: 'dul', bud: 'boud' };
const kc = s => s.replace(/c$/, 'k'); // Jizerka → na Jizerce
const base = t => IRREG[t] || kc(t.length > 3 ? t.replace(/[aeiouy]$/, '') : t);
const ENDINGS = ['a', 'e', 'i', 'o', 'u', 'y', 'ou', 'em', 'om', 'im', 'ym', 'um', 'am', 'mi', 'ej', 'ho', 'ach', 'ech', 'ich', 'ych', 'ami', 'emi', 'ymi', 'imi', 'ovi', 'eho', 'iho', 'emu', 'imu'];
function forms(t) {
  const s = new Set([t, kc(t)]);
  if (IRREG[t]) s.add(IRREG[t]);
  for (const e of ENDINGS) if (t.endsWith(e) && t.length - e.length >= 3) s.add(kc(t.slice(0, -e.length)));
  return s;
}
function tokens(text) {
  const f = fold(text), out = []; const re = /\d+[a-z]+|\d+|[a-zß]+/g; let m;
  while ((m = re.exec(f))) out.push({ s: m.index, e: m.index + m[0].length, t: m[0] });
  return out;
}
const keyOf = name => tokens(name).map(x => base(x.t));

/* ---------- rejstřík názvů pro oblast ---------- */
const trie = () => ({ next: new Map(), v: undefined });
function put(root, key, v, force) { let n = root; for (const k of key) { if (!n.next.has(k)) n.next.set(k, trie()); n = n.next.get(k); } if (force || n.v === undefined) n.v = v; }
// Paprsek → na Paprsku, Cínovec → na Cínovci
const variants = key => { const l = key.at(-1); return /[^aeiouy]e[kc]$/.test(l) && l.length > 4 ? [key, [...key.slice(0, -1), kc(l.replace(/e([kc])$/, '$1'))]] : [key]; };
const lookup = (root, key) => { let n = root; for (const k of key) if (!(n = n.next.get(k))) return; return n.v; };
const cleanName = n => n.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
const commonKeys = new Set();
for (const w of COMMON.split(/\s+/)) commonKeys.add(base(fold(w)));
for (const p of ['v lese', 'na skále', 'horská služba', 'jizerské hory', 'krušné hory', 'orlické hory', 'na nádraží', 'na kopci', 'na začátku', 'na konci', 'na pláni', 'na louce', 'na hřebeni', 'u vleku', 'nad lesem', 'u lesa', 'pod lesem', 'naučná stezka', 'běžecké trasy', 'u kříže', 'státní hranice', 'sluneční pláň', 'lesní bar', 'na místě', 'krásná vyhlídka', 'horní nádrž', 'dolní nádrž']) commonKeys.add(keyOf(p).join(' '));

/* gaz: [{n, p:[lon,lat]}], ways: iterovatelné názvy pojmenovaných cest */
function buildIndex(region, gaz, ways) {
  const byName = new Map(); // očištěný název → body
  const add = (n, p) => { const k = fold(n); if (!byName.has(k)) byName.set(k, { n, ps: [] }); byName.get(k).ps.push(p); };
  for (const g of gaz) { add(g.n, g.p); const c = cleanName(g.n); if (c && c !== g.n) add(c, g.p); }
  const root = trie(), byId = new Map();
  const reg = (key, pl) => { for (const k of variants(key)) put(root, k, pl); if (pl && pl.n) byId.set(fold(pl.n), pl); };
  // 1) ruční slovník – má přednost
  for (const [ks, to] of Object.entries(ALIASES[region] || {})) {
    let pl;
    if (to === null) pl = { skip: 1 };
    else if (Array.isArray(to)) pl = { list: to };
    else if (typeof to === 'string') pl = { n: to, ps: byName.get(fold(to))?.ps || [], known: 1 };
    else pl = { n: to.n, ps: to.p ? [to.p] : [], way: to.way, known: 1 };
    // jméno „Ostružná“ má v oblasti víc míst: přidej i další stejnojmenná z OSM, vybere se podle okolí
    if (typeof to === 'object' && to?.p && /^ostružná$/i.test(to.n)) pl.ps = pl.ps.concat(byName.get(fold(to.n))?.ps || []);
    pl.alias = 1; if (pl.n) byId.set(fold(pl.n), pl);
    for (const k of ks.split('|')) for (const v of variants(keyOf(k.trim()))) put(root, v, pl, true);
  }
  // 2) pojmenované cesty: „Knížecí cesta“ i samotné „po Knížecí“
  for (const name of new Set(ways)) {
    if (!name || /[\/\[\]\d]/.test(name) || /magistr|padesat|petka|okruh|tour|loipe$/.test(fold(name))) continue;
    const m = /^(.+?) (cesta|silnice|stezka)$/i.exec(name); const key = keyOf(name);
    if (key.length > 3 || (key.length === 1 && commonKeys.has(key[0]))) continue;
    const pl = { n: name, ps: [], way: name };
    reg(key, pl); if (m && /[áíé]$/.test(m[1]) && !commonKeys.has(keyOf(m[1]).join(' '))) reg(keyOf(m[1]), pl);
  }
  // 3) místa z OSM
  for (const { n, ps } of byName.values()) {
    if (/[\d\/„"–:?!,]| - /.test(n) || n !== cleanName(n) || !/^\p{Lu}/u.test(n)) continue;
    const key = keyOf(n); if (!key.length || key.length > 4 || key.join('').length < 4 || commonKeys.has(key.join(' '))) continue;
    // „na Paprsku“ je Paprsek ze slovníku, ne sousední rozcestí „U Paprsku“
    const al = /^(u|na)$/.test(key[0]) && key.length > 1 ? lookup(root, key.slice(1)) : undefined;
    if (al && (al.skip || al.list || al.known && al.alias)) { reg(key, al); continue; }
    reg(key, { n, ps, known: key.length > 1 });
    if (/^(u|na)$/.test(key[0]) && key.length === 2 && key[1].length > 4 && !commonKeys.has(key[1])) reg(key.slice(1), { n, ps });
  }
  return { root, byName, byId };
}
function byCanon(ix, n) { const k = fold(n); const a = ix.byId.get(k); if (a) return a; const g = ix.byName.get(k); return g ? { n: g.n, ps: g.ps, known: 1 } : null; }

/* ---------- zmínky a úseky v textu ---------- */
function longest(root, tk, i, text) {
  let best = null;
  (function go(node, j, dot) { // tečku uvnitř jména („Sedl. vrch“) dovol jen u názvů ze slovníku
    if (node.v !== undefined && (!dot || node.v.alias) && j > i && (!best || j > best.j)) best = { j, v: node.v };
    if (j >= tk.length || j - i > 5) return;
    const sep = j > i ? text.slice(tk[j - 1].e, tk[j].s) : ' ';
    if (!/^[\s.,]{1,3}$/.test(sep)) return;
    for (const f of tk[j].f ??= forms(tk[j].t)) { const nx = node.next.get(f); if (nx) go(nx, j + 1, dot || sep.trim() !== ''); }
  })(root, i, false);
  return best;
}
const CAP_ONLY = new Set(['louka', 'protrzena', 'olivetska', 'pastviny', 'hvezda', 'medvedi', 'jeleni', 'plane', 'plani', 'prameny', 'krizek'].map(base));
function mentions(text, ix) {
  const tk = tokens(text), out = [];
  for (let i = 0; i < tk.length; i++) {
    const h = longest(ix.root, tk, i, text); if (!h) continue;
    const s = tk[i].s, e = tk[h.j - 1].e, v = h.v, raw = text.slice(s, e);
    const cap = /\p{Lu}/u.test(raw);
    // zkratky (VD, DL, NL…) jen velkými písmeny („Vs“ ano, „vs“ ne)
    if (h.j - i === 1 && tk[i].t.length <= 3 && !/\d/.test(raw) && !/^\p{Lu}/u.test(raw)) continue;
    // jednoslovné jméno, které není ve slovníku, ber jen s velkým písmenem
    if (!v.skip && !v.known && !v.list && !cap) continue;
    if (h.j - i === 1 && (!cap && CAP_ONLY.has(base(tk[i].t)) || /^jizerk(y|ach|am|ami)$/.test(tk[i].t))) continue; // „na louce“, „v Jizerkách“
    if (!v.skip) out.push({ s, e, pl: v, raw });
    i = h.j - 1;
  }
  return out;
}
/* citovaný dotaz („Odpověď na dotaz uživatele …“) není hlášení */
function questionRanges(text) {
  const r = []; const re = /\(Odpověď na dotaz/g; let m;
  while ((m = re.exec(text))) { let d = 0, i = m.index; for (; i < text.length; i++) { if (text[i] === '(') d++; else if (text[i] === ')' && --d === 0) break; } r.push([m.index, i + 1]); re.lastIndex = i + 1; }
  return r;
}
const isBreak = g => /[;!?…\n]|\.{2,}|\.\s+(?=\p{Lu}|$)|[^\s.]{3,}\.(?=\p{Lu})|\p{Extended_Pictographic}/u.test(g);
function locative(m) { // „na Bukačce“, „na Šerlichu“ = stav na jednom místě, ne cesta někam
  const n = fold(cleanName(m.pl.n || '')).split(' ').pop(), r = fold(m.raw).split(/\s+/).pop();
  return (n.endsWith('a') && r.endsWith('e')) || (/[bcdfghjklmnpqrstvwxz]$/.test(n) && /[ue]$/.test(r)) || /(ach|ech|ich)$/.test(r) && r !== n;
}
/* spojuje se to, co na sebe v textu navazuje: „A – B – C“, „z A přes B na C“, „od A k B“ */
function linked(text, a, b, next) {
  const gap = text.slice(a.e, b.s), g = fold(gap);
  if (isBreak(gap)) return false;
  if (/^\s*$/.test(gap)) return true;
  if (/^[^\p{L}\d]*[-–—>→][^\p{L}\d]*$/u.test(gap)) return true;
  if (/\s[-–—]+\s*$/.test(gap) && gap.length < 45) return true;
  if (/^\s*(\([^)]*\))?\s*[-–—]/.test(gap) && gap.length < 45) return true;
  if (/^\s*[,+]\s*$/.test(gap)) return !locative(b);
  if (/(^|\s)(od|z|ze)\s*$/.test(g)) return !next && gap.length < 25; // „od X k Y“ začíná nový úsek
  if (/(^|[\s,])(na|v|ve|u)\s*$/.test(g) && locative(b)) return false;
  if (gap.length > 60) return false;
  return /(^|[\s,(])(na|do|k|ke|pres|po|kolem|okolo|smer|smerem|az|pod|nad|za|podel|a|i|zpet)\s*$/.test(g);
}
/* → [{from,to,pls:[místo,…]}] – from/to je úryvek textu, který k úseku patří */
function extract(text, ix) {
  let ms = mentions(text, ix); const q = questionRanges(text);
  const own = ms.filter(m => !q.some(r => m.s >= r[0] && m.s < r[1]));
  const useQ = !own.length; if (!useQ) ms = own;
  const segs = []; let cur = null;
  ms.forEach((m, i) => {
    const p = ms[i - 1], n = ms[i + 1];
    if (cur && linked(text, p, m, n && !isBreak(text.slice(m.e, n.s)))) cur.ms.push(m);
    else segs.push(cur = { ms: [m] });
  });
  return segs.map((s, i) => {
    const a = s.ms[0], b = s.ms.at(-1);
    // úryvek: od začátku věty (nebo konce předchozího úseku) po začátek dalšího úseku či konec věty
    const lo = i ? segs[i - 1].ms.at(-1).e : 0, hi = i + 1 < segs.length ? segs[i + 1].ms[0].s : text.length;
    const pre = text.slice(lo, a.s), post = text.slice(b.e, hi);
    const pb = Math.max(...['. ', '! ', '? ', '…', '..', ', ', '; ', '\n', ': '].map(x => { const k = pre.lastIndexOf(x); return k < 0 ? -1 : k + x.length; }), pre.search(/\s\S{1,8}\s$/) >= 0 && i ? pre.search(/\s\S{1,8}\s$/) + 1 : -1);
    const em = /[.!?…](?=\s|\p{Lu}|$|\.)/u.exec(post);
    let from = pb >= 0 ? lo + pb : lo, to = em ? b.e + em.index + 1 : hi;
    if (!em && i + 1 < segs.length) { const cm = post.lastIndexOf(','); if (cm > 0) to = b.e + cm; }
    while (from < a.s && /[\s,.;:…]/.test(text[from])) from++;
    while (to > b.e && /\s/.test(text[to - 1])) to--;
    return { from, to, pls: s.ms.map(m => m.pl) };
  });
}

/* ---------- body na stopách ---------- */
const CELL = 0.01;
function graphIndex(G) {
  if (G._pi && G._pi.n === G.lon.length && G._pi.w === G.wayInfo.size) return G._pi;
  const n = G.lon.length, grid = new Map(), comp = new Int32Array(n).fill(-1), size = [];
  for (let i = 0; i < n; i++) { const k = Math.floor(G.lon[i] / CELL) + ',' + Math.floor(G.lat[i] / CELL); const a = grid.get(k); if (a) a.push(i); else grid.set(k, [i]); }
  for (let i = 0; i < n; i++) { if (comp[i] >= 0) continue; const c = size.length, st = [i]; comp[i] = c; let z = 0; while (st.length) { const u = st.pop(); z++; for (const e of G.adj[u]) if (comp[e[0]] < 0) { comp[e[0]] = c; st.push(e[0]); } } size.push(z); }
  const wayEdges = new Map();
  for (let u = 0; u < n; u++) for (const [v, d, id] of G.adj[u]) if (u < v) { const nm = G.wayInfo.get(id)?.name; if (!nm) continue; for (const x of nm.split(' / ')) { const a = wayEdges.get(x); if (a) a.push([u, v, d]); else wayEdges.set(x, [[u, v, d]]); } }
  return G._pi = { bridges: bridges(G, comp, size), n, w: G.wayInfo.size, grid, comp, size, wayEdges, snap: new Map(), ix: {} };
}
function snap(p, ctx, gi, maxD = 1500) {
  const k = p[0] + ',' + p[1]; if (gi.snap.has(k)) return gi.snap.get(k);
  const { G, dist } = ctx; let b = -1, bd = maxD, B = -1, Bd = maxD; // B = nejbližší uzel souvislé sítě stop
  const cx = Math.floor(p[0] / CELL), cy = Math.floor(p[1] / CELL);
  for (let x = cx - 3; x <= cx + 3; x++) for (let y = cy - 2; y <= cy + 2; y++) for (const i of gi.grid.get(x + ',' + y) || []) {
    const d = dist(p, [G.lon[i], G.lat[i]]);
    if (d < bd) { bd = d; b = i; }
    if (d < Bd && gi.size[gi.comp[i]] >= 200) { Bd = d; B = i; }
  }
  const r = B >= 0 && Bd <= Math.max(bd + 250, 350) ? B : b; gi.snap.set(k, r); return r;
}

/* V OSM jsou stopy na přejezdech silnic a u parkovišť často přerušené o desítky až stovky metrů
   (Mezivrší, Šerlich). Pro hledání trasy tyhle mezery přemostíme; na mapě se přes ně čára nekreslí. */
const GAP = 450, GC = 0.0065;
function bridges(G, comp, size) {
  const out = new Map(), grid = new Map(), best = new Map(), n = G.lon.length;
  const ok = i => size[comp[i]] >= 15;
  for (let i = 0; i < n; i++) if (ok(i)) { const k = Math.floor(G.lon[i] / GC) * 1e5 + Math.floor(G.lat[i] / GC); const a = grid.get(k); if (a) a.push(i); else grid.set(k, [i]); }
  const cl = Math.cos((G.lat[0] || 50) * Math.PI / 180) * 111195, m2 = GAP * GAP, big = size.indexOf(size.reduce((a, b) => Math.max(a, b), 0));
  for (let i = 0; i < n; i++) {
    if (!ok(i) || comp[i] === big) continue;
    const cx = Math.floor(G.lon[i] / GC), cy = Math.floor(G.lat[i] / GC);
    for (let x = cx - 1; x <= cx + 1; x++) for (let y = cy - 1; y <= cy + 1; y++) for (const j of grid.get(x * 1e5 + y) || []) {
      if (comp[j] === comp[i]) continue;
      const dx = (G.lon[i] - G.lon[j]) * cl, dy = (G.lat[i] - G.lat[j]) * 111195, d = dx * dx + dy * dy; if (d > m2) continue;
      // jedna spojka na dvojici sítí a čtverec sítě
      const k = Math.min(comp[i], comp[j]) + '-' + Math.max(comp[i], comp[j]) + '@' + cx + ',' + cy, b = best.get(k);
      if (!b || d < b[0]) best.set(k, [d, i, j]);
    }
  }
  for (const [d2, i, j] of best.values()) { const d = Math.sqrt(d2); for (const [u, v] of [[i, j], [j, i]]) { const a = out.get(u) || []; a.push([v, d]); out.set(u, a); } }
  return out;
}
/* nejkratší cesta po stopách; dst = -1 → všechno do vzdálenosti limit */
function dijkstra(G, br, src, dst, limit) {
  const D = new Map([[src, 0]]), P = new Map(), h = [[0, src]];
  const push = x => { h.push(x); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
  const pop = () => { const t = h[0], l = h.pop(); if (h.length) { h[0] = l; let i = 0; for (;;) { let a = 2 * i + 1, b = a + 1, m = i; if (a < h.length && h[a][0] < h[m][0]) m = a; if (b < h.length && h[b][0] < h[m][0]) m = b; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return t; };
  while (h.length) {
    const [d, u] = pop(); if (d > D.get(u)) continue; if (u === dst || d > limit) break;
    const relax = (v, w) => { const nd = d + w; if (nd < (D.get(v) ?? Infinity)) { D.set(v, nd); P.set(v, u); push([nd, v]); } };
    for (const e of G.adj[u]) relax(e[0], e[1]);
    if (dst >= 0 && br.has(u)) for (const [v, w] of br.get(u)) relax(v, w * 3 + 50); // mezera jen když to jinak nejde
  }
  return { D, P };
}

const MAX_HINT = 28000;
function candidates(pl, hint, ctx, gi) {
  const { G, dist } = ctx, out = [];
  if (pl.way) {
    const es = (gi.wayEdges.get(pl.way) || []).filter(([u]) => dist(hint, [G.lon[u], G.lat[u]]) < MAX_HINT);
    const st = Math.max(1, Math.floor(es.length / 14)); for (let i = 0; i < es.length; i += st) out.push({ p: [G.lon[es[i][0]], G.lat[es[i][0]]], node: es[i][0] });
    if (out.length) return out;
  }
  for (const p of pl.ps) {
    if (dist(hint, p) > MAX_HINT && !(pl.known && pl.ps.length === 1 && dist(hint, p) < 80000)) continue;
    if (out.some(o => dist(o.p, p) < 60)) continue;
    const node = snap(p, ctx, gi); if (node < 0 && !pl.known) continue;
    out.push({ p, node });
  }
  return out.some(o => o.node >= 0) ? out.filter(o => o.node >= 0) : out;
}
/* z více stejnojmenných míst vybere ta, která leží u sebe a blízko oblasti hlášení */
function choose(items, hint, dist) {
  let prev = null; const back = [];
  for (const it of items) {
    const cur = it.c.map(c => { let best = 0, from = -1; if (prev) { best = Infinity; prev.forEach((w, j) => { const v = w + dist(items[back.length - 1].c[j].p, c.p); if (v < best) { best = v; from = j; } }); } return [best + 0.25 * dist(hint, c.p), from]; });
    back.push(cur.map(x => x[1])); prev = cur.map(x => x[0]);
  }
  let j = prev.indexOf(Math.min(...prev)); const r = [];
  for (let i = items.length - 1; i >= 0; i--) { r[i] = items[i].c[j]; j = back[i][j]; }
  return r;
}

/* hlavní vstup: hlášení → {segs:[{from,to,names,lines,at}], names} */
function match(c, region, ctx) {
  const { G, gaz, dist } = ctx, gi = graphIndex(G);
  const ix = gi.ix[region]?.g === gaz.length ? gi.ix[region].v : (gi.ix[region] = { g: gaz.length, v: buildIndex(region, gaz, [...G.wayInfo.values()].map(w => w.name)) }).v;
  const canon = ns => ns.map(n => byCanon(ix, n)).filter(Boolean);
  let raw = c.x ? c.x.map(([from, to, ...ns]) => ({ from, to, pls: canon(ns) })) : extract(c.t, ix);
  if (c.w?.length) { // ručně zadaná místa (Facebook): použij je, pokud jich text sám neřekne aspoň tolik
    const cnt = new Set(raw.flatMap(s => s.pls.map(p => p.n))).size;
    if (cnt < c.w.length) raw = c.w.length ? [{ from: 0, to: c.t.length, pls: c.w.flatMap(w => { const s = extract(w, ix); return s.length ? s[0].pls : canon([w]); }) }] : raw;
  }
  let hintArea = false;
  if (!raw.some(s => s.pls.length) && c.src && c.src !== 'kzs') { raw = extract(c.a || '', ix).map(s => ({ ...s, from: 0, to: 0 })); hintArea = true; }
  const line = ns => ns.map(v => [G.lon[v], G.lat[v]]);
  const near = (src, r) => { const { D, P } = dijkstra(G, gi.bridges, src, -1, r); const o = []; for (const [v, u] of P) if (D.get(u) < r) o.push([u, v]); return o; };
  const segs = [];
  for (const s of raw) {
    const items = [];
    for (const pl of s.pls.flatMap(p => p.list ? canon(p.list) : [p])) {
      if (items.at(-1)?.pl.n === pl.n) continue;
      const cs = candidates(pl, c.c, ctx, gi); if (cs.length) items.push({ pl, c: cs });
    }
    if (!items.length) continue;
    const pick = choose(items, c.c, dist), lines = [], done = new Set(), nodes = new Set();
    const push = ns => { lines.push(line(ns)); ns.forEach(v => nodes.add(v)); };
    for (let i = 1; i < pick.length; i++) {
      const a = pick[i - 1].node, b = pick[i].node; if (a < 0 || b < 0) continue;
      if (a === b) { continue; }
      const straight = dist([G.lon[a], G.lat[a]], [G.lon[b], G.lat[b]]), lim = straight * 2.5 + 3000;
      if (straight > 20000) continue;
      const { D, P } = dijkstra(G, gi.bridges, a, b, lim); if (!((D.get(b) ?? Infinity) <= lim)) continue;
      let part = [b], u = b, any = false; const flush = () => { if (part.length > 1) { push(part.reverse()); any = true; } };
      while (u !== a) { const v = P.get(u); if (!G.adj[u].some(e => e[0] === v)) { flush(); part = [v]; } else part.push(v); u = v; }
      flush(); if (any) done.add(i - 1).add(i);
    }
    items.forEach((it, i) => {
      if (it.pl.way) { // pojmenovaná cesta: zvýrazni ji celou, pokud není příliš dlouhá
        const at = pick[i].p, es = (gi.wayEdges.get(it.pl.way) || []).filter(([u]) => dist(at, [G.lon[u], G.lat[u]]) < 8000);
        if (es.length && es.reduce((x, e) => x + e[2], 0) < 12000) { es.forEach(([u, v]) => push([u, v])); return; }
      }
      if (!done.has(i) && pick[i].node >= 0) near(pick[i].node, 400).forEach(push);
    });
    const long = lines.reduce((m, l) => (l.length > (m?.length || 0) ? l : m), null);
    segs.push({ from: s.from, to: Math.min(s.to, c.t.length), names: items.map(i => i.pl.n.replace(/ \((rozc\.|bus|sedlo|rozhledna)\)$/i, '')), lines, nodes, at: done.size ? long[long.length >> 1] : pick[0].p, routed: done.size > 0 });
  }
  return { segs, area: hintArea };
}

globalThis.Places = { match, extract, buildIndex, fold, ALIASES };
})();

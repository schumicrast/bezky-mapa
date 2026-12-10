import('/overlay-dismiss.js').catch(error => console.warn('Overlay dismissal unavailable', error));
(() => {
  // The regional menu belongs next to search in the sticky navigation.
  const stickyRow = document.querySelector('.sumava-sticky > .wrap');
  const misplacedMenu = document.querySelector('header > .site-hamburger');
  if (stickyRow && misplacedMenu && !stickyRow.querySelector('.site-hamburger')) {
    stickyRow.append(misplacedMenu);
  }

  const czechDestinations = [
    ['Šumava', '/sumava'], ['Krkonoše', '/krkonose'],
    ['Jizerské hory', '/jizerske-hory'], ['Krušné hory', '/krusne-hory'],
    ['Orlické hory', '/orlicke-hory'], ['Jeseníky', '/jeseniky'],
    ['Vysočina', '/vysocina'], ['Beskydy', '/beskydy'],
    ['Lužické hory', '/luzicke-hory'], ['Český les', '/cesky-les'],
    ['Slavkovský les', '/slavkovsky-les'], ['Drahanská vrchovina', '/drahanska-vrchovina']
  ];
  const foreignDestinations = [
    ['Alpy', '/alpy/oblasti'], ['Tatry', '/tatry'], ['Polsko', '/polsko'],
    ['Severské země', '/severske-zeme']
  ];
  const rangeNavigation = [
    { label:'Šumava', href:'/sumava', aliases:['sumava','zeleznaruda','zeleznorudsko','prasily','modrava','zadov','kvilda','borova-lada','strazny','pasecna','nova-pec','stozec','vimperk-vodnik'], nearby:['cesky-les','krusne-hory','vysocina'], areas:[['Železná Ruda','/sumava/zeleznorudsko'],['Prášily','/sumava/prasily'],['Modrava','/sumava/modrava'],['Zadov','/sumava/zadov'],['Kvilda','/sumava/kvilda'],['Borová Lada','/sumava/borova-lada'],['Strážný','/sumava/strazny'],['Pasečná','/sumava/pasecna'],['Nová Pec','/sumava/nova-pec'],['Stožec','/sumava/stozec'],['Vimperk · Vodník','/sumava/vimperk']] },
    { label:'Krkonoše', href:'/krkonose', aliases:['krkonose','harrachov','benecko','pec-pod-snezkou','spindleruv-mlyn','vrchlabi','zacler'], nearby:['jizerske-hory','orlicke-hory','luzicke-hory'], areas:[['Harrachov','/krkonose/harrachov'],['Benecko','/krkonose/benecko'],['Pec pod Sněžkou','/krkonose/pec-pod-snezkou'],['Špindlerův Mlýn','/krkonose/spindleruv-mlyn'],['Vrchlabí','/krkonose/vrchlabi'],['Vejsplachy','/krkonose/vrchlabi-vejsplachy'],['Žacléř','/krkonose/zacler']] },
    { label:'Jizerské hory', href:'/jizerske-hory', aliases:['jizerske-hory','jizerske','bedrichov','hrabetice','jizerka','josefuv-dul','liberec','oldrichov','smedava','sous'], nearby:['krkonose','luzicke-hory','krusne-hory'], areas:[['Bedřichov','/jizerske-hory/bedrichov'],['Hrabětice a Maxov','/jizerske-hory/hrabetice-a-maxov'],['Jizerka','/jizerske-hory/jizerka'],['Josefův Důl','/jizerske-hory/josefuv-dul'],['Liberec','/jizerske-hory/liberec'],['Oldřichov v Hájích','/jizerske-hory/oldrichov-v-hajich'],['Smědava','/jizerske-hory/smedava'],['Souš','/jizerske-hory/sous']] },
    { label:'Krušné hory', href:'/krusne-hory', aliases:['krusne-hory','krusne','bublava','pernink','bozi-dar','medenec','lesna','dlouha-louka','adolfov'], nearby:['cesky-les','luzicke-hory','jizerske-hory'], areas:[['Bublava a Přebuz','/krusne-hory/bublava-prebuz'],['Pernink a Abertamy','/krusne-hory/pernink-abertamy'],['Boží Dar a Klínovec','/krusne-hory/bozi-dar-klinovec'],['Měděnec a Kovářská','/krusne-hory/medenec-kovarska'],['Lesná a Klíny','/krusne-hory/lesna-kliny'],['Dlouhá Louka a Cínovec','/krusne-hory/dlouha-louka-cinovec'],['Adolfov a Tisá','/krusne-hory/adolfov-tisa']] },
    { label:'Orlické hory', href:'/orlicke-hory', aliases:['orlicke-hory','orlicke','olesnice','destne','zahori','ricky','rokytnice','suchy-vrch'], nearby:['krkonose','jeseniky','vysocina'], areas:[['Olešnice a Sedloňov','/orlicke-hory/olesnice'],['Deštné a Šerlich','/orlicke-hory/destne'],['Orlické Záhoří','/orlicke-hory/zahori'],['Říčky a Zdobnice','/orlicke-hory/ricky'],['Rokytnice a Hanička','/orlicke-hory/rokytnice'],['Suchý vrch a Čenkovice','/orlicke-hory/suchy-vrch']] },
    { label:'Jeseníky', href:'/jeseniky', aliases:['jeseniky','branna','chs','jesenik','karlov','kouty','paprsek','praded','ramzova','rejviz','skritek','stare-mesto'], nearby:['orlicke-hory','vysocina','beskydy'], areas:[['Branná','/jeseniky/branna'],['Červenohorské sedlo','/jeseniky/cervenohorske-sedlo'],['Jeseník a Bělá pod Pradědem','/jeseniky/jesenik'],['Karlov pod Pradědem','/jeseniky/karlov-pod-pradedem'],['Kouty nad Desnou','/jeseniky/kouty-nad-desnou'],['Paprsek','/jeseniky/paprsek'],['Praděd a Kurzovní','/jeseniky/praded-kurzovni'],['Ramzová a Šerák','/jeseniky/ramzova'],['Rejvíz','/jeseniky/rejviz'],['Skřítek','/jeseniky/skritek'],['Staré Město pod Sněžníkem','/jeseniky/stare-mesto']] },
    { label:'Vysočina', href:'/vysocina', aliases:['vysocina'], nearby:['orlicke-hory','jeseniky','beskydy'], areas:[['Novoměstsko','/vysocina/novomestsko'],['Fryšava a Sněžné','/vysocina/frysava-snezne'],['Žďársko','/vysocina/zdarsko'],['Velké Dářko','/vysocina/velke-darko'],['Svratka a Herálec','/vysocina/svratka-heralec'],['Bystřicko','/vysocina/bystricko'],['Jihlavsko a Telčsko','/vysocina/jihlavsko-telcsko']] },
    { label:'Beskydy', href:'/beskydy', aliases:['beskydy','bila','celadna','grun','jablunkovsko','karlovice','lysa','moravka','ostravice','pustevny','velky-javornik'], nearby:['jeseniky','vysocina','orlicke-hory'], areas:[['Bílá','/beskydy/bila'],['Čeladná a SnowArena','/beskydy/celadna-snowarena'],['Gruň a Staré Hamry','/beskydy/grun'],['Mosty u Jablunkova','/beskydy/jablunkovsko'],['Velké Karlovice a Javorníky','/beskydy/velke-karlovice'],['Lysá hora','/beskydy/lysohorska-magistrala'],['Morávka a Svinorky','/beskydy/moravka-svinorky'],['Ostravice','/beskydy/ostravice'],['Pustevny','/beskydy/pustevny'],['Velký Javorník','/beskydy/velky-javornik']] },
    { label:'Lužické hory', href:'/luzicke-hory', aliases:['luzicke-hory','luzicke','polevsko','prachen','prysk','jedlova','cvikov','luz'], nearby:['krkonose','jizerske-hory','krusne-hory'], areas:[['Polevsko a Jedličná','/luzicke-hory/polevsko'],['Prácheň a Okrouhlá','/luzicke-hory/prachen'],['Prysk a Kytlice','/luzicke-hory/prysk'],['Jedlová a Nová Huť','/luzicke-hory/jedlova'],['Cvikov a Svor','/luzicke-hory/cvikov'],['Luž a Horní Světlá','/luzicke-hory/luz']] },
    { label:'Český les', href:'/cesky-les', aliases:['cesky-les','cerchov'], nearby:['sumava','krusne-hory','luzicke-hory'], areas:[['Čerchov','/cesky-les/cerchov']] },
    {"label":"Drahanská vrchovina","href":"/drahanska-vrchovina","aliases":["drahanska-vrchovina","boskovicko"],"nearby":["vysocina","jeseniky"],"areas":[["Benešov","/drahanska-vrchovina/benesov"],["Kořenec","/drahanska-vrchovina/korenec"],["Malé Hradisko","/drahanska-vrchovina/male-hradisko"],["Okrouhlá","/drahanska-vrchovina/okrouhla"],["Protivanov","/drahanska-vrchovina/protivanov"],["Suchý","/drahanska-vrchovina/suchy"],["Velenov","/drahanska-vrchovina/velenov"]]},
    { label:'Slavkovský les', href:'/slavkovsky-les', aliases:['slavkovsky-les','marianske-lazne'], nearby:['cesky-les','krusne-hory','sumava'], areas:[['Mariánské Lázně','/slavkovsky-les/marianske-lazne']] }
  ];
  const localityAreaAliases = {
    '/sumava': { zeleznaruda:'zeleznorudsko', 'vimperk-vodnik':'vimperk' },
    '/beskydy': { 'beskydy-karlovice':'velke-karlovice', 'beskydy-lysa':'lysohorska-magistrala' }
  };
  const nordicMaps = [['GPS mapa', '/mapa-upravy-stop', 'map'], ['Trasy a okruhy', '/trasy', 'route']];
  const czechMenuLinks = () => [...czechDestinations, ...nordicMaps].map(makeMenuLink);
  const mainPages = [
    ['Zprávy z terénu', '/zpravy', 'report'],
    ['Přispět na úpravu stop', '/prispevky-na-bezkarske-trasy', 'support'],
    ['Závody', '/zavody', 'race'], ['Kurzy běžek', '/akce', 'course'],
    ['Pravidla bílé stopy', '/pravidla/bile-stopy', 'rules'], ['Novinky a události', '/#novinky', 'news'],
    ['Tipy na výlet', 'blog/index.html', 'tips'], ['Čepice Bjež', '/#cepice', 'apparel']
  ];
  const siteRoot = document.body.dataset.siteRoot || '';
  const siteHref = href => /^(https?:|mailto:|tel:|#)/i.test(href) ? href : `${siteRoot}${href}`;
  const menuIcons = {
    route: '<path d="M5 4h9a4 4 0 0 1 0 8H9a4 4 0 0 0 0 8h10"/><circle cx="4" cy="4" r="1"/><circle cx="20" cy="20" r="1"/>',
    map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
    race: '<path d="M8 21h8m-4-4v4M7 4H4v2a5 5 0 0 0 5 5m8-7h3v2a5 5 0 0 1-5 5M7 3h10v7a5 5 0 0 1-10 0z"/><path d="m12 5 .8 1.8 2 .2-1.5 1.3.4 2-1.7-1-1.7 1 .4-2-1.5-1.3 2-.2z"/>' ,
    course: '<path d="m4 20 5-1 8-11 3 2-8 11-4 2M5 4l14 16M3 20l4 1"/><circle cx="14" cy="4" r="2"/>',
    rules: '<path d="m12 22 8-4V6l-8-4-8 4v12z"/><path d="m9 12 2 2 4-5"/>',
    news: '<path d="M4 5h16v15H4zM8 9h8M8 13h8m-8 4h5"/><path d="M7 2v3m10-3v3"/>',
    tips: '<path d="m12 3 2.4 5.8L20 11l-5.6 2.2L12 19l-2.4-5.8L4 11l5.6-2.2z"/><path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z"/>',
    apparel: '<path d="M5 13a7 7 0 0 1 14 0v6H5zM5 14h14M8 13v-1m4 1v-1m4 1v-1"/>',
    stay: '<path d="M4 21V4h16v17M2 21h20M9 21v-5h6v5M8 8h1m6 0h1M8 11h1m6 0h1"/>',
    camera: '<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
    report: '<path d="M4 5h16v12H9l-5 4zM8 9h8m-8 4h5"/><path d="M18 2v4m-2-2h4"/>',
    support: '<use href="/assets/icon-contribution.svg#coin"/>'
  };
  const regionalPages = new Set(['krkonose-page','jizerske-page','krusne-page','orlicke-page','jeseniky-page','vysocina-page','beskydy-page','luzicke-page','cesky-les-page','slavkovsky-les-page']);
  const foreignPages = new Set([
    '/alpy',
    '/alpy/oblasti',
    '/tatry',
    '/polsko',
    '/severske-zeme'
  ]);

  const makeGroup = (title, items, note = '') => {
    const section = document.createElement('section');
    section.className = 'mountain-menu-group';
    const heading = document.createElement('strong');
    heading.className = 'mountain-menu-heading';
    heading.textContent = title;
    section.append(heading);
    if (note) {
      const description = document.createElement('small');
      description.className = 'mountain-menu-note';
      description.textContent = note;
      section.append(description);
    }
    items.forEach(item => {
      if (item.matches('a:not(.add-report)')) {
        let label = item.querySelector(':scope > span:not([aria-hidden="true"])');
        if (!label) {
          label = document.createElement('span');
          for (const node of [...item.childNodes]) {
            if (node.nodeType === Node.TEXT_NODE) label.append(node);
          }
          item.append(label);
        }
        label.classList.add('grouped-menu-label');
      }
      section.append(item);
    });
    return section;
  };

  const makeMenuLink = ([label, href, icon]) => {
    const link = document.createElement('a');
    link.href = siteHref(href);
    if (icon && menuIcons[icon]) {
      link.classList.add('menu-item-link');
      link.innerHTML = `<svg class="menu-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${menuIcons[icon]}</svg>`;
      const text = document.createElement('span');
      text.textContent = label;
      link.append(text);
    } else link.textContent = label;
    return link;
  };

  const fillSharedMountainMenu = nav => {
    const isHomePage = document.body.classList.contains('home-page');
    const links = isHomePage
      ? [...czechDestinations, ...foreignDestinations].map(makeMenuLink)
      : [
          ...czechDestinations.map(makeMenuLink),
          makeMenuLink(['Zprávy z terénu', '#zpravy']),
          makeMenuLink(['Kurzy běžek', 'https://www.vestope.cz/akce']),
          makeMenuLink(['Ubytování', '#ubytovani'])
        ];
    const currentName = document.querySelector('.sumava-sticky-brand strong')?.textContent.trim() ||
      document.querySelector('.country-title h1')?.textContent.trim();
    links.find(link => link.textContent.trim().replace(' · připravujeme', '') === currentName)?.classList.add('active');
    nav.replaceChildren(...links);
    if (isHomePage) nav.classList.add('menu-full', 'home-area-menu');
    else nav.classList.remove('menu-full', 'home-area-menu');
    nav.classList.add('shared-mountain-menu');
  };

  const makeHomeLink = () => {
    const link = document.createElement('a');
    link.href = siteHref('/');
    link.className = 'menu-home-link';
    link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"/></svg><span>Hlavní stránka</span>';
    return link;
  };

  const makeHomeIconLink = () => {
    const link = document.createElement('a');
    link.href = '/';
    link.className = 'menu-home-icon';
    link.setAttribute('aria-label', 'Hlavní stránka');
    link.title = 'Hlavní stránka';
    link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"/></svg>';
    return link;
  };

  const ensureStickyAreaMenu = sticky => {
    const wrap = sticky.querySelector(':scope > .wrap');
    if (!wrap) return null;
    let menu = wrap.querySelector(':scope > .site-hamburger');
    if (!menu) {
      menu = document.createElement('details');
      menu.className = 'site-hamburger area-only-menu';
      const summary = document.createElement('summary');
      summary.setAttribute('aria-label', 'Otevřít nabídku oblastí');
      summary.innerHTML = '<span></span><span></span><span></span>';
      const nav = document.createElement('nav');
      menu.append(summary, nav);
      wrap.append(menu);
    } else {
      menu.classList.add('area-only-menu');
    }
    menu.querySelector(':scope > summary')?.setAttribute('aria-label', 'Otevřít nabídku oblastí');
    return menu.querySelector('nav');
  };

  const ensureTopMountainMenu = header => {
    if (!header) return null;
    const wrap = header.matches?.('.wrap') ? header : header.querySelector(':scope > .wrap') || header.querySelector('.header');
    if (!wrap) return null;
    let menu = wrap.querySelector(':scope > .top-mountain-menu');
    if (!menu) {
      menu = document.createElement('details');
      menu.className = 'site-hamburger top-mountain-menu';
      const summary = document.createElement('summary');
      summary.setAttribute('aria-label', 'Otevřít menu běžek v ČR');
      summary.innerHTML = '<span></span><span></span><span></span>';
      menu.append(summary, document.createElement('nav'));
      wrap.append(menu);
    }
    const nav = menu.querySelector(':scope > nav');
    if (!nav) return null;
    nav.replaceChildren(
      makeGroup('vestope.cz', [makeHomeLink()]),
      makeGroup('Běžky v ČR', czechMenuLinks())
    );
    nav.classList.add('menu-full', 'top-czech-menu');
    return menu;
  };

  const isLocalityDetail = document.body.classList.contains('locality-detail-page') || document.body.classList.contains('vejsplachy-detail-page');
  const normalizeLabel = value => (value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const currentPath = window.location.pathname.toLowerCase();
  const currentFileKey = normalizeLabel((currentPath.split('/').pop() || '').replace(/\.html?$/, '').replace(/-navrh$/, ''));
  const currentLocality = normalizeLabel(document.body.dataset.locality || '');
  const currentHeading = normalizeLabel(document.querySelector('.country-title h1, .sumava-hero h1')?.textContent || '');
  const currentRange = rangeNavigation.find(range => {
    const key = normalizeLabel(range.href.split('/').pop());
    const navActive = [...document.querySelectorAll('header nav a.active')].some(link => link.getAttribute('href') === range.href);
    const bodyMatch = !isLocalityDetail && [...document.body.classList].some(name => {
      const pageKey = normalizeLabel(name).replace(/-page$/, '');
      return regionalPages.has(name) && (pageKey === key || range.aliases.includes(pageKey));
    });
    const headingMatch = currentHeading === normalizeLabel(range.label);
    const pathMatch = currentPath === range.href || currentPath.endsWith(`${range.href}/`) ||
      range.aliases.some(alias => currentFileKey === alias) ||
      range.areas.some(([, href]) => currentFileKey === normalizeLabel(href.split('/').pop()));
    const localityMatch = range.aliases.some(alias => currentLocality === alias || currentLocality.endsWith(`-${alias}`)) ||
      range.areas.some(([, href]) => currentLocality === normalizeLabel(href.split('/').pop()) || currentLocality.endsWith(`-${normalizeLabel(href.split('/').pop())}`));
    return navActive || bodyMatch || headingMatch || pathMatch || localityMatch;
  });
  const isRangeLanding = [...document.body.classList].some(name => regionalPages.has(name)) ||
    document.body.classList.contains('mountain-page') ||
    (document.body.classList.contains('sumava-page') && !isLocalityDetail && !document.body.classList.contains('national-page'));
  const isRangePage = Boolean(currentRange && (isLocalityDetail || isRangeLanding));
  const makeCzechRangeDropdown = (allRanges = false) => {
    const menu = document.createElement('details');
    menu.className = 'mountain-menu range-cz-menu';
    const summary = document.createElement('summary');
    summary.textContent = allRanges ? 'Běžky v ČR' : 'Další pohoří v ČR';
    const panel = document.createElement('div');
    panel.className = 'mountain-menu-panel range-cz-panel';
    if (allRanges) {
      menu.classList.add('primary-cz-menu');
      panel.style.top = '100%';
      panel.append(...czechDestinations.map(makeMenuLink));
      menu.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') menu.open = true; });
      menu.addEventListener('pointerleave', event => {
        if (event.pointerType === 'mouse' && !menu.matches(':focus-within')) menu.open = false;
      });
      menu.addEventListener('focusout', event => {
        if (!menu.contains(event.relatedTarget) && !menu.matches(':hover')) menu.open = false;
      });
      menu.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !menu.open) return;
        event.preventDefault();
        menu.open = false;
        summary.focus();
      });
    } else {
      const nearbyKeys = new Set((currentRange.nearby || []).map(normalizeLabel));
      rangeNavigation
        .filter(range => range.href !== currentRange.href && !nearbyKeys.has(normalizeLabel(range.href.split('/').pop())))
        .forEach(range => panel.append(makeMenuLink([range.label, range.href])));
    }
    menu.append(summary, panel);
    menu.addEventListener('click', event => { if (event.target.closest('a')) menu.removeAttribute('open'); });
    return menu;
  };
  const makeRangeNavLink = (label, href, className = '') => {
    const link = makeMenuLink([label, href]);
    if (className) link.className = className;
    return link;
  };
  const hamburgerItems = [
    ['Blog', '/blog/index.html'],
    ['Přispět na stopu', '/prispevky-na-bezkarske-trasy'], ['Závody', '/zavody'],
    ['Napsat report', '/zpravy/pridat']
  ];
  const renderRangeNavigation = () => {
    const header = document.querySelector('header');
    const primary = document.querySelector('header.top > .wrap.header > nav.nav, header .top .wrap.header > nav.nav, header.national-header > .wrap > nav[aria-label]:not(:where(.national-mobile, .mobile-nav, .range-mobile-nav)), header .national-header > .wrap > nav[aria-label]:not(:where(.national-mobile, .mobile-nav, .range-mobile-nav))');
    const headerWrap = document.querySelector('header.top > .wrap.header, header .top .wrap.header, header.national-header > .wrap, header .national-header > .wrap');
    // Use the same adaptive header controller as the rest of the site. Range
    // pages used to render their own hamburger beside the shared one, which
    // caused duplicate controls and incomplete menus.
    if (header && headerWrap) {
      header.classList.add('national-header');
      headerWrap.querySelector('.logo')?.classList.add('national-logo');
      header.querySelectorAll('.top-mountain-menu, .range-overflow-menu, .range-mobile-nav, nav.mobile-nav, nav.national-mobile, .menu-toggle, .national-toggle').forEach(node => node.remove());
      if (!headerWrap.querySelector(':scope > .add-report')) {
        const report = document.createElement('a');
        report.className = 'btn small add-report';
        report.href = siteHref('/zpravy/pridat');
        report.textContent = '＋ Napsat report';
        headerWrap.append(report);
      }
    }
    if (primary) {
      primary.classList.remove('range-primary-nav');
      primary.setAttribute('aria-label', 'Hlavní navigace');
      const nearbyLinks = currentRange.nearby.map(key => {
        const range = rangeNavigation.find(item => item.href === `/${key}`);
        return range ? makeRangeNavLink(range.label, range.href, 'range-nearby-link') : null;
      }).filter(Boolean);
      primary.replaceChildren(
        ...nearbyLinks,
        makeRangeNavLink('Webkamery', '/webkamery'),
        makeRangeNavLink('Kurzy běžek', '/akce'),
        makeRangeNavLink('Tipy na výlet', '/blog/index.html'),
        makeCzechRangeDropdown()
      );
    }
    // Locality templates already render their own “Kam na …” strip (.regions).
    // Keep that single, established strip instead of inserting a duplicate above it.
    const hasTemplateAreaNav = document.querySelector('.regions, .sumava-regions, .locality-area-nav');
    const areaNavTitles = {
      '/sumava': 'Kam na Šumavě', '/krkonose': 'Kam v Krkonoších', '/jeseniky': 'Kam v Jeseníkách',
      '/jizerske-hory': 'Kam v Jizerských horách', '/krusne-hory': 'Kam v Krušných horách',
      '/orlicke-hory': 'Kam v Orlických horách', '/beskydy': 'Kam v Beskydech',
      '/vysocina': 'Kam na Vysočině', '/luzicke-hory': 'Kam v Lužických horách',
      '/cesky-les': 'Kam v Českém lese', '/slavkovsky-les': 'Kam ve Slavkovském lese',
      '/drahanska-vrchovina': 'Kam na Drahanské vrchovině'
    };
    const overviewLabel = { en:'Overview', de:'Übersicht', pl:'Przegląd', sk:'Prehľad', uk:'Огляд' };
    const locale = document.documentElement.lang.split('-')[0] || 'cs';
    const rangeTitle = locale === 'cs' ? areaNavTitles[currentRange.href] || currentRange.label
      : overviewLabel[locale] ? currentRange.label + ' · ' + overviewLabel[locale] : currentRange.label;
    const rangeBackLink = () => makeRangeNavLink(rangeTitle, currentRange.href, 'range-back-link');
    if (isLocalityDetail && hasTemplateAreaNav) {
      const heading = hasTemplateAreaNav.querySelector(':scope > strong');
      if (heading) heading.replaceChildren(rangeBackLink());
      else if (!hasTemplateAreaNav.querySelector(`a[href="${siteHref(currentRange.href)}"]`)) {
        hasTemplateAreaNav.prepend(rangeBackLink());
      }
    }
    if (isLocalityDetail && currentRange.areas.length && !hasTemplateAreaNav && !document.querySelector('.mountain-area-nav')) {
      const nav = document.createElement('nav');
      nav.className = 'mountain-area-nav';
      nav.setAttribute('aria-label', `Oblasti pohoří ${currentRange.label}`);
      const title = document.createElement('strong');
      title.append(rangeBackLink());
      const list = document.createElement('div');
      currentRange.areas.forEach(([label, href]) => {
        const link = makeRangeNavLink(label, href);
        const areaKey = normalizeLabel(href.split('/').pop());
        const fileTail = currentFileKey.split('-').pop();
        const exactAreaFile = currentRange.areas.some(([, areaHref]) => normalizeLabel(areaHref.split('/').pop()) === currentFileKey);
        const aliasTarget = localityAreaAliases[currentRange.href]?.[currentLocality];
        const localityMatch = currentLocality && (currentLocality === areaKey || currentLocality.endsWith(`-${areaKey}`) || aliasTarget === areaKey);
        const fileMatch = currentFileKey === areaKey || currentFileKey.endsWith(`-${areaKey}`) || (!exactAreaFile && areaKey.startsWith(`${fileTail}-`));
        const pathMatch = currentPath.split('/').includes(areaKey);
        if (localityMatch || fileMatch || pathMatch) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        }
        list.append(link);
      });
      nav.append(title, list);
      document.querySelector('header')?.insertAdjacentElement('afterend', nav);
    }
  };

  // Content and destination pages share the expanded navigation. Mountain pages list only their own areas.
  const pageFile = window.location.pathname.split('/').pop();
  const isLocalMountainPage = [...document.body.classList].some(name => regionalPages.has(name)) ||
    (document.body.classList.contains('mountain-page') && !foreignPages.has(pageFile)) ||
    (document.body.classList.contains('sumava-page') && !document.body.classList.contains('national-page'));
  if (isRangePage) {
    renderRangeNavigation();
  } else if (isLocalMountainPage) {
    const title = document.querySelector('.sumava-sticky-brand strong')?.textContent?.trim() || 'Oblasti';
    const areas = [...document.querySelectorAll('.region-card[id]')].map(card => {
      const name = card.querySelector('.region-heading h3')?.textContent?.trim();
      return name ? [name, `#${card.id}`] : null;
    }).filter(Boolean);
    // Keep the shared top-level navigation on mountain pages. It is the desktop menu;
    // the page's own mobile navigation remains available on narrow screens.
    document.querySelectorAll('header > .wrap > .top-mountain-menu').forEach(menu => menu.remove());
    document.querySelectorAll('.site-hamburger').forEach(menu => {
      if (!menu.closest('.sumava-sticky')) menu.remove();
    });
    document.querySelectorAll('.sumava-sticky').forEach(sticky => {
      const nav = ensureStickyAreaMenu(sticky);
      if (!nav) return;
      nav.replaceChildren(makeGroup(`Oblasti · ${title}`, areas.map(makeMenuLink)));
      nav.classList.add('menu-full');
      nav.classList.add('local-mountain-menu');
    });
  } else {
    const reportDestination = document.getElementById('zpravy-z-terenu') ? '#zpravy-z-terenu' : '/zpravy/pridat';
    document.querySelectorAll('.site-hamburger nav').forEach(nav => {
      const mainGroup = makeGroup('Objevuj VeStope.cz', [makeHomeLink(), ...mainPages.map(makeMenuLink),
        makeMenuLink(['Ubytování', '/ubytovani', 'stay']),
        makeMenuLink(['Webkamery', 'https://www.vestope.cz/webkamery', 'camera']),
        makeMenuLink(['Napsat report', reportDestination, 'report'])]);
      const czechGroup = makeGroup('Běžky v ČR', czechMenuLinks());
      const abroadGroup = makeGroup('Běžky v zahraničí', foreignDestinations.map(makeMenuLink));
      nav.replaceChildren(mainGroup, czechGroup, abroadGroup);
      nav.classList.add('menu-full');
      nav.dataset.grouped = 'true';
    });
    document.querySelectorAll('header .national-mobile, header .mobile-nav').forEach(fillSharedMountainMenu);
  }

  document.querySelectorAll('header.national-header > .wrap > nav[aria-label]:not(:where(.national-mobile, .mobile-nav, .range-mobile-nav))').forEach(nav => {
    if ([...nav.querySelectorAll(':scope > a[href]')].some(link => /\/zpravy(?:[/.#-]|$)/.test(new URL(link.href).pathname))) return;
    const lang = (document.documentElement.lang || 'cs').split('-')[0];
    const labels = { cs:'Zprávy z terénu', en:'Trail reports', de:'Loipenberichte', pl:'Raporty', sk:'Správy z terénu', uk:'Звіти з трас' };
    const prefix = labels[lang] && lang !== 'cs' ? '/' + lang : '';
    nav.append(makeMenuLink([labels[lang] || labels.cs, prefix + '/zpravy']));
  });

  document.querySelectorAll('.site-hamburger').forEach(menu => {
    menu.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => menu.removeAttribute('open')));
  });

  document.querySelectorAll('.region-card[data-card-href]').forEach(card => {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'link');
    const open = () => {
      const detailLink = card.querySelector('.region-heading[href], .region-detail[href], a[href*="/sumava/"], a[href*="/beskydy/"], a[href*="/jeseniky/"]');
      const target = detailLink?.getAttribute('href') || card.dataset.cardHref;
      window.location.href = window.localPreviewHref ? window.localPreviewHref(target) : target;
    };
    card.addEventListener('click', event => {
      if (!event.target.closest('a,button,input,select,textarea')) open();
    });
    card.addEventListener('keydown', event => {
      if (event.target === card && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        open();
      }
    });
  });

  const groupLinks = (panel, mobile = false) => {
    if (!panel || panel.dataset.grouped) return;
    const links = [...panel.querySelectorAll(':scope > a')];
    const czech = links.filter(link => !foreignPages.has(link.getAttribute('href')));
    const foreign = links.filter(link => foreignPages.has(link.getAttribute('href')));
    panel.replaceChildren(...(mobile
      ? [makeGroup('Běžky v ČR', czech), makeGroup('Běžky v zahraničí', foreign)]
      : [makeGroup('Běžky v ČR', czech)]));
    panel.dataset.grouped = 'true';
    if (mobile) panel.classList.add('grouped-mobile-menu');
  };

  document.querySelectorAll('.mountain-menu').forEach(menu => {
    const panel = menu.querySelector(':scope > div');
    // The Czech-range dropdown is a dedicated popover. Do not wrap its links
    // in another generic group; that caused them to flow into the header row.
    if (panel && !menu.classList.contains('range-cz-menu')) {
      panel.classList.add('mountain-menu-panel');
      groupLinks(panel);
    }
    const navigation = menu.closest('nav');
    const hasForeignLink = navigation && [...navigation.querySelectorAll(':scope > a[href]')]
      .some(link => /\/zahranici(?:\/(?:index\.html)?)?$/.test(new URL(link.href).pathname));
    if (navigation && !menu.classList.contains('range-cz-menu') && !hasForeignLink) {
      const foreignLink = makeMenuLink(['Běžky v zahraničí', '/zahranici']);
      foreignLink.className = 'foreign-top-link';
      menu.insertAdjacentElement('afterend', foreignLink);
    }

    menu.addEventListener('click', event => {
      if (event.target.closest('a')) menu.removeAttribute('open');
    });
  });

  document.querySelectorAll('.national-mobile').forEach(nav => groupLinks(nav, true));
  // The race page uses the shared header toggle but does not load the map-page script that normally opens it.
  if (document.body.classList.contains('races-page')) {
    const toggle = document.querySelector('.national-toggle');
    const nav = document.querySelector('.national-mobile');
    if (toggle && nav) toggle.addEventListener('click', () => {
      nav.hidden = !nav.hidden;
      toggle.setAttribute('aria-expanded', String(!nav.hidden));
    });
  }
  document.querySelectorAll('header .national-mobile a, header .mobile-nav a').forEach(link => link.addEventListener('click', () => {
    const nav = link.closest('.national-mobile, .mobile-nav');
    const toggle = document.querySelector('.national-toggle');
    if (nav) nav.hidden = true;
    const legacyToggle = document.querySelector('.menu-toggle');
    legacyToggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-expanded', 'false');
  }));

  document.addEventListener('click', event => {
    document.querySelectorAll('.site-hamburger[open]').forEach(menu => {
      if (!menu.contains(event.target)) menu.removeAttribute('open');
    });
    document.querySelectorAll('.mountain-menu[open]').forEach(menu => {
      if (!menu.contains(event.target)) menu.removeAttribute('open');
    });
    document.querySelectorAll('.national-mobile:not([hidden])').forEach(nav => {
      const toggle = document.querySelector('.national-toggle');
      if (!nav.contains(event.target) && !toggle?.contains(event.target)) {
        nav.hidden = true;
        toggle?.setAttribute('aria-expanded', 'false');
      }
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      document.querySelectorAll('.site-hamburger[open]').forEach(menu => menu.removeAttribute('open'));
      document.querySelectorAll('.mountain-menu[open]').forEach(menu => menu.removeAttribute('open'));
      document.querySelectorAll('.national-mobile:not([hidden])').forEach(nav => nav.hidden = true);
      document.querySelectorAll('.national-toggle').forEach(toggle => toggle.setAttribute('aria-expanded', 'false'));
    }
  });

  const mobileMenuViewport = matchMedia('(max-width: 760px)');
  const syncMobileMenuLayer = menu => {
    if (typeof menu.showPopover !== 'function') return;
    const opensFullscreen = mobileMenuViewport.matches && menu.open &&
      menu.querySelector(':scope > nav.mobile-icon-menu');
    if (opensFullscreen) {
      if (menu.matches(':popover-open')) return;
      menu.setAttribute('popover', 'manual');
      menu.showPopover();
    } else if (menu.hasAttribute('popover')) {
      if (menu.matches(':popover-open')) menu.hidePopover();
      menu.removeAttribute('popover');
    }
  };
  document.addEventListener('toggle', event => {
    const menu = event.target;
    if (menu.matches?.('details.site-hamburger')) syncMobileMenuLayer(menu);
  }, true);
  mobileMenuViewport.addEventListener('change', () => {
    document.querySelectorAll('details.site-hamburger[open]').forEach(menu => {
      menu.open = false;
      syncMobileMenuLayer(menu);
    });
  });

  // On wide layouts, collapse the primary links before they collide with the
  // report/search/account controls. Keep the language picker as the last item.
  const mobileMenuItems = (picker, originalReport) => {
    const report = originalReport?.cloneNode(true) || makeMenuLink(['+ Napsat report', '/zpravy/pridat']);
    report.classList.add('btn', 'add-report');
    return [...(picker ? [picker] : []), report,
      makeGroup('Objevuj VeStope.cz', [makeHomeLink(), ...mainPages.map(makeMenuLink),
        makeMenuLink(['Ubytování', '/ubytovani', 'stay']), makeMenuLink(['Webkamery', '/webkamery', 'camera'])]),
      makeGroup('Běžky v ČR', czechMenuLinks()),
      makeGroup('Běžky v zahraničí', foreignDestinations.map(makeMenuLink))];
  };

  document.addEventListener('toggle', event => {
    const menu = event.target;
    if (!menu.matches?.('details.site-hamburger:not(.primary-overflow-menu)')) return;
    const panel = menu.querySelector(':scope > nav');
    if (!panel) return;
    if (!menu.open) {
      const picker = panel.querySelector(':scope > .portal-language');
      if (picker && panel.languageHome?.isConnected) panel.languageHome.prepend(picker);
      return;
    }
    if (window.innerWidth > 760) return;
    const picker = document.querySelector('header .portal-language');
    if (picker && picker.parentElement !== panel) panel.languageHome = picker.parentElement;
    panel.classList.add('mobile-icon-menu');
    panel.replaceChildren(...mobileMenuItems(picker, document.querySelector('header .add-report')));
    panel.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.open = false; }));
    panel.scrollTop = 0;
    syncMobileMenuLayer(menu);
  }, true);

  const setupPrimaryNavOverflow = () => {
    const header = document.querySelector('header.national-header');
    const wrap = header?.querySelector(':scope > .wrap');
    // The top navigation is localized, so its accessible name differs by locale.
    // It is always the direct navigation child of the national header wrap.
    const primary = wrap?.querySelector(':scope > nav[aria-label]');
    if (!header || !wrap || !primary) return;

    // Keep the main navigation in the same intentional order at every width.
    // Hrefs are stable across translations, unlike the visible labels.
    const navPriority = item => {
      const href = item.getAttribute('href') || '';
      if (item.classList.contains('primary-cz-menu')) return -1;
      if (/\/(akce|kurz)/.test(href)) return 0;
      if (/\/(zahranici|alpy|tatry|polsko|severske-zeme)/.test(href) && !item.matches('details')) return 1;
      if (/\/blog/.test(href)) return 2;
      if (/\/zpravy/.test(href)) return 3;
      if (/cepice/.test(href)) return 4;
      if (/novinky|aktuality/.test(href)) return 5;
      return 6;
    };
    primary.querySelectorAll(':scope > a').forEach(link => {
      if (/^Čepice Bjež$/i.test(link.textContent.trim())) link.textContent = 'Čepice';
      if (/^Kurzy běžek$/i.test(link.textContent.trim())) link.textContent = 'Kurzy';
      if (/^Tipy\s*\/\s*blog$/i.test(link.textContent.trim())) link.textContent = 'Tipy';
    });
    if (![...primary.children].some(item => navPriority(item) === 1)) {
      primary.append(makeMenuLink(['Běžky v zahraničí', '/zahranici']));
    }
    const existingDomestic = [...primary.querySelectorAll(':scope > details')]
      .find(item => item.querySelector('a[href$="/sumava"]') && item.querySelector('a[href$="/krkonose"]'));
    const domestic = makeCzechRangeDropdown(true);
    if (existingDomestic) existingDomestic.replaceWith(domestic);
    else primary.prepend(domestic);
    const orderedItems = [...primary.children].sort((a, b) => navPriority(a) - navPriority(b));
    if (orderedItems.some((item, index) => item !== primary.children[index])) {
      orderedItems.forEach(item => primary.append(item));
    }

    let menu = wrap.querySelector(':scope > .primary-overflow-menu');
    if (!menu) {
      menu = document.createElement('details');
      menu.className = 'site-hamburger primary-overflow-menu';
      menu.innerHTML = '<summary aria-label="Otevřít hlavní menu"><span></span><span></span><span></span></summary><nav aria-label="Odkazy hlavního menu"></nav>';
      const search = wrap.querySelector(':scope > .site-search-trigger');
      wrap.insertBefore(menu, search || null);
    }

    const panel = menu.querySelector(':scope > nav');
    let panelSignature = '';
    let legacyPanelSignature = '';
    const syncPanel = (target, items, signatureRef, force = false) => {
      if (!target) return signatureRef;
      const signature = items.map(item => item.outerHTML).join('\n');
      if (signature === signatureRef && !force) return signatureRef;
      target.replaceChildren(...items);
      target.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
        menu.removeAttribute('open');
      }));
      return signature;
    };
    const cloneNavItemForPanel = item => {
      if (!item.matches('details.mountain-menu')) {
        const clone = item.cloneNode(true);
        clone.classList.remove('primary-nav-overflowed');
        return clone;
      }
      const group = document.createElement('div');
      group.className = 'primary-overflow-group';
      const heading = document.createElement('strong');
      heading.textContent = (item.querySelector(':scope > summary')?.textContent || '').replace(/[⌄⌃]/g, '').trim();
      group.append(heading);
      item.querySelectorAll(':scope > div a').forEach(link => group.append(link.cloneNode(true)));
      return group;
    };
    const buildPanelItems = (moveLanguage) => {
      const items = [];
      const portalLanguage = header.querySelector('.portal-language');
      const report = wrap.querySelector(':scope > .add-report');
      if (moveLanguage) return { items: mobileMenuItems(portalLanguage, report), portalLanguage };
      if (report) items.push(report.cloneNode(true));
      const mountains = document.createElement('div');
      const other = document.createElement('div');
      mountains.className = other.className = 'primary-overflow-group';
      const heading = document.createElement('strong');
      heading.textContent = 'Běžky v ČR';
      mountains.append(heading);
      const mountainPaths = new Set(rangeNavigation.map(range => range.href));
      const seen = new Set();
      const links = [...primary.children].flatMap(item => item.matches('details') ? [...item.querySelectorAll('a[href]')] : [item]);
      links.push(...czechDestinations.map(makeMenuLink));
      for (const link of links) {
        if (!link.matches('a[href]')) continue;
        const path = new URL(link.href, location.href).pathname.replace(/^\/(en|de|pl|sk|uk)(?=\/)/, '').replace(/\/$/, '');
        const key = path + new URL(link.href, location.href).hash;
        if (seen.has(key)) continue;
        seen.add(key);
        (mountainPaths.has(path) ? mountains : other).append(cloneNavItemForPanel(link));
      }
      items.push(mountains, other);
      return { items, portalLanguage };
    };
    const rebuildPanel = () => {
      const isMobile = window.innerWidth <= 760;
      panel.classList.toggle('mobile-icon-menu', isMobile);
      const { items, portalLanguage } = buildPanelItems(isMobile);
      const needsLanguageMove = !!(isMobile && portalLanguage && portalLanguage.parentElement !== panel);
      panelSignature = syncPanel(panel, items, panelSignature, needsLanguageMove);

      // Keep legacy shells in the same order: language, report, then every page link.
      const legacyMobile = header.querySelector(':scope > .national-mobile');
      if (legacyMobile) {
        const legacyItems = buildPanelItems(false).items;
        legacyPanelSignature = syncPanel(legacyMobile, legacyItems, legacyPanelSignature);
      }
    };
    rebuildPanel();

    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // The language picker is initialized by a separate script and may
        // arrive after this header controller. Look it up on every update.
        const portalLanguage = header.querySelector('.portal-language');
        if (window.innerWidth <= 760) {
          header.classList.remove('nav-overflow-active');
          rebuildPanel();
          return;
        }
        if (portalLanguage && portalLanguage.parentElement !== wrap) wrap.append(portalLanguage);

        // Measure the uncollapsed navigation off-canvas. Measuring its bounds
        // while hidden caused the overflow state to flip back and forth.
        const report = wrap.querySelector(':scope > .add-report');
        const logo = wrap.querySelector(':scope > .national-logo');
        const search = wrap.querySelector(':scope > .site-search-trigger');
        const account = wrap.querySelector(':scope > .course-account-nav');
        const legacyMenu = wrap.querySelector(':scope > .site-hamburger:not(.primary-overflow-menu), :scope > .national-toggle');
        // Count every real direct child around the navigation, not only a
        // hard-coded list of known buttons. Some page headers also add account
        // or other utility controls, which must never cover the final link.
        const ignoredControls = new Set([primary, menu]);
        const visibleControls = [...wrap.children].filter(el => {
          if (ignoredControls.has(el) || el.matches('.national-toggle, .menu-toggle, .site-hamburger:not(.primary-overflow-menu), .national-mobile, .nav-measure-probe')) return false;
          const style = getComputedStyle(el);
          return style.display !== 'none' && style.visibility !== 'hidden' && el.getBoundingClientRect().width > 0;
        });
        const gap = parseFloat(getComputedStyle(wrap).columnGap) || 0;
        const styles = getComputedStyle(wrap);
        const available = wrap.clientWidth - (parseFloat(styles.paddingLeft) || 0) - (parseFloat(styles.paddingRight) || 0);
        const controlWidths = visibleControls.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0);
        const navGap = parseFloat(getComputedStyle(primary).columnGap) || parseFloat(getComputedStyle(primary).gap) || 0;
        const navChildren = [...primary.children];
        // Measure an off-canvas clone in the same header context. This keeps
        // the real links visible throughout recalculation and gives hidden
        // links their natural width, preventing resize flicker and bad fits.
        const probe = primary.cloneNode(true);
        probe.classList.add('nav-measure-probe');
        probe.removeAttribute('id');
        probe.classList.remove('primary-nav-overflowed');
        probe.querySelectorAll('.primary-nav-overflowed').forEach(item => item.classList.remove('primary-nav-overflowed'));
        probe.style.cssText = `position:fixed!important;left:-100000px!important;top:0!important;z-index:-1!important;display:flex!important;flex:0 0 auto!important;flex-wrap:nowrap!important;justify-content:flex-start!important;gap:${navGap}px!important;width:max-content!important;max-width:none!important;min-width:max-content!important;visibility:hidden!important;pointer-events:none!important`;
        wrap.append(probe);
        const childWidths = [...probe.children].map(item => item.getBoundingClientRect().width);
        probe.remove();

        // Keep a complete row when possible. Once one link no longer fits,
        // all following links move into the menu in priority order.
        const naturalNavWidth = childWidths.reduce((sum, width, index) => sum + width + (index ? navGap : 0), 0);
        const requiredWidth = naturalNavWidth + controlWidths + gap * visibleControls.length;
        // Keep a little hysteresis around the breakpoint. When the menu is
        // needed, reserve its button and its flex gap before deciding how many
        // links stay visible; this prevents the last link from sliding under
        // the report/search/language controls.
        const menuWidth = 42;
        // Include the hamburger in the fit decision so it appears before
        // the final visible link gets crowded by the utility controls.
        const overflowThreshold = available - menuWidth - gap - (header.classList.contains('nav-overflow-active') ? 24 : 12);
        const overflow = requiredWidth > overflowThreshold || navChildren.some(item => navPriority(item) === 6);
        const navBudget = Math.max(0, available - controlWidths - gap * (visibleControls.length + 1) - menuWidth - 12);
        let used = 0;
        let overflowStarted = false;
        navChildren.forEach((item, index) => {
          const width = childWidths[index] + (index ? navGap : 0);
          if (overflow && !overflowStarted && (navPriority(item) === 6 || used + width > navBudget)) overflowStarted = true;
          item.classList.toggle('primary-nav-overflowed', overflow && overflowStarted);
          if (!overflowStarted) used += width;
        });
        // The hamburger is a complete navigation alternative, not a second
        // place for only the links that happen to overflow the desktop row.
        if (legacyMenu) {
          const legacyPanel = legacyMenu.querySelector(':scope > nav');
          if (legacyPanel) {
            const legacyItems = buildPanelItems(false).items;
            legacyPanelSignature = syncPanel(legacyPanel, legacyItems, legacyPanelSignature);
            legacyPanel.querySelectorAll('a').forEach(link => link.addEventListener('click', () => legacyMenu.removeAttribute('open')));
          }
          legacyMenu.style.display = 'none';
        }
        rebuildPanel();
        header.classList.toggle('nav-overflow-active', overflow);
        if (!overflow) menu.removeAttribute('open');
      });
    };

    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    window.addEventListener('resize', update, {passive:true});
    new MutationObserver(records => {
      const realChange = records.some(record => [...record.addedNodes, ...record.removedNodes]
        .some(node => !(node.nodeType === Node.ELEMENT_NODE && node.classList.contains('nav-measure-probe'))));
      if (realChange) update();
    }).observe(wrap, {childList:true});
    new MutationObserver(update).observe(primary, {childList:true,subtree:true,characterData:true});
    window.addEventListener('load', update, {once:true});
    if (document.fonts?.ready) document.fonts.ready.then(update);
    update();
  };
  setupPrimaryNavOverflow();
})();

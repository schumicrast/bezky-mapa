(() => {
  const key = 'vestope-analytics-consent-v1';
  const marketingKey = 'vestope-marketing-consent-v2';
  const metaPixelId = '4787458224859867';
  const measurementId = 'G-YSE5N4EED9';
  const production = ['www.vestope.cz', 'vestope.cz'].includes(location.hostname);
  const language = (document.documentElement.lang || 'cs').split('-')[0];
  const copyByLanguage = {
    cs: ['Nastavení cookies', 'Sbíráme sušenky, které zanecháváte VeStopě, aby nám to vše dobře jelo. Souhlasem povolíte analytické cookies Google Analytics, které nám pomáhají zjistit, co na webu funguje a odkud přicházíte.', 'Zásady ochrany osobních údajů', 'Odmítnout analytiku', 'Souhlasím s cookies'],
    en: ['Cookie settings', 'Google Analytics helps us understand how the site is used and where visitors come from.', 'Privacy policy', 'No analytics', 'Allow analytics'],
    de: ['Cookie-Einstellungen', 'Google Analytics hilft uns zu verstehen, wie die Website genutzt wird und woher Besucher kommen.', 'Datenschutz', 'Ohne Analyse', 'Analyse erlauben'],
    pl: ['Ustawienia plików cookie', 'Google Analytics pomaga nam zrozumieć, jak korzystasz z portalu i skąd trafiają do nas odwiedzający.', 'Polityka prywatności', 'Bez analityki', 'Zezwól na analitykę'],
    sk: ['Nastavenia súborov cookie', 'Google Analytics nám pomáha zistiť, ako sa web používa a odkiaľ návštevníci prichádzajú.', 'Ochrana osobných údajov', 'Bez analytiky', 'Povoliť analytiku'],
    uk: ['Налаштування файлів cookie', 'Google Analytics допомагає зрозуміти, як користуються сайтом і звідки приходять відвідувачі.', 'Політика конфіденційності', 'Без аналітики', 'Дозволити аналітику']
  };
  const [title, description, privacy] = copyByLanguage[language] || copyByLanguage.cs;
  const detailsByLanguage = {
    cs: {
      settings: 'Podrobné nastavení', analytics: 'Analytika (Google Analytics)',
      required: 'Nezbytné', enabled: 'Vždy zapnuto',
      essentialUse: 'Zajišťují základní fungování webu a uložení vaší volby.',
      persistence: 'Volbu si v tomto prohlížeči pamatujeme jeden rok. Kdykoli ji můžete změnit v nastavení cookies v patičce.',
      save: 'Uložit nastavení', cancel: 'Zavřít',
      metrics: [
        ['Přibližná poloha', 'Země, kraj a odhad města podle IP adresy.'],
        ['Zdroj návštěvy', 'Například vyhledávač, sociální síť nebo odkaz na jiném webu.'],
        ['Prohlížeč a zařízení', 'Typ prohlížeče a zařízení, například telefon nebo počítač.'],
        ['Návštěvy a aktivita', 'Zobrazené stránky, vybrané interakce a doba aktivního prohlížení.'],
      ],
    },
    en: {
      settings: 'Detailed settings', analytics: 'Analytics (Google Analytics)',
      required: 'Necessary', enabled: 'Always on',
      essentialUse: 'These keep the website working and remember your choice.',
      persistence: 'We remember your choice in this browser for one year. You can change it any time in Cookie settings in the footer.',
      save: 'Save settings', cancel: 'Close',
      metrics: [
        ['Approximate location', 'Country, region and approximate city inferred from your IP address.'],
        ['Traffic source', 'For example, a search engine, social network or a link on another site.'],
        ['Browser and device', 'The browser and type of device, such as a phone or computer.'],
        ['Visits and activity', 'Pages viewed, selected interactions and time actively browsing.'],
      ],
    },
    de: {
      settings: 'Weitere Einstellungen', analytics: 'Analyse (Google Analytics)',
      required: 'Notwendig', enabled: 'Immer aktiv',
      essentialUse: 'Sie sorgen für den Betrieb der Website und speichern Ihre Auswahl.',
      persistence: 'Wir speichern Ihre Auswahl ein Jahr lang in diesem Browser. Sie können sie jederzeit über die Cookie-Einstellungen in der Fußzeile ändern.',
      save: 'Einstellungen speichern', cancel: 'Schließen',
      metrics: [
        ['Ungefährer Standort', 'Land, Region und ungefähre Stadt anhand Ihrer IP-Adresse.'],
        ['Besuchsquelle', 'Zum Beispiel eine Suchmaschine, ein soziales Netzwerk oder ein Link auf einer anderen Website.'],
        ['Browser und Gerät', 'Der Browser und der Gerätetyp, etwa Smartphone oder Computer.'],
        ['Besuche und Aktivitäten', 'Aufgerufene Seiten, ausgewählte Interaktionen und die Dauer der aktiven Nutzung.'],
      ],
    },
    pl: {
      settings: 'Ustawienia szczegółowe', analytics: 'Analityka (Google Analytics)',
      required: 'Niezbędne', enabled: 'Zawsze aktywne',
      essentialUse: 'Zapewniają podstawowe działanie witryny i zapisują Twój wybór.',
      persistence: 'Zapamiętujemy Twój wybór w tej przeglądarce przez rok. Możesz go w każdej chwili zmienić w ustawieniach plików cookie w stopce.',
      save: 'Zapisz ustawienia', cancel: 'Zamknij',
      metrics: [
        ['Przybliżona lokalizacja', 'Kraj, region i przybliżone miasto na podstawie adresu IP.'],
        ['Źródło wizyty', 'Na przykład wyszukiwarka, serwis społecznościowy lub link w innej witrynie.'],
        ['Przeglądarka i urządzenie', 'Przeglądarka i rodzaj urządzenia, na przykład telefon lub komputer.'],
        ['Wizyty i aktywność', 'Wyświetlane strony, wybrane interakcje i czas aktywnego przeglądania.'],
      ],
    },
    sk: {
      settings: 'Podrobné nastavenia', analytics: 'Analytika (Google Analytics)',
      required: 'Nevyhnutné', enabled: 'Vždy zapnuté',
      essentialUse: 'Zabezpečujú základné fungovanie webu a uloženie vašej voľby.',
      persistence: 'Vašu voľbu si v tomto prehliadači pamätáme jeden rok. Kedykoľvek ju môžete zmeniť v nastaveniach súborov cookie v pätičke.',
      save: 'Uložiť nastavenia', cancel: 'Zavrieť',
      metrics: [
        ['Približná poloha', 'Krajina, región a približné mesto podľa IP adresy.'],
        ['Zdroj návštevy', 'Napríklad vyhľadávač, sociálna sieť alebo odkaz na inom webe.'],
        ['Prehliadač a zariadenie', 'Prehliadač a typ zariadenia, napríklad telefón alebo počítač.'],
        ['Návštevy a aktivita', 'Zobrazené stránky, vybrané interakcie a čas aktívneho prezerania.'],
      ],
    },
    uk: {
      settings: 'Докладні налаштування', analytics: 'Аналітика (Google Analytics)',
      required: 'Необхідні', enabled: 'Завжди ввімкнено',
      essentialUse: 'Забезпечують основні функції сайту та зберігають ваш вибір.',
      persistence: 'Ми зберігаємо ваш вибір у цьому браузері протягом року. Його можна змінити в налаштуваннях файлів cookie внизу сайту.',
      save: 'Зберегти налаштування', cancel: 'Закрити',
      metrics: [
        ['Приблизне місцезнаходження', 'Країна, регіон і приблизне місто за IP-адресою.'],
        ['Джерело відвідування', 'Наприклад, пошукова система, соціальна мережа або посилання на іншому сайті.'],
        ['Браузер і пристрій', 'Браузер і тип пристрою, наприклад телефон або комп’ютер.'],
        ['Відвідування й активність', 'Переглянуті сторінки, окремі взаємодії та час активного перегляду.'],
      ],
    },
  };
  const details = detailsByLanguage[language] || detailsByLanguage.cs;

  const marketingCopy = ({
    cs: ['Marketing (Meta Pixel)', 'Po souhlasu sdílíme s Meta informace o návštěvách veřejných stránek VeStopě pro měření a cílení reklam na Facebooku a Instagramu.', 'Jen nezbytné', 'Povolit analytiku'],
    en: ['Marketing (Meta Pixel)', 'With your consent, we share visits to public VeStopě pages with Meta to measure and target ads on Facebook and Instagram.', 'Essential only', 'Allow analytics'],
    de: ['Marketing (Meta Pixel)', 'Mit deiner Einwilligung teilen wir Besuche öffentlicher VeStopě-Seiten mit Meta, um Werbung auf Facebook und Instagram zu messen und auszurichten.', 'Nur notwendige', 'Analyse erlauben'],
    pl: ['Marketing (Meta Pixel)', 'Za zgodą udostępniamy Meta informacje o odwiedzinach publicznych stron VeStopě, aby mierzyć i dopasowywać reklamy na Facebooku i Instagramie.', 'Tylko niezbędne', 'Zezwól na analitykę'],
    sk: ['Marketing (Meta Pixel)', 'So súhlasom zdieľame s Meta návštevy verejných stránok VeStopě na meranie a cielenie reklám na Facebooku a Instagrame.', 'Len nevyhnutné', 'Povoliť analytiku'],
    uk: ['Маркетинг (Meta Pixel)', 'За згодою ми передаємо Meta інформацію про перегляд публічних сторінок VeStopě для вимірювання та налаштування реклами у Facebook та Instagram.', 'Лише необхідні', 'Дозволити аналітику'],
  })[language] || ['Marketing (Meta Pixel)', 'Po souhlasu sdílíme s Meta návštěvy veřejných stránek VeStopě pro měření a cílení reklamy.', 'Jen nezbytné', 'Povolit analytiku'];

  let marketing = false;
  let metaInitialized = false;
  try {
    const saved = JSON.parse(localStorage.getItem(marketingKey));
    const age = Date.now() - saved?.savedAt;
    marketing = saved?.granted === true && age >= 0 && age < 365 * 86400000;
  } catch {}

  function updateMetaPixel() {
    if (!marketing) {
      if (metaInitialized) window.fbq('consent', 'revoke');
      return;
    }
    // Keep the pixel off account, sign-in callbacks and other private or parameterized paths.
    const path = location.pathname.replace(/^\/(?:en|de|pl|sk|uk)(?=\/|$)/, '') || '/';
    const coursePage = /^\/akce\/?$/.test(path);
    const privatePage = /^\/(?:admin|ucet|instruktor|rolbar|rolbari-update)(?:[/.]|$)/i.test(path)
      || /^\/(?:cepice\/objednat|ubytovani\/(?:formular|pridat)|zpravy\/pridat)(?:[/.]|$)/i.test(path)
      || /(?:^|\/)(?:admin|kurzy-navrh|report-rolbar-navrh|cepice-objednat-navrh|report-formular-navrh)\.html$/i.test(path);
    const attributionOnly = [...new URLSearchParams(location.search).keys()]
      .every(key => /^(utm_(source|medium|campaign|id|content|term)|fbclid)$/.test(key));
    const publicAnchor = !location.hash || /^#[a-z][a-z0-9-]{0,64}$/i.test(location.hash);
    if (!production || privatePage || !attributionOnly || !publicAnchor) return;
    if (metaInitialized) {
      window.fbq('consent', 'grant');
      return;
    }
    metaInitialized = true;
    const fbq = window.fbq = function () {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
      else fbq.queue.push(arguments);
    };
    window._fbq = fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    fbq.disablePushState = true;
    fbq('consent', 'grant');
    fbq('set', 'autoConfig', false, metaPixelId);
    fbq('init', metaPixelId);
    fbq('trackSingle', metaPixelId, 'PageView');
    if (coursePage) {
      fbq('trackSingle', metaPixelId, 'ViewContent', { content_name: 'Kurzy běžek', content_category: 'ski_courses' });
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.append(script);
  }

  let analyticsLoaded = false;
  function startAnalytics() {
    void import('/promotion-counters.js?v=page-opportunity-1').catch(() => {});
    if (!production) return;
    window['ga-disable-' + measurementId] = false;
    if (analyticsLoaded) return;
    analyticsLoaded = true;

    const pageLocation = new URL(location.pathname, location.origin);
    const query = new URLSearchParams(location.search);
    for (const name of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content', 'utm_term']) {
      const value = query.get(name);
      if (value) pageLocation.searchParams.set(name, value);
    }
    const pageReferrer = document.referrer.split(/[?#]/)[0];
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('config', measurementId, {
      page_location: pageLocation.href, page_referrer: pageReferrer,
      cookie_expires: 365 * 86400, allow_google_signals: false, allow_ad_personalization_signals: false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);
    void import('/analytics-interactions.js').catch(() => {});
  }

  function remember(value) {
    try { localStorage.setItem(key, JSON.stringify({value, savedAt: Date.now()})); } catch {}
  }
  const pathLanguage = location.pathname.split('/')[1];
  const privacyPath = (['en', 'de', 'pl', 'sk'].includes(pathLanguage) ? '/' + pathLanguage : '') + '/pravidla-a-soukromi#gdpr';
  const styles = `
    .cookie-note{position:fixed;z-index:2147483647;box-sizing:border-box;left:50%;top:max(8px,env(safe-area-inset-top));isolation:isolate;bottom:auto;transform:translateX(-50%);width:min(790px,calc(100vw - 28px));display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 18px;align-items:center;overflow:hidden;padding:17px 18px;border:1px solid #244bd8;border-radius:18px;background:#244bd8;box-shadow:0 14px 50px #1d355255;color:#fff;font:13px/1.5 Montserrat,Arial,sans-serif}
    .cookie-note[hidden]{display:none}
    .cookie-note strong{display:block;margin-bottom:3px;color:#fff;font-size:14px}
    .cookie-note p{margin:0;color:#f1f5ff}
    .cookie-note a{display:inline-block;margin-top:6px;color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:2px}
    .cookie-copy,.cookie-actions{position:relative;z-index:2}
    .cookie-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .cookie-actions button{min-height:44px;padding:8px 10px;border:1px solid #fff;border-radius:10px;background:#fff;color:#2143b7;font:800 12px/1.3 Montserrat,Arial,sans-serif;cursor:pointer}
    .cookie-actions .cookie-open-settings{border-color:#d7e7ff;background:#d7e7ff;color:#2143b7}
    .cookie-actions .cookie-decline{grid-column:1;justify-self:center;max-width:100%;padding-inline:6px;font-size:11px;border-color:transparent;background:transparent;color:#fff;text-decoration:underline;text-underline-offset:3px}
    .cookie-actions button:focus-visible,.cookie-note a:focus-visible{outline:3px solid #ffd66b;outline-offset:3px}
    .cookie-settings-dialog{box-sizing:border-box;width:min(620px,calc(100% - 28px));max-height:calc(100% - 28px);margin:auto;padding:24px;border:1px solid #cfdcf1;border-radius:20px;background:#fff;color:#22324a;box-shadow:0 18px 70px #152a4c55;font:14px/1.55 Montserrat,Arial,sans-serif;overscroll-behavior:contain}
    .cookie-settings-dialog::backdrop{background:#15294888}
    .cookie-settings-dialog h2{margin:0 0 6px;color:#22324a;font:800 clamp(20px,5vw,28px)/1.2 Montserrat,Arial,sans-serif}
    .cookie-settings-dialog p{margin:0;color:#40536f}
    .cookie-settings-dialog a{color:#2143b7;text-decoration:underline;text-underline-offset:2px}
    .cookie-settings-dialog :is(a,button,input):focus-visible{outline:3px solid #244bd8;outline-offset:3px}
    .cookie-setting{margin-top:14px;padding:14px;border:1px solid #d6e2f4;border-radius:12px;background:#f5f8fd}
    .cookie-setting-header{display:flex;align-items:center;justify-content:space-between;gap:12px;font-weight:800}
    .cookie-setting-header label{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;cursor:pointer}
    .cookie-setting-header input{flex:none;margin:0;width:22px;height:22px;accent-color:#244bd8}
    .cookie-setting-state{font-size:.86em;color:#40536f;text-align:right}
    .cookie-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px;margin:8px 0 0}
    .cookie-metrics dt{font-weight:800}
    .cookie-metrics dd{margin:2px 0 0;color:#40536f}
    .cookie-settings-dialog .cookie-storage{margin-top:14px}
    .cookie-settings-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-top:14px}
    .cookie-settings-actions button{flex:1;min-height:44px;padding:8px 12px;border:1px solid #b7c9e9;border-radius:10px;background:#fff;color:#2143b7;font:800 13px/1.3 Montserrat,Arial,sans-serif;cursor:pointer}
    .cookie-settings-actions button[type=submit]{border-color:#244bd8;background:#244bd8;color:#fff}
    .cookie-snow{position:absolute;z-index:1;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none}
    .cookie-snowflake{position:absolute;top:-18px;color:#fff;font-size:var(--snow-size);line-height:1;text-shadow:0 0 8px #dceaffb3;opacity:0;animation:cookie-snowfall var(--snow-duration) linear var(--snow-delay) infinite;will-change:top,transform,opacity}
    @keyframes cookie-snowfall{0%{top:-18px;transform:translateX(0) rotate(0);opacity:0}8%{opacity:var(--snow-opacity)}90%{opacity:var(--snow-opacity)}100%{top:calc(100% + 18px);transform:translateX(var(--snow-drift)) rotate(300deg);opacity:0}}
    @media(max-width:620px){.cookie-note{grid-template-columns:1fr;padding:13px}.cookie-note strong{font-size:13px}.cookie-note p{font-size:12px}}
    @media(max-width:420px){.cookie-settings-dialog{padding:16px}.cookie-metrics{grid-template-columns:1fr}}
    @media(prefers-reduced-motion:reduce){.cookie-snow{display:none}}
  `;
  const addStyle = () => {
    if (document.getElementById('vestope-cookie-style')) return;
    const style = document.createElement('style');
    style.id = 'vestope-cookie-style';
    style.textContent = styles;
    document.head.append(style);
  };

  let choice = '';
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    const elapsed = Date.now() - saved?.savedAt;
    if (['necessary', 'analytics'].includes(saved?.value) && elapsed >= 0 && elapsed < 365 * 86400000) {
      choice = saved.value;
    } else if (!saved && localStorage.getItem('vestope-cookie-choice-v1') === 'necessary') {
      choice = 'necessary';
      remember(choice);
    }
  } catch {}
  window.VeStopeConsent = {
    allowsPromotionMeasurement: () => choice === 'analytics',
    allowsAnalytics: () => production && choice === 'analytics',
  };
  addStyle();

  const box = document.createElement('aside');
  box.className = 'cookie-note';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', title);
  box.hidden = !!choice;

  const snow = document.createElement('div');
  snow.className = 'cookie-snow';
  snow.setAttribute('aria-hidden', 'true');
  const restartSnow = () => {
    snow.replaceChildren();
    for (let index = 0; index < 18; index += 1) {
      const flake = document.createElement('span');
      const duration = 4.5 + Math.random() * 4.5;
      flake.className = 'cookie-snowflake';
      flake.textContent = '❄';
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.setProperty('--snow-size', `${9 + Math.random() * 9}px`);
      flake.style.setProperty('--snow-opacity', `${0.35 + Math.random() * 0.5}`);
      flake.style.setProperty('--snow-drift', `${Math.round(Math.random() * 46 - 23)}px`);
      flake.style.setProperty('--snow-duration', `${duration}s`);
      flake.style.setProperty('--snow-delay', `${-Math.random() * duration}s`);
      snow.append(flake);
    }
  };

  const copy = document.createElement('div');
  copy.className = 'cookie-copy';
  copy.innerHTML = `<strong>${title}</strong><p>${description} ${marketingCopy[1]}</p><a href="${privacyPath}">${privacy}</a>`;
  const actions = document.createElement('div');
  actions.className = 'cookie-actions';
  const necessary = document.createElement('button');
  necessary.type = 'button';
  necessary.className = 'cookie-decline';
  necessary.textContent = marketingCopy[2];
  const allow = document.createElement('button');
  allow.type = 'button';
  allow.textContent = marketingCopy[3];
  const options = document.createElement('button');
  options.type = 'button';
  options.className = 'cookie-open-settings';
  options.textContent = details.settings;
  options.setAttribute('aria-haspopup', 'dialog');
  options.setAttribute('aria-controls', 'cookie-settings');

  const settings = document.createElement('dialog');
  settings.id = 'cookie-settings';
  settings.className = 'cookie-settings-dialog';
  settings.setAttribute('aria-labelledby', 'cookie-settings-title');
  settings.setAttribute('aria-describedby', 'cookie-storage-copy');
  settings.innerHTML = `
    <form>
      <h2 id="cookie-settings-title">${title}</h2>
      <p>${description}</p>
      <div class="cookie-setting">
        <div class="cookie-setting-header"><span>${details.required}</span><span class="cookie-setting-state">${details.enabled}</span></div>
        <p>${details.essentialUse}</p>
      </div>
      <div class="cookie-setting">
        <div class="cookie-setting-header">
          <label>${details.analytics}<input type="checkbox" name="analytics" aria-describedby="cookie-analytics-metrics"></label>
        </div>
        <dl class="cookie-metrics" id="cookie-analytics-metrics">
          ${details.metrics.map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}
        </dl>
      </div>
      <div class="cookie-setting">
        <div class="cookie-setting-header">
          <label>${marketingCopy[0]}<input type="checkbox" name="marketing" aria-describedby="cookie-marketing-purpose"></label>
        </div>
        <p id="cookie-marketing-purpose">${marketingCopy[1]}</p>
      </div>
      <p class="cookie-storage" id="cookie-storage-copy">${details.persistence}</p>
      <div class="cookie-settings-actions">
        <button type="button">${details.cancel}</button>
        <button type="submit">${details.save}</button>
      </div>
      <p class="cookie-storage"><a href="${privacyPath}">${privacy}</a></p>
    </form>
  `;
  const analytics = settings.querySelector('[name="analytics"]');
  const marketingOption = settings.querySelector('[name="marketing"]');
  let settingsTrigger = null;

  const save = (value, allowMarketing = false) => {
    marketing = allowMarketing;
    try { localStorage.setItem(marketingKey, JSON.stringify({ granted: marketing, savedAt: Date.now() })); } catch {}
    updateMetaPixel();
    choice = value;
    window.dispatchEvent(new Event('vestope:analytics-choice'));
    remember(choice);
    box.hidden = true;
    if (value === 'analytics') {
      startAnalytics();
    } else if (analyticsLoaded) {
      window['ga-disable-' + measurementId] = true;
    }
  };
  necessary.addEventListener('click', () => save('necessary'));
  allow.addEventListener('click', () => save('analytics'));
  const openSettings = trigger => {
    if (settings.open) return;
    settingsTrigger = trigger;
    analytics.checked = choice === 'analytics';
    marketingOption.checked = marketing;
    settings.showModal();
    analytics.focus();
  };
  options.addEventListener('click', () => openSettings(options));
  settings.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    save(analytics.checked ? 'analytics' : 'necessary', marketingOption.checked);
    settings.close();
  });
  settings.querySelector('button[type="button"]').addEventListener('click', () => settings.close());
  settings.addEventListener('close', () => {
    if (settingsTrigger && (!box.hidden || !box.contains(settingsTrigger))) settingsTrigger.focus();
    settingsTrigger = null;
  });
  actions.append(options, allow, necessary);
  box.append(snow, copy, actions);
  document.body.prepend(box);
  document.body.append(settings);

  document.addEventListener('click', event => {
    const trigger = event.target.closest?.('[data-cookie-open]');
    if (!trigger) return;
    event.preventDefault();
    openSettings(trigger);
  });
  const ensureFooterControl = () => {
    const footer = document.querySelector('footer .footer-bottom, footer .site-footer-bottom') || document.querySelector('footer');
    if (!footer || document.querySelector('[data-cookie-open]')) return;
    const trigger = document.createElement('a');
    trigger.href = '#cookie-settings';
    trigger.setAttribute('data-cookie-open', '');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.textContent = title;
    footer.append(trigger);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureFooterControl, { once: true });
  } else {
    ensureFooterControl();
  }
  if (choice === 'analytics') startAnalytics();
  updateMetaPixel();
  if (!choice) restartSnow();
})();

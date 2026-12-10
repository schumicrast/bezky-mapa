(() => {
  if (document.getElementById('vestope-assistant-open')) return;
  const scriptUrl = new URL(document.currentScript.src);
  const sourceUrl = new URL('assistant-knowledge.js', scriptUrl).href;
  const suggestions = ['Hledáš nové běžky?', 'Kam na běžky v Jizerských horách?', 'Kde najdu zprávy z terénu?', 'Kde jsou kurzy běžek?'];
  let knowledgePromise;
  let busy = false;
  const history = [];
  const conversationId = crypto.randomUUID();

  const style = document.createElement('style');
  style.textContent = `
    .va-open{position:fixed;right:22px;bottom:22px;z-index:2147483000;display:flex;align-items:center;gap:10px;border:0;border-radius:999px;padding:14px 18px;background:#315ff4;color:#fff;box-shadow:0 12px 35px #183b8080;font:800 14px Montserrat,Arial,sans-serif;cursor:pointer}
    .va-skier-motif{position:absolute;right:10px;top:-51px;width:68px;height:68px;object-fit:contain;pointer-events:none;filter:grayscale(1) sepia(1) saturate(6) hue-rotate(185deg) contrast(1.5)}
    .va-open:hover,.va-send:hover{background:#234ac8}.va-open svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    .va-panel{position:fixed;z-index:2147483001;right:22px;bottom:90px;width:min(410px,calc(100vw - 28px));height:min(620px,calc(100dvh - 112px));display:flex;flex-direction:column;overflow:hidden;border:1px solid #d6e4fa;border-radius:24px;background:#fff;box-shadow:0 18px 70px #142e5a55;color:#213451;font-family:Montserrat,Arial,sans-serif}
    .va-panel[hidden]{display:none}.va-head{display:flex;align-items:center;gap:12px;padding:17px 18px;background:#edf4ff;border-bottom:1px solid #d7e5f8}.va-mark{display:grid;place-items:center;width:44px;height:44px;flex:none}.va-mark img{width:100%;height:100%;object-fit:contain}.va-mark:focus-visible{outline:2px solid #315ff4;outline-offset:3px}.va-head-text{flex:1;min-width:0}.va-head strong{display:block;font-size:15px}.va-head small{display:block;margin-top:2px;color:#607693;font-size:11px}.va-close{display:grid;place-items:center;width:36px;height:36px;border:1px solid #ccdcf3;border-radius:11px;background:#fff;color:#274b9b;font-size:22px;cursor:pointer}
    .va-log{flex:1;overflow-y:auto;padding:20px 17px 10px;scroll-behavior:smooth}.va-entry{max-width:92%;margin:0 0 14px;padding:12px 14px;border-radius:15px;font-size:13px;line-height:1.55;white-space:pre-wrap}.va-entry.assistant{background:#f0f5fd;border-bottom-left-radius:5px}.va-entry.visitor{margin-left:auto;background:#315ff4;color:#fff;border-bottom-right-radius:5px}.va-entry p{margin:0}.va-sources{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.va-sources a{max-width:100%;padding:7px 9px;border:1px solid #cbdcf9;border-radius:9px;background:#fff;color:#2852be;font-size:11px;font-weight:700;text-decoration:none;white-space:normal}.va-sources a:hover{text-decoration:underline}
    .va-quick{display:flex;flex-wrap:wrap;gap:7px;padding:0 17px 13px}.va-quick button{max-width:100%;padding:8px 10px;border:1px solid #cbdcf9;border-radius:999px;background:#fff;color:#2852be;font:700 11px Montserrat,Arial,sans-serif;text-align:left;cursor:pointer}.va-quick button:hover{background:#edf4ff}
    .va-form{display:flex;align-items:end;gap:8px;padding:13px 14px;border-top:1px solid #dce6f6;background:#fff}.va-input{flex:1;min-height:43px;max-height:92px;resize:vertical;padding:11px 12px;border:1px solid #c9d9f0;border-radius:12px;color:#213451;font:500 13px Montserrat,Arial,sans-serif}.va-input:focus{outline:2px solid #88aaff;outline-offset:1px}.va-send{height:43px;padding:0 14px;border:0;border-radius:12px;background:#315ff4;color:#fff;font:800 12px Montserrat,Arial,sans-serif;cursor:pointer}.va-send:disabled{opacity:.55;cursor:wait}.va-note{padding:0 17px 10px;color:#6b7e9b;font-size:10px;background:#fff}
    @media(max-width:700px){.va-open{right:13px;bottom:86px;width:54px;height:54px;justify-content:center;padding:0}.va-open span{display:none}.va-skier-motif{right:0;top:-43px;width:58px;height:58px}.va-panel{inset:0 0 0 auto;width:100vw;height:100dvh;border:0;border-radius:0}.va-head{padding-top:max(17px,env(safe-area-inset-top))}.va-form{padding-bottom:max(13px,env(safe-area-inset-bottom))}}
    @media(prefers-reduced-motion:reduce){.va-log{scroll-behavior:auto}}
  `;
  document.head.appendChild(style);

  const open = document.createElement('button');
  open.type = 'button';
  open.id = 'vestope-assistant-open';
  open.className = 'va-open';
  open.setAttribute('aria-label', 'Otevřít průvodce VeStopě');
  open.setAttribute('aria-expanded', 'false');
  open.innerHTML = '<img class="va-skier-motif" src="' + new URL('assets/chat-skier-animation-transparent.gif', scriptUrl).href + '" alt="" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 9h8M8 12h5"/></svg><span>Poradit s běžkami</span>';

  const panel = document.createElement('section');
  panel.className = 'va-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Průvodce VeStopě');
  panel.innerHTML = '<div class="va-head"><a class="va-mark" href="/" aria-label="VeStopě – hlavní stránka"><img src="/assets/logo.webp" alt="" width="44" height="44"></a><div class="va-head-text"><strong>Průvodce VeStopě</strong><small>Rady od Pěšáka VeStopě</small></div><button class="va-close" type="button" aria-label="Zavřít chat">×</button></div><div class="va-log" role="log" aria-live="polite"></div><div class="va-quick" aria-label="Rychlé dotazy"></div><form class="va-form"><textarea class="va-input" rows="1" maxlength="500" placeholder="Zeptej se na běžky…" aria-label="Tvá otázka" required></textarea><button class="va-send" type="submit">Odeslat</button></form><div class="va-note">U stavu stop a počasí vždy ověř datum zdroje.</div>';
  document.body.append(open, panel);
  const log = panel.querySelector('.va-log');
  const input = panel.querySelector('.va-input');
  const send = panel.querySelector('.va-send');
  const quick = panel.querySelector('.va-quick');

  function toggle(force) {
    panel.hidden = typeof force === 'boolean' ? !force : !panel.hidden;
    open.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) input.focus();
    else open.focus();
  }
  open.addEventListener('click', () => toggle());
  panel.querySelector('.va-close').addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) toggle(false); });

  function cleanEmoji(value) { return String(value || '').replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\u20E3]/gu, ''); }

    function addEntry(text, kind, sources = []) {
    const entry = document.createElement('div');
    entry.className = `va-entry ${kind}`;
    const body = document.createElement('p');
    body.textContent = cleanEmoji(text);
    entry.appendChild(body);
    if (sources.length) {
      const links = document.createElement('div');
      links.className = 'va-sources';
      for (const source of sources) {
        if (!/^\/(?!\/)[a-z0-9/_#?=&%-]*$/i.test(source.url)) continue;
        const link = document.createElement('a');
        link.href = source.url;
        const title = cleanEmoji(source.title);
        link.textContent = title.length > 62 ? title.slice(0, 59) + '… ↗' : title + ' ↗';
        links.appendChild(link);
      }
      entry.appendChild(links);
    }
    log.appendChild(entry);
    log.scrollTop = log.scrollHeight;
    return entry;
  }

  function loadKnowledge() {
    if (window.VESTOPE_ASSISTANT_KNOWLEDGE) return Promise.resolve(window.VESTOPE_ASSISTANT_KNOWLEDGE);
    if (!knowledgePromise) knowledgePromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = sourceUrl;
      script.onload = () => resolve(window.VESTOPE_ASSISTANT_KNOWLEDGE || []);
      script.onerror = reject;
      document.head.appendChild(script);
    });
    return knowledgePromise;
  }

  function localSearch(question, entries) {
    const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ');
    const stop = new Set(['kde', 'najdu', 'najit', 'jsou', 'jako', 'jaky', 'ktery', 'tedy', 'prosim']);
    const tokens = [...new Set(normalize(question).split(/\s+/).filter(word => word.length > 2 && !stop.has(word)).map(word => word.length >= 6 ? word.slice(0, 5) : word))];
    const found = entries.map(entry => {
      const title = normalize(`${entry.title} ${entry.heading}`);
      const body = normalize(entry.text);
      const hits = tokens.filter(token => title.includes(token) || body.includes(token)).length;
      const score = tokens.reduce((sum, token) => sum + (title.includes(token) ? 5 : 0) + (body.includes(token) ? 1 : 0), 0) * (hits / (tokens.length || 1)) + (entry.priority ? entry.priority * 3 * hits / (tokens.length || 1) : 0);
      return { entry, score };
    }).filter(item => item.score).sort((a, b) => b.score - a.score);
    return [...new Map(found.filter(item => item.score >= found[0].score * 0.6).map(item => [item.entry.url, { title: item.entry.title, url: item.entry.url }])).values()].slice(0, 3);
  }

  async function ask(question) {
    if (busy || !question.trim()) return;
    busy = true;
    send.disabled = true;
    input.value = '';
    const priorHistory = [...history];
    history.push({ role: 'user', content: question.trim() });
    while (history.length > 8) history.shift();
    addEntry(question.trim(), 'visitor');
    const pending = addEntry('Hledám odpověď ve VeStopě…', 'assistant');
    try {
      const response = await fetch('/api/assistant', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: question, history: priorHistory, conversationId }) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      pending.remove();
      const answer = result.answer || 'Odpověď se nepodařilo načíst.';
      const entry=addEntry(answer, 'assistant', result.sources || []);
      const stay=result.stayTip;
      if(stay && typeof stay.url==='string' && stay.url.startsWith('/ubytovani?') && !panel.querySelector('[data-chat-stay]')){
        const tip=document.createElement('small');tip.dataset.chatStay='';tip.style.cssText='display:block;margin-top:8px;font-size:12px;line-height:1.45;color:#52647c';
        const link=document.createElement('a');link.href=stay.url;link.textContent=stay.name;link.style.color='inherit';
        tip.append('Tip na ubytování · ',link,' · '+stay.place);entry.append(tip);
      }
      history.push({ role: 'assistant', content: answer });
    } catch {
      pending.remove();
      try {
        const entries = await loadKnowledge();
        const sources = localSearch(question, entries);
        const answer = sources.length ? 'Tady jsou nejbližší stránky VeStopě k tvému dotazu.' : 'K dotazu jsem v portálu nenašel spolehlivý podklad. Zkus otázku upřesnit.';
        addEntry(answer, 'assistant', sources);
        history.push({ role: 'assistant', content: answer });
      } catch {
        addEntry('Asistent je teď nedostupný. Zkus prosím vyhledávání na webu.', 'assistant');
      }
    } finally {

      busy = false;
      send.disabled = false;
      input.focus();
    }
  }

  panel.querySelector('form').addEventListener('submit', event => { event.preventDefault(); ask(input.value); });
  input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); ask(input.value); } });
  for (const question of suggestions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = question;
    button.addEventListener('click', () => ask(question === 'Hledáš nové běžky?' ? 'Hledám nové běžky.' : question));
    quick.appendChild(button);
  }
  addEntry('Dotazy a odpovědi ukládáme pro hodnocení a zlepšování poradny. Do chatu prosím nepiš kontaktní ani jiné osobní údaje. Ahoj, jsem Pěšák VeStopě — tvůj parťák na běžky. Rád ti poradím s výběrem oblasti, trasou, zprávami z terénu i kurzy. Nejdřív ti dám rychlý tip a když budeš chtít víc, přidám odkaz na podrobnosti.', 'assistant');
})();

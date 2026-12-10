(() => {
  // Render icon-like Unicode glyphs as vector icons. Emoji presentation varies
  // by platform (notably iOS Safari), so navigation and status icons must not
  // depend on the user's emoji font.
  (() => {
    const svg = (body, viewBox = '0 0 24 24') => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      node.setAttribute('viewBox', viewBox);
      node.setAttribute('aria-hidden', 'true');
      node.setAttribute('focusable', 'false');
      node.classList.add('site-ui-icon');
      node.innerHTML = body;
      return node;
    };
    const line = (path) => svg(`<path d="${path}"/>`);
    const iconFor = (glyph) => {
      if (glyph === '↗') return line('M7 17 17 7M8 7h9v9');
      if (glyph === '→' || glyph === '➡') return line('M4 12h15m-6-6 6 6-6 6');
      if (glyph === '↓' || glyph === '⬇') return line('M12 4v15m-6-6 6 6 6-6');
      if (glyph === '☰') return line('M4 6h16M4 12h16M4 18h16');
      if (glyph === '❄') return svg('<path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M8 4l4 2 4-2M8 20l4-2 4 2M3 11l4-1 1-4M21 13l-4 1-1 4M3 13l4 1 1 4M21 11l-4-1-1-4"/>');
      if (glyph === '🗺️' || glyph === '🗺') return svg('<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15m6-12v15"/>');
      if (glyph === '☁') return svg('<path d="M7.5 18H17a4 4 0 0 0 .6-7.95A6 6 0 0 0 6 11.5 3.3 3.3 0 0 0 7.5 18Z"/>');
      if (glyph === '♧') return svg('<circle cx="12" cy="7" r="3.2"/><path d="M5.2 20a6.8 6.8 0 0 1 13.6 0M12 10.5V22"/>');
      return null;
    };
    const replaceGlyph = (root, glyph) => {
      if (!root || root.dataset.siteIconized === 'true') return;
      const icon = iconFor(glyph);
      if (!icon) return;
      root.dataset.siteIconized = 'true';
      root.replaceChildren(icon);
    };
    const flagSvg = (code) => {
      const shapes = {
        DE: '<path fill="#111" d="M0 0h24v8H0z"/><path fill="#d92732" d="M0 8h24v8H0z"/><path fill="#f5c542" d="M0 16h24v8H0z"/>',
        AT: '<path fill="#ed2939" d="M0 0h24v8H0zM0 16h24v8H0z"/><path fill="#fff" d="M0 8h24v8H0z"/>',
        CH: '<path fill="#e32636" d="M0 0h24v24H0z"/><path fill="#fff" d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',
        IT: '<path fill="#009246" d="M0 0h8v24H0z"/><path fill="#fff" d="M8 0h8v24H8z"/><path fill="#ce2b37" d="M16 0h8v24h-8z"/>',
        SK: '<path fill="#fff" d="M0 0h24v8H0z"/><path fill="#0b4ea2" d="M0 8h24v8H0z"/><path fill="#ee1c25" d="M0 16h24v8H0z"/>',
        PL: '<path fill="#fff" d="M0 0h24v12H0z"/><path fill="#dc143c" d="M0 12h24v12H0z"/>',
        FI: '<path fill="#fff" d="M0 0h24v24H0z"/><path fill="#003580" d="M7 0h4v24H7zM0 10h24v4H0z"/>',
        NO: '<path fill="#ba0c2f" d="M0 0h24v24H0z"/><path fill="#fff" d="M6 0h7v24H6zM0 8h24v7H0z"/><path fill="#00205b" d="M8 0h3v24H8zM0 10h24v3H0z"/>',
        SE: '<path fill="#006aa7" d="M0 0h24v24H0z"/><path fill="#fecc00" d="M7 0h4v24H7zM0 10h24v4H0z"/>',
        SI: '<path fill="#fff" d="M0 0h24v8H0z"/><path fill="#005da4" d="M0 8h24v8H0z"/><path fill="#ed1c24" d="M0 16h24v8H0z"/>'
      }[code];
      if (!shapes) return null;
      const node = svg(shapes, '0 0 24 24');
      node.classList.add('site-ui-flag');
      return node;
    };
    const countryCode = (text) => ({'🇩🇪':'DE','🇦🇹':'AT','🇨🇭':'CH','🇮🇹':'IT','🇸🇰':'SK','🇵🇱':'PL','🇫🇮':'FI','🇳🇴':'NO','🇸🇪':'SE','🇸🇮':'SI'}[text.trim()] || ({'Německo':'DE','Německa':'DE','Rakousko':'AT','Rakouska':'AT','Švýcarsko':'CH','Švýcarska':'CH','Itálie':'IT','Itálie':'IT','Slovensko':'SK','Slovenska':'SK','Polsko':'PL','Polska':'PL','Finsko':'FI','Finska':'FI','Norsko':'NO','Norska':'NO','Švédsko':'SE','Švédska':'SE','Slovinsko':'SI','Slovinska':'SI'}[text]));
    const replaceFlags = (el) => {
      if (el.dataset.siteIconized === 'true') return;
      const text = el.textContent.trim();
      const names = el.getAttribute('title') || el.getAttribute('aria-label') || '';
      const codes = text.match(/🇩🇪|🇦🇹|🇨🇭|🇮🇹|🇸🇰|🇵🇱|🇫🇮|🇳🇴|🇸🇪|🇸🇮/gu) || [];
      if (!codes.length) {
        const code = countryCode(names.replace(/^Vlajka\s+/, ''));
        if (code) codes.push(code);
      }
      const icons = codes.map(value => flagSvg(countryCode(value) || value)).filter(Boolean);
      if (!icons.length) return;
      el.dataset.siteIconized = 'true';
      el.replaceChildren(...icons);
    };
    const replaceArrowText = (textNode) => {
      if (!textNode.nodeValue || !/[↗→↓➡⬇]/u.test(textNode.nodeValue)) return;
      if (textNode.parentElement?.closest('script,style,textarea,input,code,pre,[contenteditable="true"]')) return;
      const fragment = document.createDocumentFragment();
      textNode.nodeValue.split(/([↗→↓➡⬇])/u).forEach(part => {
        const icon = iconFor(part);
        if (icon) fragment.append(icon);
        else if (part) fragment.append(document.createTextNode(part));
      });
      textNode.replaceWith(fragment);
    };
    const process = (root) => {
      if (!root) return;
      if (root.nodeType === Node.TEXT_NODE) return replaceArrowText(root);
      if (root.nodeType !== Node.ELEMENT_NODE && root !== document) return;
      const element = root.nodeType === Node.ELEMENT_NODE ? root : document;
      element.querySelectorAll?.('.country-flag,.foreign-category-flag').forEach(replaceFlags);
      element.querySelectorAll?.('.parking-map-icon,.detail-highlight-icon,.field-icon,.weather-condition-icon').forEach(el => {
        const glyph = el.textContent.trim();
        if (glyph === '🗺️' || glyph === '🗺' || glyph === '♧' || glyph === '☁' || glyph === '❄') replaceGlyph(el, glyph);
      });
      element.querySelectorAll?.('[aria-hidden="true"],.menu-toggle,.site-hamburger').forEach(el => {
        const glyph = el.textContent.trim();
        if (glyph === '❄' || glyph === '☰' || glyph === '🗺️' || glyph === '🗺' || glyph === '♧' || glyph === '☁') replaceGlyph(el, glyph);
      });
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(replaceArrowText);
    };
    const iconStyle = document.createElement('style');
    iconStyle.textContent = '.site-ui-icon{display:inline-block;width:1em;height:1em;vertical-align:-.12em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}.site-ui-flag{width:1.25em;height:.9em;vertical-align:-.05em;stroke:none;border-radius:2px;box-shadow:0 0 0 1px #24334c20}';
    document.head.append(iconStyle);
    process(document);
    new MutationObserver(records => records.forEach(record => {
      if (record.type === 'characterData') {
        process(record.target.parentElement);
        process(record.target);
      }
      else {
        process(record.target);
        record.addedNodes.forEach(process);
      }
    })).observe(document.body, {childList:true,subtree:true,characterData:true});
  })();

  const ownScript = document.currentScript;
  const indexUrl = new URL('site-search-index.js', ownScript.src);
  const style = document.createElement('style');
  style.textContent = `
    .site-search-trigger{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:42px;height:42px;padding:0 12px;border:1px solid #d8e5f7;border-radius:12px;background:#fff;color:#2446b8;font:700 12px Montserrat,Arial,sans-serif;cursor:pointer;transition:background .18s,border-color .18s,box-shadow .18s}
    .site-search-trigger:hover{border-color:#9bb7f5;background:#edf4ff;box-shadow:0 5px 16px #2446b81a}
    .site-search-trigger svg{width:19px;height:19px;flex:none;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round}
    .site-search-dialog{position:fixed;inset:0;width:min(680px,calc(100% - 32px));max-width:none;max-height:min(760px,calc(100% - 40px));height:fit-content;margin:9vh auto auto;padding:0;overflow:hidden;border:1px solid #d8e5f7;border-radius:20px;background:#fff;color:#24334c;box-shadow:0 28px 90px #15294b42}
    .site-search-dialog::backdrop{background:#172b4785;backdrop-filter:blur(5px)}
    .site-search-panel{display:grid;grid-template-rows:auto minmax(0,1fr);max-height:min(760px,calc(100svh - 40px))}
    .site-search-form{position:relative;display:flex;align-items:center;gap:13px;padding:19px 58px 19px 22px;border-bottom:1px solid #e4ebf5}
    .site-search-form>svg{width:23px;height:23px;flex:none;stroke:#3565f4;fill:none;stroke-width:2;stroke-linecap:round}
    .site-search-input{width:100%;min-width:0;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;color:#24334c;font:600 18px Montserrat,Arial,sans-serif}
    .site-search-input::placeholder{color:#93a1b4}
    .site-search-close{position:absolute;right:14px;top:50%;display:grid;width:36px;height:36px;place-items:center;transform:translateY(-50%);border:1px solid #dce7f7;border-radius:10px;background:#fff;color:#617189;font-size:23px;cursor:pointer}
    .site-search-content{overflow:auto;padding:10px 12px 14px}
    .site-search-hint{margin:9px 12px 12px;color:#8291a5;font-size:11px}
    .site-search-results{display:grid;gap:4px;margin:0;padding:0;list-style:none}
    .site-search-result{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;padding:12px 14px;border:1px solid transparent;border-radius:11px;color:#24334c;text-decoration:none}
    .site-search-result:hover,.site-search-result:focus-visible{border-color:#d8e5f7;background:#f4f8ff;outline:0}
    .site-search-result strong{font-size:13px;line-height:1.4}
    .site-search-result small{grid-column:1;color:#71839c;font-size:10px;line-height:1.45}
    .site-search-result em{grid-column:2;grid-row:1/3;align-self:center;padding:5px 8px;border-radius:99px;background:#edf3ff;color:#4264bb;font-size:9px;font-style:normal;font-weight:700;white-space:nowrap}
    .site-search-empty{padding:22px 14px;color:#71839c;font-size:13px}
    .site-search-trigger{position:relative;z-index:2}
    .national-header .site-search-trigger{margin-left:12px}
    .national-header .site-hamburger{flex:none;margin-left:12px}
    .top>.header .site-search-trigger{flex:none}
    .sumava-sticky>.wrap .site-search-trigger{flex:none}
    .stays-page .header .site-search-trigger{order:3;margin-left:auto}
    .stays-page .header>.menu-toggle{order:4;margin-left:10px}
    .site-hamburger nav>.site-search-trigger{display:none}
    @media(max-width:760px){
      .site-search-trigger{width:40px;min-width:40px;height:40px;padding:0;border-radius:12px}
      .site-search-trigger span{display:none}
      .site-search-dialog{width:calc(100% - 20px);max-height:calc(100svh - 24px);margin:12px auto auto;border-radius:16px}
      .site-search-panel{max-height:calc(100svh - 26px)}
      .site-search-form{gap:10px;padding:15px 52px 15px 15px}
      .site-search-input{font-size:15px}
      .site-search-content{padding:8px}
      .site-search-result{padding:11px 10px}
    }
    @media(prefers-reduced-motion:reduce){.site-search-trigger{transition:none}}
  `;
  document.head.append(style);

  const searchSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>';
  const trigger = () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'site-search-trigger';
    button.setAttribute('aria-label', 'Hledat na vestope.cz');
    button.innerHTML = `${searchSvg}<span>Hledat</span>`;
    return button;
  };

  const insertionPoints = [];
  const mainHeader = document.querySelector('header.national-header > .wrap, header.top > .header, header.site-header');
  if (mainHeader) {
    const menu = mainHeader.querySelector('.site-hamburger');
    const point = mainHeader.querySelector('.national-toggle, .menu-toggle');
    insertionPoints.push({container:mainHeader,before:menu||point});
  }
  document.querySelectorAll('.sumava-sticky > .wrap').forEach(container => {
    const menu = container.querySelector(':scope > .site-hamburger');
    insertionPoints.push({container,before:menu});
  });
  insertionPoints.forEach(({container,before}) => {
    if (container.querySelector(':scope > .site-search-trigger')) return;
    const button = trigger();
    container.insertBefore(button,before||null);
  });

  const dialog = document.createElement('dialog');
  dialog.className = 'site-search-dialog';
  dialog.setAttribute('aria-label','Hledat na vestope.cz');
  dialog.innerHTML = `<div class="site-search-panel"><form class="site-search-form" role="search">${searchSvg}<input class="site-search-input" type="search" placeholder="Oblast, lokalita, zpráva…" aria-label="Co hledáte?" autocomplete="off"><button class="site-search-close" type="button" aria-label="Zavřít hledání">×</button></form><div class="site-search-content"><p class="site-search-hint" aria-live="polite">Hledej napříč oblastmi, zprávami, tipy i ubytováním.</p><ul class="site-search-results"></ul></div></div>`;
  document.body.append(dialog);
  const input = dialog.querySelector('.site-search-input');
  const resultList = dialog.querySelector('.site-search-results');
  const hint = dialog.querySelector('.site-search-hint');
  let entries = [];
  const normalize = value => String(value||'').toLocaleLowerCase('cs-CZ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
  const escapeHtml = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const targetUrl = href => new URL(href,indexUrl).href;

  function renderResults() {
    const query = normalize(input.value);
    if (!query) {
      const favoriteHrefs = ['/','/zpravy','/ubytovani','blog/index.html','/prispevky-na-bezkarske-trasy'];
      const favorites = favoriteHrefs.map(href=>entries.find(item=>item.href===href)).filter(Boolean);
      resultList.innerHTML = favorites.map(item=>resultMarkup(item)).join('');
      hint.textContent = 'Oblíbené stránky · napiš alespoň část názvu nebo místa.';
      return;
    }
    const terms = query.split(/\s+/).filter(Boolean);
    const matches = entries.map(item=>{
      const title=normalize(item.title), heading=normalize(item.heading), searchable=normalize(item.search);
      const allInSearch=terms.every(term=>searchable.includes(term));
      if (!allInSearch) return null;
      let score=0;
      for (const term of terms) {
        if (title.includes(term)) score+=title===term?20:10;
        if (heading.includes(term)) score+=heading===term?12:5;
        if (searchable.includes(term)) score+=1;
      }
      if (title.includes(query)) score+=8;
      return {item,score};
    }).filter(Boolean).sort((a,b)=>b.score-a.score);
    const seen=new Set();
    const unique=matches.filter(({item})=>{
      const key=`${item.href}|${item.title}`;
      if(seen.has(key)) return false;
      seen.add(key);return true;
    }).slice(0,12).map(({item})=>item);
    resultList.innerHTML=unique.length?unique.map(resultMarkup).join(''):'<li class="site-search-empty">Nic jsme nenašli. Zkus kratší název nebo část lokality.</li>';
    hint.textContent=unique.length?`Výsledky hledání · ${unique.length}${unique.length===12?' nejlepších':''}`:'Bez výsledků';
  }
  function resultMarkup(item) {
    return `<li><a class="site-search-result" href="${escapeHtml(targetUrl(item.href))}"><strong>${escapeHtml(item.heading||item.title)}</strong><em>${escapeHtml(item.category)}</em><small>${escapeHtml(item.title)}</small></a></li>`;
  }
  function openSearch() {
    if (!dialog.open) dialog.showModal();
    renderResults();
    requestAnimationFrame(()=>input.focus());
  }
  document.querySelectorAll('.site-search-trigger').forEach(button=>button.addEventListener('click',openSearch));
  input.addEventListener('input',renderResults);
  dialog.querySelector('.site-search-form').addEventListener('submit',event=>{
    event.preventDefault();
    resultList.querySelector('.site-search-result')?.click();
  });
  dialog.querySelector('.site-search-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
  input.addEventListener('keydown',event=>{
    if(event.key==='ArrowDown'){
      const first=resultList.querySelector('.site-search-result');
      if(first){event.preventDefault();first.focus()}
    }
  });
  document.addEventListener('keydown',event=>{
    const isTyping=event.target.matches('input,textarea,select,[contenteditable="true"]');
    if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){
      event.preventDefault();openSearch();
    } else if(event.key==='/'&&!isTyping&&!dialog.open){
      event.preventDefault();openSearch();
    }
  });
  const indexScript=document.createElement('script');
  indexScript.src=indexUrl.href;
  indexScript.onload=()=>{entries=window.VESTOPE_SEARCH_INDEX||[];if(dialog.open)renderResults()};
  document.head.append(indexScript);
})();
